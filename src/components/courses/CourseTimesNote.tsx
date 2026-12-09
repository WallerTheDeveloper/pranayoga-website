import { CertificateGallery } from '@/components/about/CertificateGallery'
import { ClockIcon } from '@/components/icons/UiIcons'
import { AdminValue } from '@/components/ui/AdminValue'
import { WhatsAppButton } from '@/components/ui/WhatsAppButton'
import { sharedCopy } from '@/content/copy/shared'
import type { ImageData } from '@/content/types'

import styles from './CourseTimesNote.module.css'

interface CourseTimesNoteProps {
  heading: string
  text: string
  whatsAppUrl: string | null
  /** Her weekly schedule (Seitentexte → Kurse); the note looks as before without it. */
  image?: ImageData | null
}

/**
 * Under the course grid: where to find times and free places, and the WhatsApp button. With the
 * schedule image, the image sits beside them (below the text on phones) and opens larger on a
 * click; the heading names it, so no caption repeats it.
 */
export function CourseTimesNote({
  heading,
  text,
  whatsAppUrl,
  image = null,
}: CourseTimesNoteProps) {
  return (
    <div className={image ? `${styles.root} ${styles.withImage}` : styles.root}>
      <div className={styles.copy}>
        <ClockIcon size={28} className={styles.icon} />
        <div className={styles.text}>
          <p className={`serif ${styles.heading}`}>{heading}</p>
          <p className={styles.body}>{text}</p>
        </div>
      </div>
      {image ? (
        <CertificateGallery
          certificates={[{ image, caption: heading }]}
          shape="natural"
          dialogLabel={heading}
          showCaption={false}
          className={styles.image}
        />
      ) : null}
      <AdminValue value={whatsAppUrl}>
        {(href) => (
          <div className={styles.action}>
            <WhatsAppButton
              href={href}
              label={sharedCopy.whatsApp.bookLabel}
              ariaLabel={sharedCopy.whatsApp.bookAriaLabel}
              withArrow
              className={styles.button}
            />
          </div>
        )}
      </AdminValue>
    </div>
  )
}
