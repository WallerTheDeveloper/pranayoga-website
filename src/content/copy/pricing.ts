import type { PriceBadge } from '../types'
import type { AccentHeading } from './home'
import type { CopyMediaKey } from './mediaRefs'

const WAY_COUNT_WORDS = ['Kein', 'Ein', 'Zwei', 'Drei'] as const

/** Mitgliedschaft & Preise (Mitgliedschaft-Preise.dc.html). Prices and bank data come from the admin. */
export const pricingCopy = {
  meta: {
    title: 'Mitgliedschaft & Preise',
    description:
      'Probestunde, Mitgliedschaft, 10er-Karte, Psychologisches Yoga und Privatstunden im Prana Yoga Studio Essen – mit Online-Anmeldung, Vertrag zum Herunterladen und Bankverbindung.',
  },
  breadcrumb: 'Mitgliedschaft & Preise',
  hero: {
    heading: { text: 'Mitgliedschaft', accent: '& Preise' } satisfies AccentHeading,
    lead: 'Investieren Sie heute in Ihre Gesundheit, um morgen mehr Lebensqualität zu genießen. Gesundheit ist kein Luxus, sondern eine bewusste Investition in sich selbst.',
    image: 'pricingHero' as CopyMediaKey,
  },
  card: {
    badges: { popular: 'Beliebt', promo: 'Aktion' } satisfies Record<PriceBadge, string>,
    /** In place of the amount while the studio has not set a price. */
    priceOnRequest: 'Preis auf Anfrage',
    inclusionsLabel: 'Enthalten',
    signup: 'Online anmelden',
    /** Accessible name: "Online anmelden: 1× pro Woche (öffnet EasyWeek)". */
    signupAriaLabel: (name: string): string => `Online anmelden: ${name} (öffnet EasyWeek)`,
  },
  teacherTrainingLabel: 'Yogaausbildung',
  signupWays: {
    eyebrow: 'Anmelden',
    heading: 'So melden Sie sich an',
    /** "Drei Wege – wählen Sie den, der für Sie am einfachsten ist."; nothing for a single way. */
    intro: (count: number): string | null =>
      count <= 1
        ? null
        : `${WAY_COUNT_WORDS[count] ?? String(count)} Wege – wählen Sie den, der für Sie am einfachsten ist.`,
    online: {
      title: 'Online anmelden',
      text: 'Kurs auswählen und Ihren Platz direkt online bei EasyWeek buchen.',
      button: 'Online anmelden',
      buttonAriaLabel: 'Online anmelden (öffnet EasyWeek)',
    },
    contract: {
      title: 'Vertrag herunterladen',
      text: 'Ausdrucken, unterschreiben und im Studio abgeben.',
      button: 'Vertrag herunterladen (PDF)',
    },
    transfer: {
      title: 'Per Überweisung',
    },
  },
  /** Above the Teilnahmebedingungen (Seitentexte rich text) at the end of the page. */
  termsHeading: 'Teilnahmebedingungen',
  bank: {
    bankName: 'Bank',
    accountHolder: 'Kontoinhaber',
    iban: 'IBAN',
    paymentReference: 'Verwendungszweck',
    copy: 'IBAN kopieren',
    copied: 'Kopiert',
    copiedStatus: 'Die IBAN wurde in die Zwischenablage kopiert.',
    copyFailed:
      'Kopieren hat nicht geklappt. Bitte markieren Sie die IBAN und kopieren Sie sie selbst.',
  },
} as const
