import type { PriceGroupView } from '@/content/types'

/** One row on Preise: a group of its own, or several one-card groups side by side. */
export type PriceRowGroups = readonly PriceGroupView[]

function isSingleCard(group: PriceGroupView): boolean {
  return group.blocks.length === 1
}

/**
 * Splits the price groups, in their admin order, into the rows of the pricing page.
 * Consecutive groups with exactly one card share a row (Probestunde, 10er-Karte, Psychologisches
 * Yoga); every other group, and a one-card group without such a neighbour, is a row of its own.
 */
export function priceRows(groups: readonly PriceGroupView[]): PriceRowGroups[] {
  return groups.reduce<PriceRowGroups[]>((rows, group) => {
    const last = rows.at(-1)
    const joinsLast = last !== undefined && isSingleCard(group) && last.every(isSingleCard)
    if (!joinsLast) return [...rows, [group]]
    return [...rows.slice(0, -1), [...last, group]]
  }, [])
}
