import type { Metadata } from 'next'

import {
  AboutStory,
  PhilosophyQuote,
  StudioLocation,
  TravelGallery,
} from '@/components/about/AboutSections'
import styles from '@/components/about/About.module.css'
import { CertificateGallery } from '@/components/about/CertificateGallery'
import { PageHero } from '@/components/blocks/PageHero'
import { PranaBand } from '@/components/blocks/PranaBand'
import { SealList } from '@/components/blocks/SealList'
import { SectionIntro } from '@/components/blocks/SectionIntro'
import { TrialOffer } from '@/components/blocks/TrialOffer'
import { Section } from '@/components/ui/Section'
import { getBusinessSettings, getCopyImages, getPageCopy, getTrialOffer } from '@/content'
import { routes } from '@/lib/routes'

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getPageCopy('about')
  return {
    title: copy.meta.title,
    description: copy.meta.description,
    alternates: { canonical: routes.about() },
  }
}

/** Über uns: Liudmyla's story, travels, philosophy, Prana, certificates, studio, trial. */
export default async function AboutPage() {
  const [copy, teacher, settings, trial, images] = await Promise.all([
    getPageCopy('about'),
    getPageCopy('teacher'),
    getBusinessSettings(),
    getTrialOffer(),
    getCopyImages(),
  ])
  const certificates = copy.certificates.items

  return (
    <>
      <PageHero
        crumbs={[{ label: copy.breadcrumb }]}
        heading={copy.hero.heading.text}
        accent={copy.hero.heading.accent}
        lead={copy.hero.lead}
        image={images[copy.hero.image]}
      >
        <SealList seals={teacher.seals} label={teacher.sealsLabel} />
      </PageHero>

      <Section tone="sand" paper labelledBy="story-heading">
        <AboutStory copy={copy.story} headingId="story-heading" />
        <TravelGallery
          images={copy.gallery.images.map((key) => images[key])}
          headingId="gallery-heading"
        />
      </Section>

      <Section labelledBy="philosophy-heading">
        <PhilosophyQuote copy={copy.philosophy} headingId="philosophy-heading" />
      </Section>

      <PranaBand word={copy.prana.word} eyebrow={copy.prana.eyebrow} text={copy.prana.text} />

      {certificates.length > 0 ? (
        <Section labelledBy="certificates-heading" innerClassName={styles.certificates}>
          <SectionIntro
            eyebrow={copy.certificates.eyebrow}
            heading={copy.certificates.heading}
            headingId="certificates-heading"
            intro={copy.certificates.intro}
          />
          <CertificateGallery certificates={certificates} />
          <p className={styles.hint}>{copy.certificates.hint}</p>
        </Section>
      ) : null}

      <Section tone="sand" paper labelledBy="studio-heading">
        <StudioLocation
          contact={settings.contact}
          image={images[copy.studio.image]}
          headingId="studio-heading"
        />
      </Section>

      {trial ? (
        <Section labelledBy="trial-heading">
          <TrialOffer
            trial={trial}
            eyebrow={copy.trial.eyebrow}
            priceJoiner={copy.trial.priceJoiner}
            text={copy.trial.text}
            whatsAppUrl={settings.whatsApp.personalChatUrl}
            contact={settings.contact}
            headingId="trial-heading"
          />
        </Section>
      ) : null}
    </>
  )
}
