import { MailIcon, PhoneIcon } from '@/components/icons/UiIcons'
import { WhatsAppButton } from '@/components/ui/WhatsAppButton'
import { sharedCopy } from '@/content/copy/shared'
import type { ContactData } from '@/content/types'

import styles from './MobileActionBar.module.css'

interface MobileActionBarProps {
  /** Liudmyla's personal chat. */
  whatsAppUrl: string | null
  contact: ContactData
}

/** WhatsApp / Anrufen / E-Mail at the bottom of phone screens. */
export function MobileActionBar({ whatsAppUrl, contact }: MobileActionBarProps) {
  const bar = sharedCopy.mobileBar
  if (!whatsAppUrl && !contact.phoneHref && !contact.emailHref) return null
  return (
    <div className={styles.root} role="region" aria-label={bar.label}>
      {whatsAppUrl ? (
        <WhatsAppButton
          href={whatsAppUrl}
          label={bar.book}
          ariaLabel={sharedCopy.whatsApp.bookAriaLabel}
          size="bar"
        />
      ) : null}
      {contact.phoneHref && contact.phoneDisplay ? (
        <a
          className={styles.square}
          href={contact.phoneHref}
          aria-label={`${bar.callAriaPrefix} ${contact.phoneDisplay}`}
        >
          <PhoneIcon size={22} />
          <span>{bar.call}</span>
        </a>
      ) : null}
      {contact.emailHref && contact.email ? (
        <a
          className={styles.square}
          href={contact.emailHref}
          aria-label={`${bar.emailAriaPrefix} ${contact.email}`}
        >
          <MailIcon size={22} />
          <span>{bar.email}</span>
        </a>
      ) : null}
    </div>
  )
}
