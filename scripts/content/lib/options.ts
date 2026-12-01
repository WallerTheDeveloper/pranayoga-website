import { existsSync, readFileSync } from 'node:fs'
import { parseArgs, parseEnv } from 'node:util'

import { z } from 'zod'

export interface ScriptOptions {
  /** Site origin without a trailing slash. */
  baseUrl: string
  dryRun: boolean
  adminEmail: string
  adminPassword: string
  /** nginx basic auth as "user:password". */
  basicAuth?: string
  /** The client's account, switched to `editor` at the end; skipped when unset. */
  clientEmail?: string
}

export const USAGE = `Usage: pnpm content:round-1 [--url <origin>] [--dry-run] [--env-file <path>]

  --url        Site to update (default http://localhost:3000). Plain http only for localhost.
  --dry-run    Log in, read and print the planned changes; write nothing.
  --env-file   Env file to read (default .env.content when present). Set variables win.

Environment:
  CONTENT_ADMIN_EMAIL, CONTENT_ADMIN_PASSWORD   an admin account of that site (required)
  CONTENT_BASIC_AUTH                            nginx basic auth as user:password (staging)
  CONTENT_CLIENT_EMAIL                          the client's account, set to "editor" at the end`

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])

/** An http(s) origin; credentials go over it, so plain http is allowed for this machine only. */
export function parseSiteUrl(value: string): string {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    throw new Error(`--url is not a valid URL: ${value}`)
  }
  if (url.protocol === 'https:') return url.origin
  if (url.protocol === 'http:' && LOCAL_HOSTS.has(url.hostname)) return url.origin
  throw new Error('--url must use https (plain http only for localhost)')
}

const emptyAsUndefined = (value: unknown) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value

const envSchema = z.object({
  CONTENT_ADMIN_EMAIL: z
    .string({ error: 'CONTENT_ADMIN_EMAIL is required' })
    .trim()
    .pipe(z.email('CONTENT_ADMIN_EMAIL must be an email address')),
  CONTENT_ADMIN_PASSWORD: z
    .string({ error: 'CONTENT_ADMIN_PASSWORD is required' })
    .min(1, 'CONTENT_ADMIN_PASSWORD is required'),
  CONTENT_BASIC_AUTH: z.preprocess(
    emptyAsUndefined,
    z
      .string()
      .regex(/^[^:]+:.+$/, 'CONTENT_BASIC_AUTH must look like user:password')
      .optional(),
  ),
  CONTENT_CLIENT_EMAIL: z.preprocess(
    emptyAsUndefined,
    z.string().trim().pipe(z.email('CONTENT_CLIENT_EMAIL must be an email address')).optional(),
  ),
})

/** Variables from an env file, overridden by the ones already set. */
export function mergeEnvFile(
  env: Readonly<Record<string, string | undefined>>,
  path: string | undefined,
): Record<string, string | undefined> {
  if (!path || !existsSync(path)) return { ...env }
  const fromFile = parseEnv(readFileSync(path, 'utf8'))
  return { ...fromFile, ...env }
}

export function parseOptions(
  argv: readonly string[],
  env: Readonly<Record<string, string | undefined>>,
): ScriptOptions | 'help' {
  const { values } = parseArgs({
    args: [...argv],
    options: {
      url: { type: 'string', default: 'http://localhost:3000' },
      'dry-run': { type: 'boolean', default: false },
      'env-file': { type: 'string' },
      help: { type: 'boolean', default: false },
    },
    strict: true,
  })
  if (values.help) return 'help'
  if (values['env-file'] && !existsSync(values['env-file'])) {
    throw new Error(`--env-file not found: ${values['env-file']}`)
  }
  const merged = mergeEnvFile(env, values['env-file'] ?? '.env.content')
  const parsed = envSchema.safeParse(merged)
  if (!parsed.success) {
    throw new Error(parsed.error.issues.map((issue) => issue.message).join('\n'))
  }
  const config = parsed.data
  return {
    baseUrl: parseSiteUrl(values.url),
    dryRun: values['dry-run'],
    adminEmail: config.CONTENT_ADMIN_EMAIL,
    adminPassword: config.CONTENT_ADMIN_PASSWORD,
    basicAuth: config.CONTENT_BASIC_AUTH,
    clientEmail: config.CONTENT_CLIENT_EMAIL,
  }
}
