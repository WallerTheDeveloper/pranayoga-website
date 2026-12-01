import { Eyebrow } from '@/components/ui/Eyebrow'
import { Heading } from '@/components/ui/Heading'

import styles from './CourseMoreInfo.module.css'

interface CourseMoreInfoProps {
  eyebrow: string
  heading: string
  paragraphs: readonly string[]
  headingId: string
}

/**
 * "Weitere Infos" after the benefits (e.g. "Was dich in dieser Yogastunde erwartet"): heading left,
 * paragraphs right, like "Für wen" without a photo. The page leaves it out without paragraphs.
 */
export function CourseMoreInfo({ eyebrow, heading, paragraphs, headingId }: CourseMoreInfoProps) {
  return (
    <div className={styles.split}>
      <div className={styles.titles}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <Heading as="h2" size="section" id={headingId}>
          {heading}
        </Heading>
      </div>
      <div className={styles.column}>
        {paragraphs.map((text, index) => (
          <p key={`${index}-${text}`} className={index === 0 ? styles.first : styles.paragraph}>
            {text}
          </p>
        ))}
      </div>
    </div>
  )
}
