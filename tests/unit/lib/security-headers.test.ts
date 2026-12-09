import { describe, expect, it } from 'vitest'

import { SECURITY_HEADERS, securityHeaderRules } from '@/lib/securityHeaders'

function headerValue(key: string): string | undefined {
  return SECURITY_HEADERS.find((header) => header.key.toLowerCase() === key.toLowerCase())?.value
}

describe('SECURITY_HEADERS', () => {
  it('tells browsers to use HTTPS for a year, for this host only', () => {
    // No includeSubDomains/preload: the staging host is a subdomain of a zone with other sites.
    expect(headerValue('Strict-Transport-Security')).toBe('max-age=31536000')
  })

  it('stops browsers from guessing content types', () => {
    expect(headerValue('X-Content-Type-Options')).toBe('nosniff')
  })

  it('sends only the origin to other sites', () => {
    expect(headerValue('Referrer-Policy')).toBe('strict-origin-when-cross-origin')
  })

  it('lets only the site itself frame its pages (Live Preview), in old and new browsers', () => {
    expect(headerValue('X-Frame-Options')).toBe('SAMEORIGIN')
    expect(headerValue('Content-Security-Policy')).toBe("frame-ancestors 'self'")
  })

  it('names each header once', () => {
    const keys = SECURITY_HEADERS.map((header) => header.key.toLowerCase())
    expect(new Set(keys).size).toBe(keys.length)
  })
})

describe('securityHeaderRules', () => {
  it('applies the headers to every path, admin and API included', () => {
    expect(securityHeaderRules()).toEqual([{ source: '/:path*', headers: SECURITY_HEADERS }])
  })

  it('returns fresh copies, so Next can’t change the shared list', () => {
    const [first] = securityHeaderRules()
    const [second] = securityHeaderRules()
    expect(first).not.toBe(second)
    expect(first?.headers).not.toBe(SECURITY_HEADERS)
    expect(first?.headers[0]).not.toBe(SECURITY_HEADERS[0])
  })
})
