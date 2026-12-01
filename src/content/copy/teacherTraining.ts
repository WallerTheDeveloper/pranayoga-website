import type { AccentHeading } from './home'
import type { CopyMediaKey } from './mediaRefs'

const COUNT_WORDS = ['null', 'einem', 'zwei', 'drei', 'vier', 'fünf', 'sechs'] as const

/**
 * Fixed words of the teacher-training teaser (Komponenten.dc.html §07) and page
 * (Yogaausbildungen.dc.html). Dates, prices, deadlines, topics and requirements come from the
 * `teacher-training` global; each sentence below leaves its admin value out when it is missing.
 */
export const teacherTrainingCopy = {
  teaser: {
    label: 'Yogaausbildung',
    /** "Yogaausbildung · Start März 2027" */
    startPrefix: 'Start',
    button: 'Zur Yogaausbildung',
    /** Under the price when the admin left the price note empty. */
    priceTerm: 'Gesamtpreis',
  },
  page: {
    meta: {
      title: 'Yogaausbildung – 200 Stunden Yoga Teacher Training',
      description:
        'Yoga Teacher Training (200 Stunden) bei Liudmyla Schiemann in Essen-Borbeck: ein Wochenende pro Monat, zweisprachig auf Deutsch sowie Russisch oder Ukrainisch.',
    },
    breadcrumb: 'Yogaausbildungen',
    hero: {
      label: 'Yogaausbildung',
      startPrefix: 'Start',
      heading: {
        // The soft hyphen is the word's only break point (no "Yo-galehrer…" on narrow lines).
        text: '200-Stunden-Yogalehrer\u00ADausbildung',
        accent: 'bei Prana Yoga',
      } satisfies AccentHeading,
      lead: 'Unsere international anerkannte Yogalehrerausbildung im Prana Yoga Studio in Essen verbindet traditionelles Yogawissen mit modernen wissenschaftlichen Erkenntnissen und fundierter Unterrichtspraxis.',
      image: 'teacherTrainingHero' as CopyMediaKey,
      questionsPrompt: 'Fragen zur Ausbildung?',
    },
    /** The block under the hero with the accreditation gallery (Seitentexte images). */
    professional: {
      heading: 'Professionelle Yogalehrerausbildung',
      /** A short line under the heading; empty = not shown. */
      tagline: 'Liebe, was du tust. Unterrichte mit Herz und gib deine Liebe durch Yoga weiter.',
      galleryHeading: 'Unsere Akkreditierungen',
    },
    whatsApp: {
      label: 'Fragen per WhatsApp',
      // Starts with the visible label, so voice control can use it (WCAG 2.5.3).
      ariaLabel: 'Fragen per WhatsApp an Liudmyla (öffnet WhatsApp)',
      hint: 'Ein direkter Chat mit Liudmyla – für alle Fragen zur Ausbildung.',
    },
    facts: {
      label: 'Die Ausbildung in Zahlen',
      hours: { value: '200', label: 'Stunden Theorie und Praxis' },
      weekends: { value: '9', label: 'Wochenenden vor Ort im Studio' },
      priceLabel: 'inklusive Arbeitsmaterial',
      languages: {
        value: 'DE · RU · UA',
        spoken: 'Deutsch, Russisch und Ukrainisch',
        label: 'zweisprachiger Unterricht',
      },
    },
    bilingual: {
      eyebrow: 'Besonders hilfreich',
      heading: 'Zweisprachiger Unterricht',
      text: 'Unterricht und Erklärungen finden auf Deutsch sowie auf Russisch oder Ukrainisch statt. Das macht die Ausbildung zugänglicher – besonders für alle, die sich in der deutschen Sprache noch nicht ganz sicher fühlen.',
      languagesLabel: 'Unterrichtssprachen',
      languages: ['Deutsch', 'Russisch', 'Ukrainisch'],
    },
    topics: {
      eyebrow: 'Inhalte',
      heading: 'Was du lernst',
      /** "200 Stunden Theorie und Praxis in drei Bereichen:" */
      intro: (count: number): string =>
        count === 1
          ? '200 Stunden Theorie und Praxis in einem Bereich:'
          : `200 Stunden Theorie und Praxis in ${COUNT_WORDS[count] ?? String(count)} Bereichen:`,
    },
    dates: {
      eyebrow: 'Termine',
      heading: 'Ihr Zeitinvestment',
      text: 'Neun Wochenenden vor Ort im Yogastudio. Bitte beachten Sie: Kleine Änderungen sind eventuell noch möglich.',
      start: 'Start',
      end: 'Abschluss',
      /** Caption of the zoomable curriculum image. */
      curriculumCaption: 'Ausbildungsplan',
      /** Shown while no curriculum image is uploaded. */
      pending: 'Die genauen Termine geben wir bald bekannt.',
    },
    costs: {
      eyebrow: 'Investition',
      heading: 'Kosten',
      training: 'Ausbildung inkl. Arbeitsmaterial',
      deposit: 'Anzahlung',
      /** "500 €, fällig 14 Tage nach Anmeldung"; without a deadline it is due at signup. */
      depositDue: (amount: string, deadline: string | null): string =>
        deadline ? `${amount}, fällig ${deadline} nach Anmeldung` : `${amount} bei Anmeldung`,
      balance: 'Restbetrag',
      balanceDue: (deadline: string): string => `spätestens ${deadline} nach der Anzahlung`,
      instalments: 'Ratenzahlung',
      instalmentsValue: 'nach Absprache möglich',
      membership: 'Mitgliedschaft während der Ausbildung',
    },
    requirements: {
      eyebrow: 'Voraussetzungen',
      heading: 'Während der Ausbildung',
      certificationEyebrow: 'Zertifizierung',
      /** Caption of the zoomable sample certificate (Seitentexte image). */
      sampleCertificate: 'Musterzertifikat',
      teacher: 'Ihre Lehrerin: Liudmyla Schiemann, E-RYT 500 und YACEP (Yoga Alliance).',
    },
    signup: {
      eyebrow: 'Anmeldung',
      heading: 'So melden Sie sich an',
      contact: {
        title: 'Kontakt aufnehmen',
        text: 'Schreiben Sie Liudmyla direkt per WhatsApp, rufen Sie an oder senden Sie eine E-Mail – sie beantwortet Ihre Fragen.',
      },
      register: {
        title: 'Anmelden',
        // The deadline is stored as an accusative span ("14 Tage"), so it reads after "spätestens".
        text: (deposit: string | null, deadline: string | null): string => {
          if (!deposit)
            return 'Nach Ihrer Anmeldung leisten Sie eine Anzahlung – Liudmyla nennt Ihnen die Einzelheiten.'
          return deadline
            ? `Nach Ihrer Anmeldung ist die Anzahlung von ${deposit} fällig, spätestens ${deadline} danach.`
            : `Bei Ihrer Anmeldung ist die Anzahlung von ${deposit} fällig.`
        },
      },
      start: {
        title: 'Starten',
        text: 'Die Ausbildung beginnt am ersten Wochenende.',
      },
    },
    flyer: {
      caption: 'Flyer zur Ausbildung',
      open: 'Flyer öffnen',
    },
  },
} as const
