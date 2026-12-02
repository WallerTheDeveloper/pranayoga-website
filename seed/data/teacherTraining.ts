import type { TeacherTraining } from '../../src/payload-types'

/** The flyer image on the Yogaausbildungen page (seed/images, listed in the manifest). */
export const SEED_FLYER_IMAGE = 'teacher-training-flyer-200.jpg'

/** The curriculum ("Yoga Teacher Ausbildung 200") in the green "Ihr Zeitinvestment" band. */
export const SEED_CURRICULUM_IMAGE = 'teacher-training-curriculum.jpg'

/**
 * The teacher training from Yogaausbildungen.dc.html and the teaser in Komponenten.dc.html §07,
 * with the client's round-1 costs, topics and texts (her flyer "Yoga Teacher Training 200").
 * The dates are not fixed yet, so they stay empty and the site leaves them out. Images are added
 * by the seed step (flyer, curriculum).
 */
export const seedTeacherTraining: Omit<
  TeacherTraining,
  'id' | '_status' | 'updatedAt' | 'createdAt' | 'flyer' | 'curriculumImage'
> = {
  startMonth: null,
  endMonth: null,
  price: 2500,
  deposit: 1000,
  // Due at signup (no deadline); the balance within 5 months.
  depositDeadline: null,
  balanceDeadline: '5 Monate',
  membershipDiscount: 'Yoga 3× pro Woche für nur 160 €',
  topics: [
    {
      title: 'Über 170 Asanas',
      text: 'Wirkung, sichere Ausführung und Anwendung im Unterricht.',
    },
    { title: 'Pranayama', text: 'Atemtechniken Schritt für Schritt erklärt und geübt.' },
    { title: 'Meditation', text: 'Leicht verständliche Techniken für den Alltag.' },
    { title: 'Unterrichtspraxis', text: 'Stundenaufbau, Ansagen, Umgang mit Gruppen.' },
    { title: 'Yoga-Philosophie und Ethik', text: 'Grundlagen für deinen Unterricht.' },
    { title: 'Didaktik & Methodik', text: 'Wie du sicher und klar unterrichtest.' },
  ],
  requirements: [
    { text: '100 % Teilnahme an allen Ausbildungsterminen' },
    { text: '100 % Teilnahme an allen Masterclasses und Retreats' },
    { text: 'Tägliche eigene Yoga- und Meditationspraxis zu Hause' },
    { text: 'Teilnahme an mindestens 3 Yogakursen pro Woche' },
  ],
  // Her two opening sentences added on 2026-12-02, as sent.
  certification:
    'Unsere Ausbildungen sind zertifiziert. Nach erfolgreichem Abschluss erhältst du ein Zertifikat. Nach erfolgreichem Abschluss erhältst du ein international anerkanntes 200-Stunden-Yogazertifikat mit der Möglichkeit, dich bei der Yoga Alliance als Registered Yoga Teacher (RYT® 200) registrieren zu lassen. Bei uns lernst du, professionell und mit Freude Yoga zu unterrichten.',
  teaser: {
    heading: 'Werden Sie selbst Yogalehrerin oder Yogalehrer.',
    // One paragraph per line.
    text: 'Prana Yoga – die einzigartige Hatha-Yogaschule in Essen mit internationaler Yoga-Alliance-Zertifizierung. Registered Yoga School (RYS®).\nLiudmyla Schiemann (E-RYT 500)',
    facts: [
      { value: '200 Stunden', label: 'Theorie und Praxis' },
      { value: '9 Wochenenden', label: 'ein Wochenende pro Monat im Studio' },
      {
        value: 'Zweisprachig',
        label:
          'Unterricht und Erklärungen finden auf Deutsch sowie auf Russisch oder Ukrainisch statt.',
      },
    ],
    priceNote: 'inkl. Arbeitsmaterial, Ratenzahlung nach Absprache',
  },
}
