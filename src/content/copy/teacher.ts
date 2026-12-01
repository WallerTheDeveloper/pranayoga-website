import type { CopyMediaKey } from './mediaRefs'

/**
 * The teacher card on the home page and the small card on the course pages. Experience, bio and
 * quote are Seitentexte defaults; the seals are Seitentexte images with no default here.
 */
export const teacherCopy = {
  eyebrow: 'Ihre Lehrerin',
  name: 'Liudmyla Schiemann',
  experience: 'Über 20 Jahre Praxiserfahrung.',
  /** Her "Über mich" text (round 1); "Meine Philosophie" stays on Über uns. */
  bio: [
    'Yoga-Psychologin, Doktorandin der Psychologie und zertifizierte Hatha-, Yin- und Pränatal-Yogalehrerin mit über 20 Jahren Erfahrung in der Yogapraxis und langjähriger psychologischer Berufserfahrung.',
    'Meine Aus- und Weiterbildungen führten mich in Yoga-Ashrams verschiedener Länder und Kontinente. Dabei habe ich wertvolle Erkenntnisse und Erfahrungen aus unterschiedlichen Yogatraditionen gesammelt und mit meinem psychologischen Fachwissen zu einem eigenen ganzheitlichen Ansatz verbunden.',
    'Gründerin von Prana Yoga – einer einzigartigen Hatha-Yogaschule in Essen mit internationaler Registrierung bei der Yoga Alliance (Registered Yoga School, RYS®).',
  ],
  quote:
    'Wo die Lebensenergie frei durch den Körper fließt, befreit sich die Seele von ihrem Leid.',
  portrait: 'teacherPortrait' as CopyMediaKey,
  sealsLabel: 'Zertifizierungen bei der Yoga Alliance',
  moreLink: 'Mehr über Liudmyla',
  /** The small card on the course pages, next to "Was Sie mitbringen". */
  compact: {
    portrait: 'teacherSmall' as CopyMediaKey,
    credentials: 'E-RYT 200 · E-RYT 500 · YACEP · über 20 Jahre Praxis',
  },
} as const
