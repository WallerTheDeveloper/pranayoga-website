import {
  pageTextImages,
  SEED_ACCREDITATIONS,
  SEED_CERTIFICATES,
  SEED_TRAVEL_IMAGES,
  seedPricingTerms,
} from '../../../seed/data/pageTexts'
import type { MediaRefs } from '../../../seed/steps/context'
import { pageTextsData } from '../../../seed/steps/pageTexts'
import { coursesCopy } from '@/content/copy/courses'
import { teacherCopy } from '@/content/copy/teacher'

interface Node {
  type: string
  tag?: string
  text?: string
  format?: number
  children?: Node[]
}

describe('seed Teilnahmebedingungen', () => {
  it('has a heading and a paragraph per item, then the note and the closing line', () => {
    const children = seedPricingTerms().root.children as Node[]
    expect(children).toHaveLength(9 * 2 + 2)
    expect(children[0]).toMatchObject({ type: 'heading', tag: 'h3' })
    expect(children[0]?.children?.[0]?.text).toBe('1. Pünktlichkeit')
    expect(children.at(-1)?.children?.[0]?.text).toBe(
      'Danke für dein Vertrauen und deine Achtsamkeit.',
    )
  })

  it('sets the words she bolded in bold, the rest plain', () => {
    const first = (seedPricingTerms().root.children as Node[])[1]!
    expect(first.children?.map((node) => [node.text, node.format])).toEqual([
      ['Bitte ', 0],
      ['10 Minuten', 1],
      [
        ' vor Kursbeginn im Studio sein. Verspäteter Eintritt ist bis max. 10 Minuten nach Beginn leise möglich.',
        0,
      ],
    ])
  })

  it('returns a fresh tree each call', () => {
    expect(seedPricingTerms()).not.toBe(seedPricingTerms())
    expect(seedPricingTerms().root.children[0]).not.toBe(seedPricingTerms().root.children[0])
  })
})

describe('seed Seitentexte images', () => {
  it('lists every certificate and accreditation file for the manifest check', () => {
    const files = pageTextImages()
    for (const item of [...SEED_CERTIFICATES, ...SEED_ACCREDITATIONS]) {
      expect(files).toContain(item.file)
    }
    expect(files).toContain('certificate-sample-teacher-training.jpg')
    expect(files).toContain('pricing-terms.jpg')
    expect(files).toContain('courses-schedule.jpg')
    for (const file of SEED_TRAVEL_IMAGES) expect(files).toContain(file)
  })

  it('has her four new Yoga unterwegs photos, in her order (2026-12-09)', () => {
    expect(SEED_TRAVEL_IMAGES).toEqual([
      'about-grass-arm-behind-head.jpg',
      'about-studio-balance-window.jpg',
      'about-grass-over-shoulder.jpg',
      'about-studio-raised-leg.jpg',
    ])
  })
})

describe('seed Seitentexte data', () => {
  /** Every image counts as uploaded, with id 1. */
  const anyMedia: MediaRefs = { mediaIds: new Map(pageTextImages().map((file) => [file, 1])) }

  it('sets her flyer as the terms image; the text gives the 10er-Karte 12 weeks', () => {
    const data = pageTextsData(anyMedia)
    expect(data.pricing?.termsImage).toBe(1)
    const texts = JSON.stringify(data.pricing?.terms)
    expect(texts).toContain('Die 10er-Karte ist 12 Wochen gültig.')
    expect(texts).not.toContain('14 Wochen')
  })

  it('sets her weekly schedule in the Kurszeiten note and keeps its texts (2026-12-09)', () => {
    const data = pageTextsData(anyMedia)
    expect(data.courses?.timesImage).toBe(1)
    expect(data.courses?.timesHeading).toBe(coursesCopy.times.heading)
    expect(data.courses?.timesText).toBe(coursesCopy.times.text)
  })

  it('sets the four Yoga unterwegs photos in order (2026-12-09)', () => {
    const ids: MediaRefs = {
      mediaIds: new Map(pageTextImages().map((file, index) => [file, index + 1])),
    }
    const data = pageTextsData(ids)
    expect(data.about?.travelImages?.map((row) => row.image)).toEqual(
      SEED_TRAVEL_IMAGES.map((file) => ids.mediaIds.get(file)),
    )
    // The certificates on the same tab stay.
    expect(data.about?.certificates).toHaveLength(SEED_CERTIFICATES.length)
  })

  it('fills Über mich and Meine Philosophie from the code copy', () => {
    const data = pageTextsData(anyMedia)
    expect(data.home?.teacherBio?.map((row) => row.text)).toEqual(teacherCopy.bio)
    expect(data.home?.teacherPhilosophy?.map((row) => row.text)).toEqual(teacherCopy.philosophy)
  })
})
