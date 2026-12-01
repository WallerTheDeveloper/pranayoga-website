import {
  ApiError,
  createApiClient,
  payloadErrorMessages,
  sessionCookie,
} from '../../../scripts/content/lib/api'

interface Call {
  url: string
  method: string
  headers: Record<string, string>
  body: unknown
}

function jsonResponse(body: unknown, init: { status?: number; cookie?: string } = {}): Response {
  const headers = new Headers({ 'Content-Type': 'application/json' })
  if (init.cookie) headers.append('Set-Cookie', init.cookie)
  return new Response(JSON.stringify(body), { status: init.status ?? 200, headers })
}

/** A fake fetch that answers by "METHOD path" and records every call. */
function fakeFetch(routes: Record<string, () => Response>) {
  const calls: Call[] = []
  const fetchImpl = (async (input: URL | RequestInfo, init?: RequestInit) => {
    const url = new URL(String(input))
    const method = init?.method ?? 'GET'
    calls.push({
      url: url.toString(),
      method,
      headers: { ...(init?.headers as Record<string, string>) },
      body: init?.body,
    })
    const route = routes[`${method} ${url.pathname}`]
    return route ? route() : jsonResponse({ errors: [{ message: 'Not found' }] }, { status: 404 })
  }) as typeof fetch
  return { calls, fetchImpl }
}

const ADMIN_ME = () => jsonResponse({ user: { id: 1, role: 'admin' } })
const LOGIN = () =>
  jsonResponse({ token: 'json-token' }, { cookie: 'payload-token=abc; Path=/; HttpOnly' })

