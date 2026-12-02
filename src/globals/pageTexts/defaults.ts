import { aboutCopy } from '@/content/copy/about'
import { contactCopy } from '@/content/copy/contact'
import { courseCopy } from '@/content/copy/course'
import { coursesCopy } from '@/content/copy/courses'
import { homeCopy } from '@/content/copy/home'
import { pricingCopy } from '@/content/copy/pricing'
import { teacherCopy } from '@/content/copy/teacher'
import { teacherTrainingCopy } from '@/content/copy/teacherTraining'
import type { PageText } from '@/payload-types'

interface AccentDefault {
  text: string
  accent: string
}

function accent(heading: { readonly text: string; readonly accent: string }): AccentDefault {
  return { text: heading.text, accent: heading.accent }
}

function rows(texts: readonly string[]): { text: string }[] {
  return texts.map((text) => ({ text }))
}

/** An empty copy text has no default: the field starts empty and nothing shows. */
function optional(text: string): string | null {
  return text.length > 0 ? text : null
}

const page = teacherTrainingCopy.page

/**
 * The Seitentexte text defaults: today's code copy (src/content/copy) in the global's shape. The
 * admin shows them in new fields, the seed publishes them, and getPageCopy() falls back to the
 * same code copy whenever a field is empty, so a text never goes blank. Images have no defaults.
 */
export const PAGE_TEXT_DEFAULTS = {
  home: {
    heroHeading: accent(homeCopy.hero.heading),
    heroLead: homeCopy.hero.lead,
    coursesIntro: homeCopy.courses.intro,
    newInStudioEyebrow: homeCopy.newInStudio.eyebrow,
    newInStudioHeading: accent(homeCopy.newInStudio.heading),
    pranaText: homeCopy.prana.text,
    teacherBio: rows(teacherCopy.bio),
    teacherPhilosophy: rows(teacherCopy.philosophy),
    teacherQuote: teacherCopy.quote,
  },
  courses: {
    heroLead: coursesCopy.hero.lead,
    timesHeading: coursesCopy.times.heading,
    timesText: coursesCopy.times.text,
  },
  coursePages: {
    bookingHint: courseCopy.hero.hint,
    trialHint: courseCopy.trial.hint,
    medicalNote: courseCopy.audience.medicalNote,
  },
  about: {
    heroLead: aboutCopy.hero.lead,
    storyHeading: aboutCopy.story.heading,
    storyParagraphs: rows(aboutCopy.story.paragraphs),
    storyClosing: optional(aboutCopy.story.closing),
    storyTraining: aboutCopy.story.training,
    storyFacts: aboutCopy.story.facts.map((fact) => ({ value: fact.value, label: fact.label })),
    philosophy: { text: aboutCopy.philosophy.quote, accent: aboutCopy.philosophy.accent },
  },
  training: {
    heroHeading: accent(page.hero.heading),
    heroLead: page.hero.lead,
    professionalHeading: page.professional.heading,
    professionalTagline: optional(page.professional.tagline),
    bilingualText: page.bilingual.text,
    datesText: page.dates.text,
  },
  pricing: {
    heroLead: pricingCopy.hero.lead,
    onlineText: pricingCopy.signupWays.online.text,
    contractText: pricingCopy.signupWays.contract.text,
  },
  contact: {
    lead: contactCopy.lead,
  },
} as const

/** The global's data without id, status and timestamps. */
export type PageTextData = Omit<PageText, 'id' | '_status' | 'updatedAt' | 'createdAt'>

/**
 * Every Seitentexte field at its default, as data to save: fresh rows, image lists empty, no
 * terms. The seed adds the design's images on top; tests use it to reset the global.
 */
export function pageTextDefaultsData(): PageTextData {
  const d = PAGE_TEXT_DEFAULTS
  return {
    home: {
      ...d.home,
      heroHeading: { ...d.home.heroHeading },
      newInStudioHeading: { ...d.home.newInStudioHeading },
      teacherBio: d.home.teacherBio.map((row) => ({ ...row })),
      teacherPhilosophy: d.home.teacherPhilosophy.map((row) => ({ ...row })),
      seals: [],
    },
    courses: { ...d.courses },
    coursePages: { ...d.coursePages },
    about: {
      ...d.about,
      storyParagraphs: d.about.storyParagraphs.map((row) => ({ ...row })),
      storyFacts: d.about.storyFacts.map((fact) => ({ ...fact })),
      philosophy: { ...d.about.philosophy },
      certificates: [],
    },
    training: {
      ...d.training,
      heroHeading: { ...d.training.heroHeading },
      accreditations: [],
      certificateImage: null,
    },
    pricing: { ...d.pricing, termsImage: null, terms: null },
    contact: { ...d.contact },
  }
}
