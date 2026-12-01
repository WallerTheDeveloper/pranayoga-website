import type { PriceGroup } from '@/payload-types'

import { seedPriceGroups, type SeedPriceGroup } from '../../../seed/data/prices'
import { priceGroupData } from '../../../seed/steps/content'
import { alignRows } from '../lib/rows'
import { changesOf, report, warnIfNewerDraft, type FindResult, type StepContext } from './context'

const WRITE = { depth: 0, draft: false } as const

/** The group a seed group updates: same title, or its title before round 1. */
export function matchGroup<T extends Pick<PriceGroup, 'title'>>(
  groups: readonly T[],
  group: Pick<SeedPriceGroup, 'title' | 'formerTitle'>,
): T | undefined {
  return (
    groups.find((doc) => doc.title === group.title) ??
    groups.find((doc) => group.formerTitle !== undefined && doc.title === group.formerTitle)
  )
}

/** Brings the price groups to the seed's prices and texts, keeping row ids (needs course ids). */
export async function updatePriceGroups(ctx: StepContext): Promise<void> {
  const { docs } = await ctx.client.get<FindResult<PriceGroup>>('/api/price-groups', {
    depth: 0,
    limit: 100,
    draft: false,
  })

  for (const [index, group] of seedPriceGroups.entries()) {
    const title = `price group "${group.title}"`
    const desired = priceGroupData(group, index + 1, ctx.courseIds)
    const current = matchGroup(docs, group)

    if (!current) {
      ctx.summary.changed += 1
      ctx.log(`+ ${title}: create`)
      if (!ctx.dryRun) await ctx.client.send('POST', '/api/price-groups', desired, WRITE)
      continue
    }

    await warnIfNewerDraft(ctx, `/api/price-groups/${current.id}`, current, title)
    const patch = alignRows(current, desired)
    if (report(ctx, title, changesOf(current, patch)) && !ctx.dryRun) {
      await ctx.client.send('PATCH', `/api/price-groups/${current.id}`, patch, WRITE)
    }
  }
}
