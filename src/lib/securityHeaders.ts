/**
 * Response headers that harden every page, the admin and the API (next.config.ts `headers()`).
 * They travel with the app, so they don't depend on the proxy in front (Caddy on the VPS, nginx on
 * staging).
 *
 * - HSTS: browsers use HTTPS for a year. Ignored over plain HTTP (dev, E2E). No includeSubDomains:
 *   the staging host shares its zone with other sites.
 * - nosniff: a file is only ever treated as the type the server says it is.
 * - Referrer-Policy: other sites learn the origin, not the full page URL.
 * - Framing: only the site itself may frame its pages (Payload's Live Preview iframe). X-Frame-Options
 *   for old browsers, `frame-ancestors` for current ones. A full Content-Security-Policy would extend
 *   this value, not add a second header.
 */

export interface SecurityHeader {
  readonly key: string
  readonly value: string
}

export interface SecurityHeaderRule {
  source: string
  headers: SecurityHeader[]
}

export const SECURITY_HEADERS: readonly SecurityHeader[] = Object.freeze([
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
])

/** The `headers()` rules for next.config.ts: every path gets every header. Fresh copies per call. */
export function securityHeaderRules(): SecurityHeaderRule[] {
  return [{ source: '/:path*', headers: SECURITY_HEADERS.map((header) => ({ ...header })) }]
}
