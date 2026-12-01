import { ClockIcon } from '@/components/icons/UiIcons'
import { AdminValue } from '@/components/ui/AdminValue'
import { WhatsAppButton } from '@/components/ui/WhatsAppButton'
import { sharedCopy } from '@/content/copy/shared'

import styles from './CourseTimesNote.module.css'

interface CourseTimesNoteProps {
  heading: string
  text: string
  whatsAppUrl: string | null
}

/** Under the course grid: where to find times and free places, and the WhatsApp button. */
export function CourseTimesNote({ heading, text, whatsAppUrl }: CourseTimesNoteProps) {
  return (
    <div className={styles.root}>
      <div className={styles.copy}>
        <ClockIcon size={28} className={styles.icon} />
        <div className={styles.text}>
          <p className={`serif ${styles.heading}`}>{heading}</p>
          <p className={styles.body}>{text}</p>
        </div>
      </div>
      <AdminValue value={whatsAppUrl}>
        {(href) => (
          <WhatsAppButton
            href={href}
            label={sharedCopy.whatsApp.bookLabel}
            ariaLabel={sharedCopy.whatsApp.bookAriaLabel}
            withArrow
          />
        )}
      </AdminValue>
    </div>
  )
}
