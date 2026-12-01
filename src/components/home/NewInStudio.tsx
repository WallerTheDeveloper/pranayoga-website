import { ArrowIcon } from '@/components/icons/UiIcons'
import { Card } from '@/components/ui/Card'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Heading } from '@/components/ui/Heading'
import { Tag } from '@/components/ui/Tag'
import { TreatedImage } from '@/components/ui/TreatedImage'
import type { AccentHeading } from '@/content/copy/home'
import type { CourseSummary } from '@/content/types'

import styles from './NewInStudio.module.css'

interface NewInStudioProps {
  eyebrow: string
  heading: AccentHeading
  linkLabel: string
  /** Published courses announced in the admin ("Auf der Startseite ankündigen"), in order. */
  courses: readonly CourseSummary[]
  headingId: string
}

/**
 * "Neu im Studio": one card per announced course, with its card photo, badge and announcement.
 * Two or more sit side by side; a single one gets the full width.
 */
export function NewInStudio({ eyebrow, heading, linkLabel, courses, headingId }: NewInStudioProps) {
  if (courses.length === 0) return null
  const single = courses.length === 1
  return (
    <div className={styles.stack}>
      <div className={styles.titles}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <Heading as="h2" size="section" accent={heading.accent} id={headingId}>
          {heading.text}
        </Heading>
      </div>
      <div className={single ? styles.one : styles.two}>
        {courses.map((course) => (
          <Card key={course.slug} href={course.href} className={styles.card}>
            <TreatedImage
              image={course.cardImage}
              sizes={single ? '(max-width: 760px) 40vw, 520px' : '(max-width: 760px) 40vw, 260px'}
              aspectRatio={single ? '4 / 3' : '3 / 4'}
              className={styles.photo}
            />
            <div className={styles.body}>
              {course.badge ? (
                <Tag tone="dark" className={styles.tag}>
                  {course.badge.text}
                </Tag>
              ) : null}
              <Heading as="h3" size="cardWide">
                {course.title}
              </Heading>
              <p className={styles.text}>{course.announcement}</p>
              <span className={styles.link}>
                {linkLabel}
                <ArrowIcon size={20} className="card-arrow" />
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
