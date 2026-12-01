/**
 * Fixed labels of the course page template (Kurs-*.dc.html). Everything course-specific (title,
 * lead, audience, steps, benefits, schedule, FAQ) is admin data on the course itself.
 */
export const courseCopy = {
  hero: {
    /** "Für: Jugendliche ab 14" */
    audienceTerm: 'Für',
    hint: 'Aktuelle Termine und verfügbare Plätze finden Sie in unserem Online-Buchungssystem EasyWeek. Gerne können Sie uns auch per WhatsApp kontaktieren.',
    allPrices: 'Alle Preise',
  },
  audience: {
    eyebrow: 'Für wen',
    /** Used when the admin heading is empty. */
    heading: 'Für wen ist der Kurs?',
    medicalNote: 'Bei gesundheitlichen Bedenken halten Sie bitte vorab ärztliche Rücksprache.',
  },
  steps: { eyebrow: 'In der Stunde' },
  benefits: { eyebrow: 'Wirkung' },
  /** Used when the admin heading is empty. */
  moreInfo: { eyebrow: 'Weitere Infos', heading: 'Weitere Infos' },
  trial: {
    eyebrow: 'Kurszeiten & Probestunde',
    priceJoiner: 'für',
    text: 'Eine Stunde in einem Kurs Ihrer Wahl.',
    hint: 'Aktuelle Termine und verfügbare Plätze finden Sie in unserem Online-Buchungssystem EasyWeek. Gerne können Sie uns auch per WhatsApp kontaktieren.',
  },
  schedule: { heading: 'Kurszeiten' },
  bringAlong: { eyebrow: 'Mitbringen', heading: 'Was Sie mitbringen' },
  faq: { eyebrow: 'Fragen', heading: 'Häufige Fragen' },
  related: {
    heading: 'Weitere Kurse',
    allCourses: 'Alle Kurse',
    cardLink: 'Mehr erfahren',
  },
} as const