describe('content API client', () => {
  it('logs in with the cookie, basic auth and the site origin, then checks the session', async () => {
    const { calls, fetchImpl } = fakeFetch({
      'POST /api/users/login/': LOGIN,
      'GET /api/users/me/': ADMIN_ME,
      'GET /api/courses/': () => jsonResponse({ docs: [] }),
    })
    const client = createApiClient({
      baseUrl: 'https://staging.example.com',
      basicAuth: 'user:pä:ss',
      fetchImpl,
    })
    await client.login('admin@example.com', 'secret')
    await client.get('/api/courses', { 'where[slug][equals]': 'hatha-yoga', draft: false })

    const [login, me, read] = calls
    expect(login?.method).toBe('POST')
    expect(JSON.parse(String(login?.body))).toEqual({
      email: 'admin@example.com',
      password: 'secret',
    })
    const basic = `Basic ${Buffer.from('user:pä:ss', 'utf8').toString('base64')}`
    for (const call of calls) {
      expect(call.headers.Authorization).toBe(basic)
      expect(call.headers.Origin).toBe('https://staging.example.com')
    }
    expect(login?.headers.Cookie).toBeUndefined()
    expect(me?.headers.Cookie).toBe('payload-token=abc')
    // Trailing slash (the site redirects without one) and encoded where clause.
    expect(read?.url).toBe(
      'https://staging.example.com/api/courses/?where%5Bslug%5D%5Bequals%5D=hatha-yoga&draft=false',
    )
  })

  it('stops when the site ignores the session or the account is not an admin', async () => {
    const ignored = fakeFetch({
      'POST /api/users/login/': LOGIN,
      'GET /api/users/me/': () => jsonResponse({ user: null }),
    })
    await expect(
      createApiClient({ baseUrl: 'http://localhost:3000', fetchImpl: ignored.fetchImpl }).login(
        'a@b.de',
        'x',
      ),
    ).rejects.toThrow(/did not accept the login session/)

    const editor = fakeFetch({
      'POST /api/users/login/': LOGIN,
      'GET /api/users/me/': () => jsonResponse({ user: { role: 'editor' } }),
    })
    await expect(
      createApiClient({ baseUrl: 'http://localhost:3000', fetchImpl: editor.fetchImpl }).login(
        'a@b.de',
        'x',
      ),
    ).rejects.toThrow('This account is not an admin')
  })

  it('names the request and Payload field errors when a write fails', async () => {
    const { fetchImpl } = fakeFetch({
      'POST /api/users/login/': LOGIN,
      'GET /api/users/me/': ADMIN_ME,
      'PATCH /api/courses/4/': () =>
        jsonResponse(
          {
            errors: [
              {
                message: 'The following field is invalid: hero.lead',
                data: { errors: [{ path: 'hero.lead', message: 'Zu lang.' }] },
              },
            ],
          },
          { status: 400 },
        ),
    })
    const client = createApiClient({ baseUrl: 'http://localhost:3000', fetchImpl })
    await client.login('a@b.de', 'x')
    const failure = client.send('PATCH', '/api/courses/4', { hero: { lead: 'x' } })
    await expect(failure).rejects.toBeInstanceOf(ApiError)
    await expect(failure).rejects.toThrow('PATCH /api/courses/4 failed (400): hero.lead: Zu lang.')
  })

  it('reports a failed login with the status', async () => {
    const { fetchImpl } = fakeFetch({
      'POST /api/users/login/': () =>
        jsonResponse({ errors: [{ message: 'Falsche Zugangsdaten.' }] }, { status: 401 }),
    })
    const client = createApiClient({ baseUrl: 'http://localhost:3000', fetchImpl })
    await expect(client.login('a@b.de', 'x')).rejects.toThrow(
      'POST /api/users/login failed (401): Falsche Zugangsdaten.',
    )
  })

  it('uploads a file as multipart with the data in _payload, and deletes', async () => {
    const { calls, fetchImpl } = fakeFetch({
      'POST /api/users/login/': LOGIN,
      'GET /api/users/me/': ADMIN_ME,
      'POST /api/media/': () =>
        jsonResponse({ doc: { id: 9, filename: 'a.jpg' } }, { status: 201 }),
      'DELETE /api/downloads/3/': () => jsonResponse({ doc: { id: 3 } }),
    })
    const client = createApiClient({ baseUrl: 'http://localhost:3000', fetchImpl })
    await client.login('a@b.de', 'x')
    const result = await client.upload<{ doc: { id: number } }>(
      'POST',
      '/api/media',
      { name: 'a.jpg', type: 'image/jpeg', data: new Uint8Array([1, 2, 3]) },
      { alt: 'Ein Bild' },
    )
    await client.remove('/api/downloads/3')

    expect(result.doc.id).toBe(9)
    const upload = calls.find((call) => call.url.includes('/api/media/'))
    const form = upload?.body as FormData
    expect(JSON.parse(String(form.get('_payload')))).toEqual({ alt: 'Ein Bild' })
    const file = form.get('file') as File
    expect(file.name).toBe('a.jpg')
    expect(file.size).toBe(3)
    expect(upload?.headers['Content-Type']).toBeUndefined()
    expect(calls.at(-1)?.method).toBe('DELETE')
  })
})

describe('payloadErrorMessages', () => {
  it('prefers field errors, falls back to the message, ignores other shapes', () => {
    expect(payloadErrorMessages({ errors: [{ message: 'Kaputt' }] })).toEqual(['Kaputt'])
    expect(
      payloadErrorMessages({
        errors: [{ message: 'x', data: { errors: [{ path: 'a', message: 'b' }, { path: 'c' }] } }],
      }),
    ).toEqual(['a: b'])
    expect(payloadErrorMessages('<html>')).toEqual([])
    expect(payloadErrorMessages({ errors: 'nope' })).toEqual([])
    expect(payloadErrorMessages({ errors: [null, 3] })).toEqual([])
  })
})

describe('sessionCookie', () => {
  it('takes the token cookie from Set-Cookie, else builds one from the JSON token', () => {
    const headers = new Headers()
    headers.append('Set-Cookie', 'other=1; Path=/')
    headers.append('Set-Cookie', 'site-token=xyz; Path=/; HttpOnly')
    expect(sessionCookie(headers, 'ignored')).toBe('site-token=xyz')
    expect(sessionCookie(new Headers(), 'abc')).toBe('payload-token=abc')
    expect(sessionCookie(new Headers(), undefined)).toBeNull()
  })
})
