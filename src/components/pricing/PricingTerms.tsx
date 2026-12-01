import { LegalText } from '@/components/legal/LegalText'
import { Heading } from '@/components/ui/Heading'
import type { RichTextData } from '@/content/types'

import styles from './PricingTerms.module.css'

interface PricingTermsProps {
  heading: string
  /** Teilnahmebedingungen from Seitentexte (Lexical). */
  content: RichTextData
  headingId: string
}

/** The last section on Preise, just above the footer. */
export function PricingTerms({ heading, content, headingId }: PricingTermsProps) {
  return (
    <div className={styles.root}>
      <Heading as="h2" size="section" id={headingId}>
        {heading}
      </Heading>
      <LegalText content={content} />
    </div>
  )
}
