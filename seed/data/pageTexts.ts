import type { PageText } from '../../src/payload-types'

/**
 * Seitentexte images and rich text: the design's seals (Startseite.dc.html) and certificates
 * (Ueber-uns.dc.html) plus the client's round-1 additions (RYS 200 seal, four certificates, the
 * accreditation gallery, the sample certificate and the Teilnahmebedingungen), the weekly
 * schedule on Kurse and her "Yoga unterwegs" photos on Über uns (both 2026-12-09). The plain
 * texts are the global's defaults
 * (src/globals/pageTexts/defaults.ts), which are the code copy. Files are in seed/images and
 * listed in the manifest.
 */

export interface SeedSeal {
  file: string
  title: string
  issuer: string
}

export interface SeedCertificate {
  file: string
  caption: string
}

export const SEED_SEALS: readonly SeedSeal[] = [
  { file: 'seal-e-ryt-200.png', title: 'E-RYT 200', issuer: 'Yoga Alliance' },
  { file: 'seal-e-ryt-500.png', title: 'E-RYT 500', issuer: 'Yoga Alliance' },
  { file: 'seal-yacep.png', title: 'YACEP', issuer: 'Yoga Alliance' },
  { file: 'seal-rys-200.png', title: 'RYS 200', issuer: 'Yoga Alliance' },
]

const YOGA_ALLIANCE_PROFILE: SeedCertificate = {
  file: 'certificate-yoga-alliance-profile.jpg',
  caption: 'Yoga Alliance: E-RYT 500, YACEP und E-RYT 200',
}

const YOGA_ALLIANCE_SCHOOL: SeedCertificate = {
  file: 'certificate-yoga-alliance-rys-200.jpg',
  caption: 'Registered Yoga School (RYS 200) – Yoga Alliance',
}

const UKRAINIAN_REGISTRATION: SeedCertificate = {
  file: 'certificate-ukrainian-yoga-alliance-registration.jpg',
  caption: 'Registrierung als Yogalehrer-Schule – Ukrainian Yoga Alliance',
}

export const SEED_CERTIFICATES: readonly SeedCertificate[] = [
  {
    file: 'certificate-hatha-200.jpg',
    caption: 'Hatha Yoga Teacher Training, 200 Stunden – Arhanta Yoga Ashram, Niederlande',
  },
  {
    file: 'certificate-yin-50.jpg',
    caption: 'Yin Yoga Teacher Training, 50 Stunden – Arhanta Yoga',
  },
  {
    file: 'certificate-prenatal-85.jpg',
    caption: 'Prenatal Yoga Teacher Training, 85 Stunden – Arhanta Yoga',
  },
  {
    file: 'certificate-ukrainian-yoga-alliance.jpg',
    caption: 'Certificate of Appreciation – Ukrainian Yoga Alliance',
  },
  {
    file: 'certificate-introduction-yoga.jpg',
    caption: 'Introduction to Yoga Theory and Practice',
  },
  {
    file: 'certificate-introduction-yoga-ru.jpg',
    caption: 'Einführung in Theorie und Praxis des Yoga (russischsprachiges Zertifikat)',
  },
  YOGA_ALLIANCE_PROFILE,
  YOGA_ALLIANCE_SCHOOL,
  UKRAINIAN_REGISTRATION,
  {
    file: 'certificate-namaste-yoga-india-300.jpg',
    caption: 'Hatha, Ashtanga und Vinyasa Yoga Teacher Training, 300 Stunden – Namaste Yoga India',
  },
]

/** "Unsere Akkreditierungen" on the Yogaausbildung page, in her order. */
export const SEED_ACCREDITATIONS: readonly SeedCertificate[] = [
  YOGA_ALLIANCE_PROFILE,
  { file: 'seal-rys-200.png', caption: 'Registered Yoga School (RYS 200) – Siegel' },
  YOGA_ALLIANCE_SCHOOL,
  UKRAINIAN_REGISTRATION,
  {
    file: 'qr-ukrainian-yoga-alliance.png',
    caption: 'QR-Code zur Ukrainian Yoga Alliance (yogaalliance.com.ua)',
  },
]

/** The Musterzertifikat in the "Zertifizierung" box. */
export const SEED_SAMPLE_CERTIFICATE = 'certificate-sample-teacher-training.jpg'

