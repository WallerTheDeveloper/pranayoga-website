import type { PriceCardLinks } from './PriceCard'
import { PriceGroupBlock } from './PriceGroupBlock'
import groupStyles from './PriceGroupBlock.module.css'
import type { PriceRowGroups } from './priceRows'

interface PriceRowProps {
  row: PriceRowGroups
  links: PriceCardLinks
}

/**
 * One row of Preise (see `priceRows`). A group of its own is the plain group block. One-card groups
 * sharing a row stand side by side on the card grid, each card under its own heading; the
 * headings and the cards line up across the row.
 */
export function PriceRow({ row, links }: PriceRowProps) {
  const [only] = row
  if (row.length === 1 && only) return <PriceGroupBlock group={only} links={links} />
  return (
    <div className={groupStyles.row}>
      {row.map((group) => (
        <PriceGroupBlock key={group.id} group={group} links={links} inRow />
      ))}
    </div>
  )
}
