/**
 * A small Payload REST client for the content scripts: admin login with the Payload cookie (the
 * `Authorization` header carries nginx basic auth on staging), JSON and multipart writes, and
 * errors that name the request and Payload's own messages. Credentials are never logged.
 */

export type Query = Readonly<Record<string, string | number | boolean | undefined>>

export interface UploadFile {
  name: string
  type: string
  data: Uint8Array
}

export interface ApiClientOptions {
  /** Site origin, e.g. https://example.com (no trailing slash). */
  baseUrl: string
  /** nginx basic auth as "user:password"; sent with every request. */
  basicAuth?: string
  fetchImpl?: typeof fetch
  timeoutMs?: number
}

export interface ApiClient {
  login(email: string, password: string): Promise<void>
  get<T>(path: string, query?: Query): Promise<T>
  send<T>(method: 'POST' | 'PATCH', path: string, body: unknown, query?: Query): Promise<T>
  upload<T>(
    method: 'POST' | 'PATCH',
    path: string,
    file: UploadFile,
    data: Readonly<Record<string, unknown>>,
  ): Promise<T>
  remove(path: string): Promise<void>
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

const DEFAULT_TIMEOUT_MS = 60_000

function basicAuthHeader(credentials: string): string {
  return `Basic ${Buffer.from(credentials, 'utf8').toString('base64')}`
}

/** Payload's error messages, including field validation errors ("hero.lead: …"). */
export function payloadErrorMessages(body: unknown): string[] {
  if (typeof body !== 'object' || body === null || !('errors' in body)) return []
  const errors = (body as { errors?: unknown }).errors
  if (!Array.isArray(errors)) return []
  return errors.flatMap((error: unknown) => {
    if (typeof error !== 'object' || error === null) return []
    const { message, data } = error as { message?: unknown; data?: { errors?: unknown } }
    const fieldErrors = Array.isArray(data?.errors)
      ? data.errors.flatMap((field: unknown) => {
          const { path, message: fieldMessage } = (field ?? {}) as {
            path?: unknown
            message?: unknown
          }
          return typeof fieldMessage === 'string' ? [`${String(path ?? '?')}: ${fieldMessage}`] : []
        })
      : []
    if (fieldErrors.length > 0) return fieldErrors
    return typeof message === 'string' ? [message] : []
  })
}

/** The session cookie from a login response: Payload's `<prefix>-token`, else the JSON token. */
export function sessionCookie(headers: Headers, token: unknown): string | null {
  const cookies = typeof headers.getSetCookie === 'function' ? headers.getSetCookie() : []
  for (const cookie of cookies) {
    const pair = cookie.split(';', 1)[0]?.trim() ?? ''
    if (/^[\w-]+-token=.+/.test(pair)) return pair
  }
  return typeof token === 'string' && token.length > 0 ? `payload-token=${token}` : null
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text()
  if (text.length === 0) return null
  try {
    return JSON.parse(text) as unknown
  } catch {
    return text
  }
}

export function createApiClient(options: ApiClientOptions): ApiClient {
  const fetchImpl = options.fetchImpl ?? fetch
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const authorization = options.basicAuth ? basicAuthHeader(options.basicAuth) : null
  const origin = new URL(options.baseUrl).origin
  let cookie: string | null = null

  function url(path: string, query: Query = {}): URL {
    // The site uses trailing slashes; without one Next answers 308, which this client won't follow.
    const target = new URL(path.endsWith('/') ? path : `${path}/`, options.baseUrl)
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) target.searchParams.set(key, String(value))
    }
    return target
  }

  /**
   * Every request sends the site's own origin: Payload only accepts the session cookie from a
   * non-browser client when `Origin` is on its CSRF list (the site URL).
   */
  async function request(
    method: string,
    path: string,
    init: { query?: Query; json?: unknown; form?: FormData } = {},
  ): Promise<{ response: Response; body: unknown }> {
    const headers: Record<string, string> = { Accept: 'application/json', Origin: origin }
    if (authorization) headers.Authorization = authorization
    if (cookie) headers.Cookie = cookie
    if (init.json !== undefined) headers['Content-Type'] = 'application/json'
    const response = await fetchImpl(url(path, init.query), {
      method,
      headers,
      body: init.form ?? (init.json === undefined ? undefined : JSON.stringify(init.json)),
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs),
    })
    const body = await readBody(response)
    if (!response.ok) {
      const details = payloadErrorMessages(body)
      const reason = details.length > 0 ? details.join('; ') : response.statusText || 'no details'
      throw new ApiError(
        `${method} ${path} failed (${response.status}): ${reason}`,
        response.status,
      )
    }
    return { response, body }
  }

  return {
    async login(email, password) {
      const { response, body } = await request('POST', '/api/users/login', {
        json: { email, password },
      })
      const token = (body as { token?: unknown } | null)?.token
      cookie = sessionCookie(response.headers, token)
      if (!cookie) throw new ApiError('Login returned no session cookie', response.status)
      // The cookie only counts when the site accepts our Origin; check before any read or write.
      const { body: me } = await request('GET', '/api/users/me')
      const role = (me as { user?: { role?: unknown } | null } | null)?.user?.role
      if (role === undefined) {
        throw new ApiError(
          'The site did not accept the login session. Use its own address for --url (NEXT_PUBLIC_SERVER_URL).',
          401,
        )
      }
      if (role !== 'admin') throw new ApiError('This account is not an admin', 403)
    },
    async get<T>(path: string, query?: Query) {
      return (await request('GET', path, { query })).body as T
    },
    async send<T>(method: 'POST' | 'PATCH', path: string, body: unknown, query?: Query) {
      return (await request(method, path, { query, json: body })).body as T
    },
    async upload<T>(
      method: 'POST' | 'PATCH',
      path: string,
      file: UploadFile,
      data: Readonly<Record<string, unknown>>,
    ) {
      const form = new FormData()
      // A copy on a plain ArrayBuffer: Blob does not take views of shared memory.
      form.set('file', new Blob([new Uint8Array(file.data)], { type: file.type }), file.name)
      form.set('_payload', JSON.stringify(data))
      return (await request(method, path, { query: { depth: 0 }, form })).body as T
    },
    async remove(path: string) {
      await request('DELETE', path)
    },
  }
}
