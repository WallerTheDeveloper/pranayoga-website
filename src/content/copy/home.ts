import type { CopyMediaKey } from './mediaRefs'

/** A heading whose last words are set in italic (the design's `<em>` accent). */
export interface AccentHeading {
  text: string
  accent: string
}

/** Home page copy (Startseite.dc.html). Admin data (courses, reviews, prices) is not in here. */
export const homeCopy = {
  meta: {
    title: 'Prana Yoga Studio Essen – Hatha Yoga in Essen-Borbeck',
    description:
      'Yoga-Kurse für jedes Alter und jede Fitness in Essen-Borbeck – bei Liudmyla Schiemann, mit über 20 Jahren Praxiserfahrung. Probestunde über WhatsApp anfragen.',
  },
  hero: {
    eyebrow: 'Hatha Yoga Studio in Essen-Borbeck',
    heading: {
      text: 'Ein gesunder Geist in einem gesunden Körper und wo das alles zusammenpasst,',
      accent: 'wohnt auch die Seele gern.',
    },
    lead: 'Yoga-Kurse für jedes Alter und jedes Erfahrungsslevel.',
    image: 'homeHero' as CopyMediaKey,
  },
  courses: {
    eyebrow: 'Kurse',
    heading: { text: 'Unsere Yoga-Kurse –', accent: 'für jeden geeignet.' },
    intro: 'Der Kurs ist für alle geeignet – unabhängig von Alter, Beruf oder Erfahrungsslevel.',
    allCourses: 'Alle Kurse ansehen',
    cardLink: 'Mehr erfahren',
  },
  newInStudio: {
    eyebrow: 'Neu im Studio',
    /** The announced courses follow as cards; an empty accent = no italic part. */
    heading: { text: 'Bald startet ein neuer Gruppenkurs:', accent: '' },
    link: 'Zum Kurs',
  },
  prana: {
    word: 'Prana',
    eyebrow: 'Warum Prana?',
    text: 'Prana bedeutet Lebensenergie – die Kraft, die alles Lebendige durchströmt. Der Atem verbindet Körper und Psyche und lässt diese Energie frei fließen.',
  },
  reviews: {
    eyebrow: 'Stimmen',
    heading: 'Aus den Google-Bewertungen',
    allReviews: 'Alle Bewertungen auf Google',
    allReviewsAriaLabel: 'Alle Bewertungen auf Google (öffnet Google)',
  },
  trial: {
    eyebrow: 'Einstieg',
    /** "Probestunde für 15 €"; without a price the heading is just the block name. */
    priceJoiner: 'für',
    text: 'Eine Stunde in einem Kurs Ihrer Wahl.',
  },
} as const
