import type { ImageTier } from '@/lib/validation/imageTier'
import type { PageText } from '@/payload-types'

import type { AccentHeading } from '../copy/home'
import type {
  CertificateView,
  ImageData,
  PageTextsView,
  RichTextData,
  SealView,
  TeacherTrainingFact,
} from '../types'
import { publishableContent } from './legal'
import { toImage } from './media'
import { asArray, cleanText, isPresent } from './values'

/**
 * Cleans the Seitentexte global for getPageCopy(). Texts are trimmed; empty texts and texts with an
 * open `[…]` placeholder become null, so the code copy shows instead.
 */

interface AccentGroup {
  text?: string | null
  accent?: string | null
}

/** The heading counts as a whole: once its text is set, an empty accent means "no italic part". */
export function toAccent(group: AccentGroup | null | undefined): AccentHeading | null {
  const text = cleanText(group?.text)
  if (!text) return null
  return { text, accent: cleanText(group?.accent) ?? '' }
}

export function toParagraphs(
  rows: readonly { text?: string | null }[] | null | undefined,
): string[] {
  return asArray(rows)
    .map((row) => cleanText(row?.text))
    .filter(isPresent)
}

type FactRow = { value?: string | null; label?: string | null }

export function toFacts(rows: readonly FactRow[] | null | undefined): TeacherTrainingFact[] {
  return asArray(rows).flatMap((row) => {
    const value = cleanText(row?.value)
    const label = cleanText(row?.label)
    return value && label ? [{ value, label }] : []
  })
}

type SealRow = { image?: unknown; title?: string | null; issuer?: string | null }

/** A seal without a title is left out; one without a usable image keeps its title. */
export function toSeals(rows: readonly SealRow[] | null | undefined): SealView[] {
  return asArray(rows).flatMap((row) => {
    const title = cleanText(row?.title)
    if (!title) return []
    return [{ image: toImage(row.image, 'small'), title, issuer: cleanText(row.issuer) }]
  })
}

type CertificateRow = { image?: unknown; caption?: string | null; alt?: string | null }

/** Certificates need both image and caption; the row's alt text replaces the image's own. */
export function toCertificates(
  rows: readonly CertificateRow[] | null | undefined,
): CertificateView[] {
  return asArray(rows).flatMap((row) => {
    const image = toImage(row?.image, 'feature')
    const caption = cleanText(row?.caption)
    if (!image || !caption) return []
    const alt = cleanText(row.alt)
    return [{ image: alt ? { ...image, alt } : image, caption }]
  })
}

type ImageRow = { image?: unknown }

/** An image list in order; a row whose image is missing or unusable is left out. */
export function toImages(
  rows: readonly ImageRow[] | null | undefined,
  tier: ImageTier,
): ImageData[] {
  return asArray(rows).flatMap((row) => {
    const image = toImage(row?.image, tier)
    return image ? [image] : []
  })
}

/** An unpublished global reads as `{}` for visitors. */
type PageTextDoc = Partial<Omit<PageText, 'id'>>

export function toPageTexts(doc: PageTextDoc | null | undefined): PageTextsView {
  const home = doc?.home
  const courses = doc?.courses
  const coursePages = doc?.coursePages
  const about = doc?.about
  const training = doc?.training
  const pricing = doc?.pricing
  return {
    home: {
      heroHeading: toAccent(home?.heroHeading),
      heroLead: cleanText(home?.heroLead),
      coursesIntro: cleanText(home?.coursesIntro),
      newInStudioEyebrow: cleanText(home?.newInStudioEyebrow),
      newInStudioHeading: toAccent(home?.newInStudioHeading),
      pranaText: cleanText(home?.pranaText),
      teacherBio: toParagraphs(home?.teacherBio),
      teacherPhilosophy: toParagraphs(home?.teacherPhilosophy),
      teacherQuote: cleanText(home?.teacherQuote),
      seals: toSeals(home?.seals),
    },
    courses: {
      heroLead: cleanText(courses?.heroLead),
      timesHeading: cleanText(courses?.timesHeading),
      timesText: cleanText(courses?.timesText),
      timesImage: toImage(courses?.timesImage, 'feature'),
    },
    coursePages: {
      bookingHint: cleanText(coursePages?.bookingHint),
      trialHint: cleanText(coursePages?.trialHint),
      medicalNote: cleanText(coursePages?.medicalNote),
    },
    about: {
      heroLead: cleanText(about?.heroLead),
      storyHeading: cleanText(about?.storyHeading),
      storyParagraphs: toParagraphs(about?.storyParagraphs),
      storyClosing: cleanText(about?.storyClosing),
      storyTraining: cleanText(about?.storyTraining),
      storyFacts: toFacts(about?.storyFacts),
      philosophy: toAccent(about?.philosophy),
      certificates: toCertificates(about?.certificates),
      travelImages: toImages(about?.travelImages, 'card'),
    },
    training: {
      heroHeading: toAccent(training?.heroHeading),
      heroLead: cleanText(training?.heroLead),
      professionalHeading: cleanText(training?.professionalHeading),
      professionalTagline: cleanText(training?.professionalTagline),
      accreditations: toCertificates(training?.accreditations),
      bilingualText: cleanText(training?.bilingualText),
      datesText: cleanText(training?.datesText),
      certificateImage: toImage(training?.certificateImage, 'feature'),
    },
    pricing: {
      heroLead: cleanText(pricing?.heroLead),
      onlineText: cleanText(pricing?.onlineText),
      contractText: cleanText(pricing?.contractText),
      termsImage: toImage(pricing?.termsImage, 'feature'),
      terms: publishableContent(pricing?.terms as RichTextData | null | undefined),
    },
    contact: {
      lead: cleanText(doc?.contact?.lead),
    },
  }
}
