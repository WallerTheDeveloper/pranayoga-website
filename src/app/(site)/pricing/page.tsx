import type { Metadata } from 'next'

import { PageHero } from '@/components/blocks/PageHero'
import { TeacherTrainingTeaser } from '@/components/blocks/TeacherTrainingTeaser'
import type { PriceCardLinks } from '@/components/pricing/PriceCard'
import { PriceGroupBlock } from '@/components/pricing/PriceGroupBlock'
import { PricingTerms } from '@/components/pricing/PricingTerms'
import groupStyles from '@/components/pricing/PriceGroupBlock.module.css'
import { signupWayCount, SignupWays } from '@/components/pricing/SignupWays'
import { Section } from '@/components/ui/Section'
import {
  getBusinessSettings,
  getCopyImages,
  getDownloads,
  getPageCopy,
  getPriceGroups,
  getTeacherTraining,
} from '@/content'
import type { PriceGroupView } from '@/content/types'
import { routes } from '@/lib/routes'

/** The first groups (trial, membership) sit above the teacher-training teaser, the rest below. */
const GROUPS_BEFORE_TEASER = 2

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getPageCopy('pricing')
  return {
    title: copy.meta.title,
    description: copy.meta.description,
    alternates: { canonical: routes.pricing() },
  }
}

function GroupStack({ groups, links }: { groups: PriceGroupView[]; links: PriceCardLinks }) {
  return (
    <div className={groupStyles.stack}>
      {groups.map((group) => (
        <PriceGroupBlock key={group.id} group={group} links={links} />
      ))}
    </div>
  )
}

/**
 * Mitgliedschaft & Preise: price groups from the admin, the teaser, the ways to sign up and, last,
 * the Teilnahmebedingungen. "Online anmelden" opens EasyWeek.
 */
export default async function PricingPage() {
  const [copy, settings, groups, training, downloads, images] = await Promise.all([
    getPageCopy('pricing'),
    getBusinessSettings(),
    getPriceGroups(),
    getTeacherTraining(),
    getDownloads(),
    getCopyImages(),
  ])
  const links: PriceCardLinks = {
    whatsAppUrl: settings.whatsApp.personalChatUrl,
    bookingUrl: settings.booking.easyWeekUrl,
  }
  const contract = downloads['membership-contract']
  const hasSignupWays =
    signupWayCount({ bookingUrl: links.bookingUrl, contract, bank: settings.bank }) > 0
  const first = groups.slice(0, GROUPS_BEFORE_TEASER)
  const rest = groups.slice(GROUPS_BEFORE_TEASER)

  return (
    <>
      <PageHero
        crumbs={[{ label: copy.breadcrumb }]}
        heading={copy.hero.heading.text}
        accent={copy.hero.heading.accent}
        lead={copy.hero.lead}
        image={images[copy.hero.image]}
        tight
      />

      {first.length > 0 ? (
        <Section flushTop reveal={false}>
          <GroupStack groups={first} links={links} />
        </Section>
      ) : null}

      {training ? (
        <Section flushTop labelledBy="teacher-training-heading">
          <TeacherTrainingTeaser training={training} headingId="teacher-training-heading" />
        </Section>
      ) : null}

      {rest.length > 0 ? (
        <Section tone="sand" paper reveal={false}>
          <GroupStack groups={rest} links={links} />
        </Section>
      ) : null}

      {hasSignupWays ? (
        <Section labelledBy="signup-ways-heading">
          <SignupWays
            copy={copy.signupWays}
            bookingUrl={links.bookingUrl}
            contract={contract}
            bank={settings.bank}
            headingId="signup-ways-heading"
          />
        </Section>
      ) : null}

      {copy.termsImage || copy.terms ? (
        <Section tone="sand" paper labelledBy="terms-heading">
          <PricingTerms
            heading={copy.termsHeading}
            image={copy.termsImage}
            content={copy.terms}
            headingId="terms-heading"
          />
        </Section>
      ) : null}
    </>
  )
}
