import { describe, expect, it } from 'vitest'

import { aboutCopy } from '@/content/copy/about'
import { contactCopy } from '@/content/copy/contact'
import { courseCopy } from '@/content/copy/course'
import { coursesCopy } from '@/content/copy/courses'
import { homeCopy } from '@/content/copy/home'
import { pricingCopy } from '@/content/copy/pricing'
import { teacherCopy } from '@/content/copy/teacher'
import { teacherTrainingCopy } from '@/content/copy/teacherTraining'
import { PAGE_COPY_OVERLAYS } from '@/content/mappers/pageCopy'
import {
  toAccent,
  toCertificates,
  toFacts,
  toPageTexts,
  toParagraphs,
  toSeals,
} from '@/content/mappers/pageTexts'
import type { PageText } from '@/payload-types'

import { mediaDoc } from '../../fixtures/docs'

/** Seitentexte (Phase 6): cleaning the global, then laying it over the code copy. */

const seal = mediaDoc({
  id: 21,
  alt: 'Siegel',
  url: '/api/media/file/seal.png',
  width: 360,
  height: 360,
  sizes: { small: { url: '/api/media/file/seal-330x330.png', width: 330, height: 330 } },
})

const certificate = mediaDoc({
  id: 22,
  alt: 'Zertifikat Hatha',
  url: '/api/media/file/cert.jpg',
  width: 1024,
  height: 719,
})

function paragraph(text: string) {
  return {
    type: 'paragraph',
    version: 1,
    children: [{ type: 'text', version: 1, text }],
  }
}

function richText(...texts: string[]) {
  return {
    root: {
      type: 'root',
      version: 1,
      direction: null,
      format: '' as const,
      indent: 0,
      children: texts.map(paragraph),
    },
  }
}

/** Every text filled in, every list with one usable row. */
const FULL: Omit<PageText, 'id'> = {
  home: {
    heroHeading: { text: 'Neue Überschrift', accent: 'kursiv.' },
    heroLead: 'Neue Einleitung.',
    coursesIntro: 'Neues Kurs-Intro.',
    newInStudioEyebrow: 'Neu',
    newInStudioHeading: { text: 'Ein neuer Kurs', accent: '' },
    pranaText: 'Prana ist Lebensenergie.',
    teacherBio: [{ text: 'Absatz eins.' }, { text: 'Absatz zwei.' }],
    teacherPhilosophy: [{ text: 'Philosophie eins.' }, { text: ' ' }],
    teacherQuote: 'Ein neues Zitat.',
    seals: [{ image: seal, title: 'RYS 200', issuer: 'Yoga Alliance' }],
  },
  courses: {
    heroLead: 'Kurse-Lead.',
    timesHeading: 'Zeiten',
    timesText: 'Bei EasyWeek.',
    timesImage: certificate,
  },
  coursePages: {
    bookingHint: 'Buchen bei EasyWeek.',
    trialHint: 'Probestunde bei EasyWeek.',
    medicalNote: 'Bei gesundheitlichen Bedenken halten Sie bitte vorab ärztliche Rücksprache.',
  },
  about: {
    heroLead: 'Über-uns-Lead.',
    storyHeading: 'Mein Weg',
    storyParagraphs: [{ text: 'Eins.' }, { text: 'Zwei.' }],
    storyClosing: 'Prana Yoga – wo Energien zusammenfließen.',
    storyTraining: 'Ausbildung neu.',
    storyFacts: [{ value: '20+', label: 'Jahre' }],
    philosophy: { text: 'Wo die Lebensenergie frei fließt,', accent: 'befreit sich die Seele.' },
    certificates: [{ image: certificate, caption: 'Hatha 200', alt: 'Urkunde Hatha 200' }],
    // The second row's image is not populated (a bare id): it is left out.
    travelImages: [{ image: certificate }, { image: 999 }],
  },
  training: {
    heroHeading: { text: '200-Stunden-Yogalehrerausbildung', accent: 'bei Prana Yoga' },
    heroLead: 'Ausbildungs-Lead.',
    professionalHeading: 'Professionelle Ausbildung',
    professionalTagline: 'Liebe, was du tust.',
    accreditations: [{ image: certificate, caption: 'RYS 200' }],
    bilingualText: 'Zweisprachig.',
    datesText: 'Termine.',
    certificateImage: certificate,
  },
  pricing: {
    heroLead: 'Investieren Sie heute in Ihre Gesundheit.',
    onlineText: 'Bei EasyWeek buchen.',
    contractText: 'Vertrag drucken.',
    termsImage: certificate,
    terms: richText('Die 10er-Karte gilt 14 Wochen.'),
  },
  contact: { lead: 'Am schnellsten über WhatsApp.' },
}

