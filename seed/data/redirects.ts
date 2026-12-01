/**
 * Old course URLs of the current site that have no direct successor. Course slugs are resolved at
 * seed time; a redirect only applies while no published course answers the address.
 */

export type SeedRedirect = { from: string } & ({ toCourseSlug: string } | { toUrl: string })

export const seedRedirects: SeedRedirect[] = [
  { from: '/kurse/yin-yoga/', toCourseSlug: 'tibetische-klangschalen' },
  { from: '/kurse/kinder-yoga/', toCourseSlug: 'yoga-fuer-jugendliche' },
  // Unpublished in round 1: the course page answers again as soon as it is republished.
  { from: '/kurse/yoga-fuer-jugendliche/', toUrl: '/kurse/' },
]

/** The first hop's path: a course page, or the typed address. */
export function seedRedirectPath(redirect: SeedRedirect): string {
  return 'toUrl' in redirect ? redirect.toUrl : `/kurse/${redirect.toCourseSlug}/`
}
