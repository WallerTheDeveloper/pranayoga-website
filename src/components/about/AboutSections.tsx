import { MapPinIcon } from '@/components/icons/UiIcons'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Heading } from '@/components/ui/Heading'
import { TextLink } from '@/components/ui/TextLink'
import { TreatedImage } from '@/components/ui/TreatedImage'
import type { PageCopy } from '@/content/copy'
import { aboutCopy } from '@/content/copy/about'
import { sharedCopy } from '@/content/copy/shared'
import type { ContactData, ImageData } from '@/content/types'
import { routes } from '@/lib/routes'

import styles from './About.module.css'

type AboutCopy = PageCopy<'about'>

interface AboutStoryProps {
  copy: AboutCopy['story']
  headingId: string
}

/** "Weg zum Yoga": her story and training on the left, the facts on the right. */
export function AboutStory({ copy, headingId }: AboutStoryProps) {
  return (
    <div className={styles.storyGrid}>
      <div className={styles.storyText}>
        <div className={styles.block}>
          <Eyebrow>{copy.eyebrow}</Eyebrow>
          <Heading as="h2" size="section" id={headingId}>
            {copy.heading}
          </Heading>
          {copy.paragraphs.map((paragraph, index) => (
            <p key={`${index}-${paragraph}`} className={index === 0 ? styles.body : styles.muted}>
              {paragraph}
            </p>
          ))}
          {copy.closing ? <p className={`serif ${styles.closing}`}>{copy.closing}</p> : null}
        </div>
        <div className={`${styles.block} ${styles.training}`}>
          <Eyebrow>{copy.trainingEyebrow}</Eyebrow>
          <p className={styles.muted}>{copy.training}</p>
        </div>
      </div>
      <dl className={styles.facts} aria-label={copy.factsLabel}>
        {copy.facts.map((fact, index) => (
          <div key={`${index}-${fact.value}`} className={styles.fact}>
            <dt className={`serif ${styles.factValue}`}>{fact.value}</dt>
            <dd className={styles.factLabel}>{fact.label}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

interface TravelGalleryProps {
  images: readonly ImageData[]
  headingId: string
}

/** "Yoga unterwegs": four portrait photos from Seitentexte → Über uns. Hidden without photos. */
export function TravelGallery({ images, headingId }: TravelGalleryProps) {
  if (images.length === 0) return null
  return (
    <div className={styles.gallery}>
      <h3 id={headingId} className={styles.galleryHeading}>
        {aboutCopy.gallery.heading}
      </h3>
      <ul className={styles.galleryGrid} aria-labelledby={headingId}>
        {/* By position: the same photo may sit in two rows. */}
        {images.map((image, index) => (
          <li key={`${index}-${image.src}`}>
            <TreatedImage
              image={image}
              sizes="(max-width: 700px) 45vw, (max-width: 1280px) 25vw, 300px"
              aspectRatio="4 / 5"
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

interface PhilosophyQuoteProps {
  copy: AboutCopy['philosophy']
  headingId: string
}

/** "Lebensphilosophie": her credo as a large centred quote. */
export function PhilosophyQuote({ copy, headingId }: PhilosophyQuoteProps) {
  return (
    <figure className={styles.philosophy}>
      <h2 id={headingId} className={styles.philosophyEyebrow}>
        {copy.eyebrow}
      </h2>
      <blockquote className={styles.quote}>
        <p className="serif">
          {copy.accent ? (
            <>
              „{copy.quote} <em>{copy.accent}</em>“
            </>
          ) : (
            `„${copy.quote}“`
          )}
        </p>
      </blockquote>
      <figcaption className={styles.author}>{copy.author}</figcaption>
    </figure>
  )
}

interface StudioLocationProps {
  contact: ContactData
  image: ImageData | null
  headingId: string
}

/** "Das Studio": a class photo, the address and a link to Kontakt with the map. */
export function StudioLocation({ contact, image, headingId }: StudioLocationProps) {
  const copy = aboutCopy.studio
  const heading =
    contact.street && contact.city ? `${contact.street}, ${contact.city}` : sharedCopy.brand.name
  const address = [contact.street, contact.cityLine].filter(Boolean).join(', ')
  return (
    <div className={styles.studio}>
      <TreatedImage
        image={image}
        sizes="(max-width: 960px) min(560px, 100vw), 560px"
        aspectRatio="3 / 2"
        className={styles.studioPhoto}
      />
      <div className={styles.block}>
        <Eyebrow>{copy.eyebrow}</Eyebrow>
        <Heading as="h2" size="section" id={headingId}>
          {heading}
        </Heading>
        {address ? (
          <p className={styles.address}>
            <MapPinIcon size={22} className={styles.addressIcon} />
            <span>{address}</span>
          </p>
        ) : null}
        <TextLink href={routes.contact()} className={styles.studioLink}>
          {copy.link}
        </TextLink>
      </div>
    </div>
  )
}