describe('cleaning the Seitentexte', () => {
  it('reads an unpublished global as "nothing set"', () => {
    const view = toPageTexts(null)
    expect(view.home).toMatchObject({
      heroHeading: null,
      heroLead: null,
      teacherBio: [],
      teacherPhilosophy: [],
      seals: [],
    })
    expect(view.about).toMatchObject({
      storyParagraphs: [],
      storyFacts: [],
      certificates: [],
      travelImages: [],
    })
    expect(view.courses).toMatchObject({ timesImage: null })
    expect(view.training).toMatchObject({ accreditations: [], certificateImage: null })
    expect(view.pricing).toMatchObject({ termsImage: null, terms: null })
    expect(toPageTexts({})).toEqual(view)
  })

  it('treats a heading as a whole: no text, no heading; no accent, no italic part', () => {
    expect(toAccent({ text: ' Titel ', accent: ' kursiv ' })).toEqual({
      text: 'Titel',
      accent: 'kursiv',
    })
    expect(toAccent({ text: 'Titel', accent: null })).toEqual({ text: 'Titel', accent: '' })
    expect(toAccent({ text: '  ', accent: 'kursiv' })).toBeNull()
    expect(toAccent({ text: '[Überschrift]', accent: 'kursiv' })).toBeNull()
    expect(toAccent(undefined)).toBeNull()
  })

  it('drops blank and unfinished paragraphs and incomplete facts', () => {
    expect(toParagraphs([{ text: 'Eins.' }, { text: '  ' }, { text: '[offen]' }])).toEqual([
      'Eins.',
    ])
    expect(toParagraphs(null)).toEqual([])
    expect(
      toFacts([
        { value: '20', label: 'Jahre' },
        { value: '9', label: '' },
      ]),
    ).toEqual([{ value: '20', label: 'Jahre' }])
  })

  it('keeps a seal without image by its title, never one without a title', () => {
    expect(
      toSeals([
        { image: seal, title: 'E-RYT 500', issuer: 'Yoga Alliance' },
        { image: 21, title: 'RYS 200', issuer: ' ' },
        { image: seal, title: ' ' },
      ]),
    ).toEqual([
      {
        image: expect.objectContaining({
          src: expect.stringMatching(/^\/api\/media\/file\/seal-330x330\.png\?v=\d+$/),
        }),
        title: 'E-RYT 500',
        issuer: 'Yoga Alliance',
      },
      // An unpopulated relation (plain id) has no usable image.
      { image: null, title: 'RYS 200', issuer: null },
    ])
  })

  it('needs image and caption for a certificate; its own alt text wins', () => {
    const result = toCertificates([
      { image: certificate, caption: 'Hatha 200', alt: 'Urkunde Hatha' },
      { image: certificate, caption: 'Yin 50', alt: '' },
      { image: certificate, caption: '' },
      { image: null, caption: 'Ohne Bild' },
    ])
    expect(result.map((item) => [item.caption, item.image.alt])).toEqual([
      ['Hatha 200', 'Urkunde Hatha'],
      ['Yin 50', 'Zertifikat Hatha'],
    ])
  })

  it('hides unfinished paragraphs of the terms and drops terms with no words', () => {
    const view = toPageTexts({
      pricing: { terms: richText('Gilt 14 Wochen.', '[Kündigung]') as never },
    })
    expect(view.pricing.terms?.root.children).toHaveLength(1)
    expect(
      toPageTexts({ pricing: { terms: richText('[offen]') as never } }).pricing.terms,
    ).toBeNull()
  })
})

