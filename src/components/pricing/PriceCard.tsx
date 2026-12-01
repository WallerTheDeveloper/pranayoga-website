import type { ReactNode } from 'react'

import { CheckIcon } from '@/components/icons/UiIcons'
import { Button } from '@/components/ui/Button'
import { Tag } from '@/components/ui/Tag'
import { WhatsAppButton } from '@/components/ui/WhatsAppButton'
import { pricingCopy } from '@/content/copy/pricing'
import { sharedCopy } from '@/content/copy/shared'
import type { PriceBlockView } from '@/content/types'

import styles from './PriceCard.module.css'

/** Where the card buttons lead; a button is left out while its link is missing. */
export interface PriceCardLinks {
  /** Liudmyla's personal chat. */
  whatsAppUrl: string | null
  /** EasyWeek, for "Online anmelden". */
  bookingUrl: string | null
}

interface PriceCardProps {
  block: PriceBlockView
  links: PriceCardLinks
}

/** The card's button, or null while its link is missing. */
function cardAction(block: PriceBlockView, links: PriceCardLinks): ReactNode {
  if (block.action === 'whatsapp') {
    return links.whatsAppUrl ? (
      <WhatsAppButton
        href={links.whatsAppUrl}
        label={sharedCopy.whatsApp.bookLabel}
        ariaLabel={sharedCopy.whatsApp.bookAriaLabel}
        className={styles.fullWidth}
      />
    ) : null
  }
  return links.bookingUrl ? (
    <Button
      href={links.bookingUrl}
      external
      variant="outline"
      ariaLabel={pricingCopy.card.signupAriaLabel(block.name)}
    >
      {pricingCopy.card.signup}
    </Button>
  ) : null
}

/**
 * One price block (design `.pcard`): name and badge, price and unit, what is included, and its
 * action. The WhatsApp button opens the personal chat; "Online anmelden" opens EasyWeek.
 */
export function PriceCard({ block, links }: PriceCardProps) {
  const copy = pricingCopy.card
  const action = cardAction(block, links)
  const classes = [styles.card, block.highlighted ? styles.featured : ''].filter(Boolean).join(' ')
  return (
    <article className={classes}>
      <div className={styles.header}>
        <h3 className={`serif ${styles.name}`}>{block.name}</h3>
        {block.badge ? <Tag>{copy.badges[block.badge]}</Tag> : null}
      </div>
      <p className={styles.priceLine}>
        {block.priceLabel ? (
          <>
            <span className={`serif ${styles.price}`}>{block.priceLabel}</span>
            {block.unit ? <span className={styles.unit}>{block.unit}</span> : null}
          </>
        ) : (
          <span className={`serif ${styles.onRequest}`}>{copy.priceOnRequest}</span>
        )}
      </p>
      {block.inclusions.length > 0 ? (
        <ul className={styles.inclusions} aria-label={copy.inclusionsLabel}>
          {block.inclusions.map((item) => (
            <li key={item}>
              <CheckIcon size={20} className={styles.check} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {action ? <div className={styles.action}>{action}</div> : null}
    </article>
  )
}
