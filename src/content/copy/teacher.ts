import type { CopyMediaKey } from './mediaRefs'

/**
 * The teacher card on the home page and the small card on the course pages. Experience, bio and
 * quote are Seitentexte defaults; the seals are Seitentexte images with no default here.
 */
export const teacherCopy = {
  eyebrow: 'Ihre Lehrerin',
  name: 'Liudmyla Schiemann',
  experience: 'Über 20 Jahre Praxiserfahrung.',
  bio: [
    'Hatha-, Yin- und Prenatal-Yoga-Lehrerin. Ausgebildet im Arhanta Yoga Ashram in den Niederlanden und bei der Ukrainian Yoga Alliance, mit Retreats in Malaysia und Indonesien.',
  ],
  quote: 'Yoga ist für mich mehr als körperliche Bewegung – es ist meine Lebensphilosophie.',
  portrait: 'teacherPortrait' as CopyMediaKey,
  sealsLabel: 'Zertifizierungen bei der Yoga Alliance',
  moreLink: 'Mehr über Liudmyla',
  /** The small card on the course pages, next to "Was Sie mitbringen". */
  compact: {
    portrait: 'teacherSmall' as CopyMediaKey,
    credentials: 'E-RYT 200 · E-RYT 500 · YACEP · über 20 Jahre Praxis',
  },
} as const