describe('merging over the code copy', () => {
  const empty = toPageTexts(null)

  it('keeps every code text when nothing is set', () => {
    expect(PAGE_COPY_OVERLAYS.home(empty)).toEqual(homeCopy)
    expect(PAGE_COPY_OVERLAYS.courses(empty)).toEqual({
      ...coursesCopy,
      times: { ...coursesCopy.times, image: null },
    })
    expect(PAGE_COPY_OVERLAYS.course(empty)).toEqual(courseCopy)
    expect(PAGE_COPY_OVERLAYS.contact(empty)).toEqual(contactCopy)
    expect(PAGE_COPY_OVERLAYS.teacher(empty)).toEqual({ ...teacherCopy, seals: [] })
    expect(PAGE_COPY_OVERLAYS.pricing(empty)).toEqual({
      ...pricingCopy,
      termsImage: null,
      terms: null,
    })

    const about = PAGE_COPY_OVERLAYS.about(empty)
    expect(about.story).toEqual(aboutCopy.story)
    expect(about.philosophy).toEqual(aboutCopy.philosophy)
    expect(about.prana).toEqual(aboutCopy.prana)
    expect(about.certificates).toEqual({ ...aboutCopy.certificates, items: [] })
    // No code photos any more: without Seitentexte photos the gallery is empty (and hidden).
    expect(about.gallery).toEqual({ heading: aboutCopy.gallery.heading, images: [] })

    const training = PAGE_COPY_OVERLAYS.teacherTraining(empty).page
    const code = teacherTrainingCopy.page
    expect(training.hero).toEqual(code.hero)
    expect(training.bilingual).toEqual(code.bilingual)
    expect(training.dates).toEqual(code.dates)
    expect(training.professional).toEqual({ ...code.professional, accreditations: [] })
    expect(training.certificateImage).toBeNull()
  })

  it('replaces only the fields that are set', () => {
    const partial = toPageTexts({
      home: { heroLead: 'Nur die Einleitung.' },
      about: { storyParagraphs: [{ text: 'Ein neuer Absatz.' }] },
      pricing: { contractText: 'Nur der Vertrag.' },
    })
    const home = PAGE_COPY_OVERLAYS.home(partial)
    expect(home.hero.lead).toBe('Nur die Einleitung.')
    expect(home.hero.heading).toEqual(homeCopy.hero.heading)
    expect(home.courses.intro).toBe(homeCopy.courses.intro)

    const about = PAGE_COPY_OVERLAYS.about(partial)
    expect(about.story.paragraphs).toEqual(['Ein neuer Absatz.'])
    expect(about.story.heading).toBe(aboutCopy.story.heading)
    expect(about.story.facts).toEqual(aboutCopy.story.facts)

    const ways = PAGE_COPY_OVERLAYS.pricing(partial).signupWays
    expect(ways.contract.text).toBe('Nur der Vertrag.')
    expect(ways.online.text).toBe(pricingCopy.signupWays.online.text)
    // Fixed labels never come from the admin.
    expect(ways.contract.button).toBe(pricingCopy.signupWays.contract.button)
  })

  it('takes every field from the admin when all are set', () => {
    const full = toPageTexts(FULL)

    const home = PAGE_COPY_OVERLAYS.home(full)
    expect(home.hero.heading).toEqual({ text: 'Neue Überschrift', accent: 'kursiv.' })
    expect(home.hero.lead).toBe('Neue Einleitung.')
    expect(home.courses.intro).toBe('Neues Kurs-Intro.')
    expect(home.newInStudio.eyebrow).toBe('Neu')
    expect(home.newInStudio.heading).toEqual({ text: 'Ein neuer Kurs', accent: '' })
    expect(home.prana.text).toBe('Prana ist Lebensenergie.')

    const teacher = PAGE_COPY_OVERLAYS.teacher(full)
    expect(teacher).toMatchObject({
      bio: ['Absatz eins.', 'Absatz zwei.'],
      // The empty row is dropped.
      philosophy: ['Philosophie eins.'],
      quote: 'Ein neues Zitat.',
    })
    expect(teacher.seals.map((item) => item.title)).toEqual(['RYS 200'])

    const courses = PAGE_COPY_OVERLAYS.courses(full)
    expect(courses).toMatchObject({
      hero: { lead: 'Kurse-Lead.' },
      times: { heading: 'Zeiten', text: 'Bei EasyWeek.' },
    })
    expect(courses.times.image).toMatchObject({
      alt: 'Zertifikat Hatha',
      width: expect.any(Number),
    })
    expect(PAGE_COPY_OVERLAYS.course(full)).toMatchObject({
      hero: { hint: 'Buchen bei EasyWeek.' },
      trial: { hint: 'Probestunde bei EasyWeek.' },
      audience: { medicalNote: FULL.coursePages?.medicalNote },
    })

    const about = PAGE_COPY_OVERLAYS.about(full)
    expect(about.hero.lead).toBe('Über-uns-Lead.')
    expect(about.gallery.heading).toBe('Yoga unterwegs')
    expect(about.gallery.images.map((image) => image.alt)).toEqual(['Zertifikat Hatha'])
    expect(about.story).toMatchObject({
      heading: 'Mein Weg',
      paragraphs: ['Eins.', 'Zwei.'],
      closing: 'Prana Yoga – wo Energien zusammenfließen.',
      training: 'Ausbildung neu.',
      facts: [{ value: '20+', label: 'Jahre' }],
    })
    expect(about.philosophy).toMatchObject({
      quote: 'Wo die Lebensenergie frei fließt,',
      accent: 'befreit sich die Seele.',
      author: aboutCopy.philosophy.author,
    })
    // One field feeds both Prana bands.
    expect(about.prana.text).toBe('Prana ist Lebensenergie.')
    expect(about.certificates.items.map((item) => item.caption)).toEqual(['Hatha 200'])

    const training = PAGE_COPY_OVERLAYS.teacherTraining(full).page
    expect(training.hero.heading).toEqual({
      text: '200-Stunden-Yogalehrerausbildung',
      accent: 'bei Prana Yoga',
    })
    expect(training.hero.lead).toBe('Ausbildungs-Lead.')
    expect(training.professional).toMatchObject({
      heading: 'Professionelle Ausbildung',
      tagline: 'Liebe, was du tust.',
      galleryHeading: teacherTrainingCopy.page.professional.galleryHeading,
    })
    expect(training.professional.accreditations).toHaveLength(1)
    expect(training.bilingual.text).toBe('Zweisprachig.')
    expect(training.dates.text).toBe('Termine.')
    expect(training.certificateImage?.alt).toBe('Zertifikat Hatha')
    // Fixed labels survive the merge.
    expect(training.dates.curriculumCaption).toBe('Ausbildungsplan')

    const pricing = PAGE_COPY_OVERLAYS.pricing(full)
    expect(pricing.hero.lead).toBe('Investieren Sie heute in Ihre Gesundheit.')
    expect(pricing.signupWays.online.text).toBe('Bei EasyWeek buchen.')
    expect(pricing.terms?.root.children).toHaveLength(1)
    expect(pricing.termsImage).toMatchObject({ alt: 'Zertifikat Hatha', width: expect.any(Number) })

    expect(PAGE_COPY_OVERLAYS.contact(full).lead).toBe('Am schnellsten über WhatsApp.')
  })
})
