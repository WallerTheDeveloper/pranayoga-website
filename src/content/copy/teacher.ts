import type { CopyMediaKey } from './mediaRefs'

/**
 * The teacher card on the home page and the small card on the course pages. Bio, philosophy and
 * quote are Seitentexte defaults; the seals are Seitentexte images with no default here.
 */
export const teacherCopy = {
  eyebrow: 'Ihre Lehrerin',
  name: 'Liudmyla Schiemann',
  bioHeading: 'Über mich',
  /** Her "Über mich" text (round 1). */
  bio: [
    'Yoga-Psychologin, Doktorandin der Psychologie und zertifizierte Hatha-, Yin- und Pränatal-Yogalehrerin mit über 20 Jahren Erfahrung in der Yogapraxis und langjähriger psychologischer Berufserfahrung.',
    'Meine Aus- und Weiterbildungen führten mich in Yoga-Ashrams verschiedener Länder und Kontinente. Dabei habe ich wertvolle Erkenntnisse und Erfahrungen aus unterschiedlichen Yogatraditionen gesammelt und mit meinem psychologischen Fachwissen zu einem eigenen ganzheitlichen Ansatz verbunden.',
    'Gründerin von Prana Yoga – einer einzigartigen Hatha-Yogaschule in Essen mit internationaler Registrierung bei der Yoga Alliance (Registered Yoga School, RYS®).',
  ],
  philosophyHeading: 'Meine Philosophie',
  /** Her "Meine Philosophie" text (2026-12-02), split in two paragraphs. */
  philosophy: [
    'Meine Leidenschaft für das Lernen, Forschen und Verstehen des Menschen begleitet mich mein ganzes Leben. Für mich ist Yoga weit mehr als körperliche Bewegung. Es ist ein Weg der Selbstwahrnehmung, der inneren Entwicklung und der bewussten Begegnung mit sich selbst.',
    'Aus dieser Überzeugung entstand Prana Yoga – ein Ort, an dem Psychologie, Körperarbeit, Atmung und Bewusstsein zusammenfinden. Im Mittelpunkt stehen die Regulation des Nervensystems, emotionale Balance und die bewusste Verbindung von Körper und Psyche.',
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
