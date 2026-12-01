import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { PageHero } from '@/components/blocks/PageHero'
import { SignupForm } from '@/components/forms/SignupForm'
import { SignupAside } from '@/components/signup/SignupAside'
import styles from '@/components/signup/SignupAside.module.css'
import { Section } from '@/components/ui/Section'
import {
  getBusinessSettings,
  getPageCopy,
  getSignupPlanGroups,
  getTechnicalSettings,
} from '@/content'
import { routes } from '@/lib/routes'

/**
 * Rendered per request: from the cache, Next 16.4 sends a cached redirect's `Location` header twice
 * on the first visit after a publish (it appends the stored headers to the ones the render set).
 * The settings and texts it reads are cached, so this costs little.
 */
export const dynamic = 'force-dynamic'

/**
 * While the form is switched off (Technik → Funktionen), the address leads to Preise with a
 * temporary 307, so the old link keeps working and the form can come back without a deploy.
 */
async function isSwitchedOff(): Promise<boolean> {
  const technical = await getTechnicalSettings()
  return !technical.featureFlags.signupForm
}

export async function generateMetadata(): Promise<Metadata> {
  // The page itself redirects; here it only stays out of search results.
  if (await isSwitchedOff()) return { robots: { index: false } }
  const copy = await getPageCopy('signup')
  return {
    title: copy.meta.title,
    description: copy.meta.description,
    alternates: { canonical: routes.signup() },
  }
}

/** Anmeldeformular: the binding signup, UI only until launch (docs/PLAN.md "Phase 3"). */
export default async function SignupPage() {
  if (await isSwitchedOff()) redirect(routes.pricing())
  const [copy, pricing, settings, planGroups] = await Promise.all([
    getPageCopy('signup'),
    getPageCopy('pricing'),
    getBusinessSettings(),
    getSignupPlanGroups(),
  ])
  const whatsAppUrl = settings.whatsApp.personalChatUrl

  return (
    <>
      <PageHero
        crumbs={[{ label: pricing.breadcrumb, href: routes.pricing() }, { label: copy.breadcrumb }]}
        heading={copy.heading}
        lead={copy.lead}
        image={null}
        tight
      />
      <Section flushTop innerClassName={styles.layout}>
        <SignupForm
          planGroups={planGroups}
          bank={{ bankName: settings.bank.bankName, iban: settings.bank.iban }}
          whatsAppUrl={whatsAppUrl}
        />
        <SignupAside whatsAppUrl={whatsAppUrl} contact={settings.contact} />
      </Section>
    </>
  )
}
