import { LegalText } from '@/components/legal/LegalText'
import { Heading } from '@/components/ui/Heading'
import { ContainedImage } from '@/components/ui/TreatedImage'
import type { ImageData, RichTextData } from '@/content/types'

import styles from './PricingTerms.module.css'

interface PricingTermsProps {
  heading: string
  /** Her Teilnahmebedingungen flyer from Seitentexte; shown instead of the text when set. */
  image: ImageData | null
  /** The terms as text (Lexical): visible without the image, for screen readers with it. */
  content: RichTextData | null
  headingId: string
}

/**
 * The last section on Preise, just above the footer. With the flyer image the text stays in the
 * page, visually hidden, so screen readers and search engines still get the terms.
 */
export function PricingTerms({ heading, image, content, headingId }: PricingTermsProps) {
  return (
    <div className={styles.root}>
      <Heading as="h2" size="section" id={headingId}>
        {heading}
      </Heading>
      {image ? (
        <ContainedImage
          image={image}
          sizes={`(max-width: 800px) 100vw, ${image.width}px`}
          aspectRatio={`${image.width} / ${image.height}`}
          zoom={false}
          className={styles.image}
          style={{ maxWidth: image.width }}
        />
      ) : null}
      {content ? (
        <div className={image ? 'visually-hidden' : undefined}>
          <LegalText content={content} />
        </div>
      ) : null}
    </div>
  )
}
