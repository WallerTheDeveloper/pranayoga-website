import { QuoteMark } from '@/components/icons/UiIcons'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Heading } from '@/components/ui/Heading'
import { TextLink } from '@/components/ui/TextLink'
import { TreatedImage } from '@/components/ui/TreatedImage'
import type { PageCopy } from '@/content/copy'
import type { CopyImages } from '@/content/media'
import { routes } from '@/lib/routes'

import { SealList } from './SealList'
import styles from './TeacherCard.module.css'

interface TeacherCardProps {
  copy: PageCopy<'teacher'>
  images: CopyImages
  headingId?: string
}

/** One subheading with its paragraphs ("Über mich", "Meine Philosophie"). */
function TeacherText({ heading, paragraphs }: { heading: string; paragraphs: readonly string[] }) {
  return (
    <div className={styles.text}>
      <Heading as="h3" size="cardWide">
        {heading}
      </Heading>
      {paragraphs.map((paragraph, index) => (
        <p key={`${index}-${paragraph}`} className={styles.bio}>
          {paragraph}
        </p>
      ))}
    </div>
  )
}

/** Liudmyla's portrait, Über mich and Meine Philosophie, quote and her Yoga Alliance seals. */
export function TeacherCard({ copy, images, headingId }: TeacherCardProps) {
  return (
    <div className={styles.split}>
      <TreatedImage
        image={images[copy.portrait]}
        sizes="(max-width: 960px) min(440px, 100vw), 440px"
        aspectRatio="4 / 5"
        className={styles.portrait}
      />
      <div className={styles.body}>
        <div className={styles.intro}>
          <Eyebrow>{copy.eyebrow}</Eyebrow>
          <Heading as="h2" size="section" id={headingId}>
            {copy.name}
          </Heading>
          <TeacherText heading={copy.bioHeading} paragraphs={copy.bio} />
          <TeacherText heading={copy.philosophyHeading} paragraphs={copy.philosophy} />
        </div>
        <blockquote className={styles.quote}>
          <QuoteMark color="var(--color-clay)" className={styles.quoteMark} />
          <p className={`serif ${styles.quoteText}`}>{copy.quote}</p>
        </blockquote>
        <SealList seals={copy.seals} label={copy.sealsLabel} />
        <TextLink href={routes.about()} className={styles.more}>
          {copy.moreLink}
        </TextLink>
      </div>
    </div>
  )
}
