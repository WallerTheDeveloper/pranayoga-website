import { aboutCopy } from '../copy/about'
import { contactCopy } from '../copy/contact'
import { courseCopy } from '../copy/course'
import { coursesCopy } from '../copy/courses'
import { homeCopy, type AccentHeading } from '../copy/home'
import { pricingCopy } from '../copy/pricing'
import { teacherCopy } from '../copy/teacher'
import { teacherTrainingCopy } from '../copy/teacherTraining'
import type { PageTextsView, TeacherTrainingFact } from '../types'

/**
 * Lays the published Seitentexte over the code copy, field by field (docs/PLAN.md "Phase 6"): a
 * filled field replaces its code text, an empty one keeps it. Image lists have no code default and
 * pass through as they are, so an empty list hides its section. Pure functions of the global.
 */

function text(value: string | null, fallback: string): string {
  return value ?? fallback
}

function list<T>(values: readonly T[], fallback: readonly T[]): readonly T[] {
  return values.length > 0 ? values : fallback
}

function heading(value: AccentHeading | null, fallback: AccentHeading): AccentHeading {
  return value ?? fallback
}

const trainingPage = teacherTrainingCopy.page

export const PAGE_COPY_OVERLAYS = {
  home: ({ home }: PageTextsView) => ({
    ...homeCopy,
    hero: {
      ...homeCopy.hero,
      heading: heading(home.heroHeading, homeCopy.hero.heading),
      lead: text(home.heroLead, homeCopy.hero.lead),
    },
    courses: { ...homeCopy.courses, intro: text(home.coursesIntro, homeCopy.courses.intro) },
    newInStudio: {
      ...homeCopy.newInStudio,
      eyebrow: text(home.newInStudioEyebrow, homeCopy.newInStudio.eyebrow),
      heading: heading(home.newInStudioHeading, homeCopy.newInStudio.heading),
    },
    prana: { ...homeCopy.prana, text: text(home.pranaText, homeCopy.prana.text) },
  }),

  teacher: ({ home }: PageTextsView) => ({
    ...teacherCopy,
    bio: list<string>(home.teacherBio, teacherCopy.bio),
    philosophy: list<string>(home.teacherPhilosophy, teacherCopy.philosophy),
    quote: text(home.teacherQuote, teacherCopy.quote),
    seals: home.seals,
  }),

  courses: ({ courses }: PageTextsView) => ({
    ...coursesCopy,
    hero: { ...coursesCopy.hero, lead: text(courses.heroLead, coursesCopy.hero.lead) },
    times: {
      heading: text(courses.timesHeading, coursesCopy.times.heading),
      text: text(courses.timesText, coursesCopy.times.text),
      image: courses.timesImage,
    },
  }),

  course: ({ coursePages }: PageTextsView) => ({
    ...courseCopy,
    hero: { ...courseCopy.hero, hint: text(coursePages.bookingHint, courseCopy.hero.hint) },
    audience: {
      ...courseCopy.audience,
      medicalNote: text(coursePages.medicalNote, courseCopy.audience.medicalNote),
    },
    trial: { ...courseCopy.trial, hint: text(coursePages.trialHint, courseCopy.trial.hint) },
  }),

  about: ({ home, about }: PageTextsView) => {
    const quote = about.philosophy ?? {
      text: aboutCopy.philosophy.quote,
      accent: aboutCopy.philosophy.accent,
    }
    return {
      ...aboutCopy,
      hero: { ...aboutCopy.hero, lead: text(about.heroLead, aboutCopy.hero.lead) },
      story: {
        ...aboutCopy.story,
        heading: text(about.storyHeading, aboutCopy.story.heading),
        paragraphs: list<string>(about.storyParagraphs, aboutCopy.story.paragraphs),
        closing: text(about.storyClosing, aboutCopy.story.closing),
        training: text(about.storyTraining, aboutCopy.story.training),
        facts: list<TeacherTrainingFact>(about.storyFacts, aboutCopy.story.facts),
      },
      philosophy: { ...aboutCopy.philosophy, quote: quote.text, accent: quote.accent },
      // One field for both Prana bands.
      prana: { ...aboutCopy.prana, text: text(home.pranaText, aboutCopy.prana.text) },
      certificates: { ...aboutCopy.certificates, items: about.certificates },
      gallery: { ...aboutCopy.gallery, images: about.travelImages },
    }
  },

  teacherTraining: ({ training }: PageTextsView) => ({
    ...teacherTrainingCopy,
    page: {
      ...trainingPage,
      hero: {
        ...trainingPage.hero,
        heading: heading(training.heroHeading, trainingPage.hero.heading),
        lead: text(training.heroLead, trainingPage.hero.lead),
      },
      professional: {
        ...trainingPage.professional,
        heading: text(training.professionalHeading, trainingPage.professional.heading),
        tagline: text(training.professionalTagline, trainingPage.professional.tagline),
        accreditations: training.accreditations,
      },
      bilingual: {
        ...trainingPage.bilingual,
        text: text(training.bilingualText, trainingPage.bilingual.text),
      },
      dates: { ...trainingPage.dates, text: text(training.datesText, trainingPage.dates.text) },
      certificateImage: training.certificateImage,
    },
  }),

  pricing: ({ pricing }: PageTextsView) => {
    const ways = pricingCopy.signupWays
    return {
      ...pricingCopy,
      hero: { ...pricingCopy.hero, lead: text(pricing.heroLead, pricingCopy.hero.lead) },
      signupWays: {
        ...ways,
        online: { ...ways.online, text: text(pricing.onlineText, ways.online.text) },
        contract: { ...ways.contract, text: text(pricing.contractText, ways.contract.text) },
      },
      termsImage: pricing.termsImage,
      terms: pricing.terms,
    }
  },

  contact: ({ contact }: PageTextsView) => ({
    ...contactCopy,
    lead: text(contact.lead, contactCopy.lead),
  }),
} as const

export type PageCopyOverlays = typeof PAGE_COPY_OVERLAYS
