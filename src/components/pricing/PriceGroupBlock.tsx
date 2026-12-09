import { Eyebrow } from '@/components/ui/Eyebrow'
import { Heading } from '@/components/ui/Heading'
import type { PriceGroupView } from '@/content/types'

import styles from './PriceCard.module.css'
import { PriceCard, type PriceCardLinks } from './PriceCard'
import groupStyles from './PriceGroupBlock.module.css'

interface PriceGroupBlockProps {
  group: PriceGroupView
  links: PriceCardLinks
  /** One column of a shared row (`PriceRow`): heading and card line up with its neighbours. */
  inRow?: boolean
}

/** One price group (design `.pgroup`): kicker, title and description, then its cards. */
export function PriceGroupBlock({ group, links, inRow = false }: PriceGroupBlockProps) {
  const headingId = `price-group-${group.id}`
  const className = inRow
    ? `rv ${groupStyles.group} ${groupStyles.inRow}`
    : `rv ${groupStyles.group}`
  return (
    <section className={className} aria-labelledby={headingId}>
      <div className={groupStyles.intro}>
        {group.kicker ? <Eyebrow>{group.kicker}</Eyebrow> : null}
        <Heading as="h2" size="section" id={headingId}>
          {group.title}
        </Heading>
        {group.description ? <p className={groupStyles.description}>{group.description}</p> : null}
      </div>
      <ul className={inRow ? groupStyles.rowCards : styles.grid}>
        {group.blocks.map((block) => (
          <li key={block.id}>
            <PriceCard block={block} links={links} />
          </li>
        ))}
      </ul>
    </section>
  )
}
