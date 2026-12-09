import type { PriceGroup } from '../../src/payload-types'

import { PSYCHOLOGICAL_YOGA_SLUG } from './courses'

/**
 * Price groups from Preise.dc.html with the client's round-1 prices. A line without a price shows
 * "Preis auf Anfrage"; inclusions in [brackets] are hidden on the site. The order is the site's
 * (2026-12-09): the one-card groups Probestunde, 10er-Karte and Psychologisches Yoga share the
 * first row, above Regelmäßig üben.
 */

/** A block as in Payload, but linked to its course by slug: ids exist only after the course step. */
type SeedBlock = Omit<NonNullable<PriceGroup['blocks']>[number], 'id' | 'course'> & {
  courseSlug?: string
}

export interface SeedPriceGroup {
  kicker: string
  title: string
  /** An earlier title, so a re-run updates the renamed group instead of adding a second one. */
  formerTitle?: string
  description?: string
  blocks: SeedBlock[]
}

const block = (fields: Pick<SeedBlock, 'name' | 'action'> & Partial<SeedBlock>): SeedBlock => ({
  badge: 'none',
  price: null,
  highlighted: false,
  isTrial: false,
  showInSignupForm: false,
  ...fields,
})

const inclusions = (...texts: string[]): SeedBlock['inclusions'] => texts.map((text) => ({ text }))

const ANY_COURSE = 'Jeder Kurs nach Wunsch'

export const seedPriceGroups: SeedPriceGroup[] = [
  {
    kicker: 'Einstieg',
    title: 'Probestunde',
    description: 'Der erste Schritt: eine Stunde in einem Kurs Ihrer Wahl.',
    blocks: [
      block({
        name: 'Probestunde',
        price: 20,
        unit: 'einmalig',
        inclusions: inclusions(
          'Eine Stunde in einem Kurs Ihrer Wahl',
          'Außer Psychologisches Yoga',
        ),
        action: 'whatsapp',
        isTrial: true,
        highlighted: true,
      }),
    ],
  },
  {
    kicker: 'Flexibel',
    title: '10er-Karte',
    description: 'Für alle, die flexibel bleiben möchten.',
    blocks: [
      block({
        name: '10er-Karte',
        price: 200,
        unit: 'für 10 Stunden',
        inclusions: inclusions(ANY_COURSE, '12 Wochen gültig'),
        action: 'signup',
        showInSignupForm: true,
      }),
    ],
  },
  {
    kicker: 'Neuer Gruppenkurs',
    title: 'Psychologisches Yoga',
    formerTitle: 'Jugend-Yoga',
    description: 'Exklusives Kurskonzept',
    blocks: [
      block({
        name: 'Psychologisches Yoga',
        price: 35,
        unit: 'pro Termin',
        inclusions: inclusions('Dauer pro Termin – ca. 90 bis 100 Minuten', 'Einmal pro Woche'),
        action: 'signup',
        showInSignupForm: true,
        courseSlug: PSYCHOLOGICAL_YOGA_SLUG,
      }),
    ],
  },
  {
    kicker: 'Mitgliedschaft',
    title: 'Regelmäßig üben',
    description: 'Monatlicher Beitrag, jeder Kurs nach Wunsch.',
    blocks: [
      block({
        name: '1× pro Woche',
        badge: 'popular',
        price: 85,
        unit: 'pro Monat',
        inclusions: inclusions(ANY_COURSE, 'Mindestlaufzeit [Monate]'),
        action: 'signup',
        highlighted: true,
        showInSignupForm: true,
      }),
      block({
        name: '2× pro Woche',
        price: 145,
        unit: 'pro Monat',
        inclusions: inclusions(ANY_COURSE, 'Mindestlaufzeit [Monate]'),
        action: 'signup',
        showInSignupForm: true,
      }),
      block({
        name: 'Ohne Limit',
        badge: 'promo',
        price: 165,
        unit: 'pro Monat',
        inclusions: inclusions(ANY_COURSE, 'Intensivtraining', 'Mindestlaufzeit [Monate]'),
        action: 'signup',
        showInSignupForm: true,
      }),
    ],
  },
  {
    kicker: 'Privatstunden',
    title: 'Ganz für Sie allein',
    description: 'Einzelunterricht, Termin nach Absprache.',
    blocks: [
      block({
        name: 'Einzelstunde',
        price: 85,
        unit: '60 Minuten',
        inclusions: inclusions('Privatunterricht', 'Termin nach Absprache'),
        action: 'whatsapp',
      }),
      block({
        name: '5er-Karte',
        price: 400,
        unit: '5 × 60 Minuten',
        inclusions: inclusions('Privatunterricht', 'Termin nach Absprache'),
        action: 'whatsapp',
      }),
    ],
  },
]