/** Her Teilnahmebedingungen flyer at the bottom of Preise; `seedPricingTerms()` is its text. */
export const SEED_PRICING_TERMS_IMAGE = 'pricing-terms.jpg'

/** Her weekly schedule ("Kursübersicht") in the "Kurszeiten und freie Plätze" note on Kurse. */
export const SEED_COURSE_SCHEDULE_IMAGE = 'courses-schedule.jpg'

/** "Yoga unterwegs" on Über uns, left to right: her photos of 2026-12-09, outdoor and studio in turn. */
export const SEED_TRAVEL_IMAGES: readonly string[] = [
  'about-grass-arm-behind-head.jpg',
  'about-studio-balance-window.jpg',
  'about-grass-over-shoulder.jpg',
  'about-studio-raised-leg.jpg',
]

type RichText = NonNullable<NonNullable<PageText['pricing']>['terms']>
type RichTextNode = RichText['root']['children'][number]

const BOLD = 1

function textNode(value: string, format = 0) {
  return { type: 'text', text: value, format, detail: 0, mode: 'normal', style: '', version: 1 }
}

function heading(value: string): RichTextNode {
  return {
    type: 'heading',
    tag: 'h3',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: [textNode(value)],
  }
}

/** A paragraph from parts; `**…**` marks bold words, as in her flyer. */
function paragraph(value: string): RichTextNode {
  const children = value
    .split(/(\*\*[^*]+\*\*)/)
    .filter((part) => part.length > 0)
    .map((part) => (part.startsWith('**') ? textNode(part.slice(2, -2), BOLD) : textNode(part)))
  return {
    type: 'paragraph',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    textFormat: 0,
    textStyle: '',
    children,
  }
}

/** Her Teilnahmebedingungen (flyer "Prana Yoga – Teilnahmebedingungen"), item by item. */
const TERMS: readonly (readonly [string, string])[] = [
  [
    '1. Pünktlichkeit',
    'Bitte **10 Minuten** vor Kursbeginn im Studio sein. Verspäteter Eintritt ist bis max. 10 Minuten nach Beginn leise möglich.',
  ],
  [
    '2. Gesundheit',
    'Gesundheitliche Beschwerden oder körperliche Einschränkungen bitte vor der Stunde mitteilen.',
  ],
  ['3. 10er-Karte', 'Die 10er-Karte ist 12 Wochen gültig.'],
  ['4. Absagen', 'Absagen sind bis 5 Stunden vor Kursbeginn kostenfrei.'],
  ['5. Probestunden', 'Probestunden sind kostenpflichtig.'],
  ['6. Änderungen', 'Änderungen von Kurszeiten und Kursleitung bleiben vorbehalten.'],
  ['7. Yogamatten', 'Yogamatten können im Studio kostenlos genutzt werden.'],
  ['8. Handys', 'Handys bitte lautlos stellen.'],
  [
    '9. Haftung',
    'Für persönliche Gegenstände wird im gesetzlich zulässigen Umfang keine Haftung übernommen.',
  ],
]

const TERMS_NOTE =
  'Während der Yogastunden können Räucherstäbchen und Kerzen verwendet werden. Bitte informiere uns vorab über **Allergien** oder **Unverträglichkeiten** gegenüber Düften.'

const TERMS_CLOSING = 'Danke für dein Vertrauen und deine Achtsamkeit.'

/** The Teilnahmebedingungen as Lexical rich text (Seitentexte → Preise). A fresh copy each call. */
export function seedPricingTerms(): RichText {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: [
        ...TERMS.flatMap(([title, text]) => [heading(title), paragraph(text)]),
        paragraph(TERMS_NOTE),
        paragraph(TERMS_CLOSING),
      ],
    },
  }
}

/** Every image the Seitentexte seed uses, for the manifest check. */
export function pageTextImages(): string[] {
  return [
    ...SEED_SEALS.map((seal) => seal.file),
    ...SEED_CERTIFICATES.map((cert) => cert.file),
    ...SEED_ACCREDITATIONS.map((cert) => cert.file),
    SEED_SAMPLE_CERTIFICATE,
    SEED_PRICING_TERMS_IMAGE,
    SEED_COURSE_SCHEDULE_IMAGE,
    ...SEED_TRAVEL_IMAGES,
  ]
}
