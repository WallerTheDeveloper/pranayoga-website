import type { Redirect } from '@/payload-types'

import { seedRedirects, type SeedRedirect } from '../../../seed/data/redirects'
import { changesOf, findOne, report, type StepContext } from './context'

/** Where a seed redirect points, with course slugs resolved to ids (needs the course step). */
export function redirectTarget(
  redirect: SeedRedirect,
  courseIds: ReadonlyMap<string, number>,
): Record<string, unknown> {
  if ('toUrl' in redirect) return { type: 'custom', url: redirect.toUrl, reference: null }
  const id = courseIds.get(redirect.toCourseSlug)
  if (id === undefined) throw new Error(`Redirect target course missing: ${redirect.toCourseSlug}`)
  return { type: 'reference', reference: { relationTo: 'courses', value: id }, url: null }
}

/** Creates or corrects the seed's redirects, matched by their old path. */
export async function updateRedirects(ctx: StepContext): Promise<void> {
  for (const redirect of seedRedirects) {
    const title = `redirect ${redirect.from}`
    const patch = { to: redirectTarget(redirect, ctx.courseIds) }
    const current = await findOne<Redirect>(ctx, 'redirects', 'from', redirect.from)
    if (!current) {
      ctx.summary.changed += 1
      ctx.log(`+ ${title}: create`)
      if (!ctx.dryRun) {
        await ctx.client.send('POST', '/api/redirects', { from: redirect.from, ...patch })
      }
      continue
    }
    if (report(ctx, title, changesOf(current, patch)) && !ctx.dryRun) {
      await ctx.client.send('PATCH', `/api/redirects/${current.id}`, patch)
    }
  }
}
