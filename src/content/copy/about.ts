import { homeCopy, type AccentHeading } from './home'
import type { CopyMediaKey } from './mediaRefs'

/**
 * Über uns (Ueber-uns.dc.html). Address and booking details come from the admin. Lead, story,
 * philosophy and Prana text are Seitentexte defaults; the certificates are Seitentexte images.
 */
export const aboutCopy = {
  meta: {
    title: 'Über uns',
    description:
      'Liudmyla Schiemann und das Prana Yoga Studio in Essen-Borbeck: über 20 Jahre Yoga-Praxis, Yoga Alliance E-RYT 500 und YACEP.',
  },
  breadcrumb: 'Über uns',
  hero: {
    heading: {
      text: 'Liudmyla Schiemann & das',
      accent: 'Prana Yoga Studio',
    } satisfies AccentHeading,
    lead: '„Ein gesunder Geist in einem gesunden Körper – und wo das alles zusammenpasst, wohnt auch die Seele gern.“',
    image: 'aboutHero' as CopyMediaKey,
  },
  story: {
    eyebrow: 'Weg zum Yoga',
    heading: 'Seit dem 16. Lebensjahr auf der Matte',
    paragraphs: [
      'Ich bin Yogalehrerin, praktizierende Psychologin und Doktorandin der Psychologie.',
      'Die Leidenschaft für das Lernen, Forschen und Verstehen des Menschen begleitet mich mein ganzes Leben. Seit meinem 16. Lebensjahr ist Yoga ein wesentlicher Bestandteil meines persönlichen und später auch meines beruflichen Weges.',
      'Durch meine eigene Yogapraxis, meine langjährige Unterrichtserfahrung und die psychologische Arbeit mit Menschen ist in mir ein tiefes Verständnis für die Wechselwirkung zwischen Körper, Psyche und Bewusstsein gewachsen.',
      'Für mich ist Yoga weit mehr als körperliche Bewegung. Es ist ein Weg der Selbstwahrnehmung, der inneren Entwicklung und der bewussten Begegnung mit sich selbst.',
      'Aus dieser Überzeugung entstand Prana Yoga – ein besonderer Ort, an dem psychologisches Wissen und die traditionelle Philosophie des Yoga zusammenfinden. Körperarbeit, Atmung und Bewusstsein werden hier als miteinander verbundene Elemente verstanden, die körperliches und psychisches Wohlbefinden, emotionale Selbstregulation und persönliche Entwicklung unterstützen können.',
    ],
    /** A last line under the paragraphs; empty = not shown. */
    closing: 'Prana Yoga – wo Energien zusammenfließen.',
    trainingEyebrow: 'Ausbildung',
    training:
      'Ausbildungen im Arhanta Yoga Ashram in den Niederlanden und bei der Ukrainian Yoga Alliance – eine qualifizierte internationale Ausbildung.',
    factsLabel: 'Liudmyla in Zahlen',
    facts: [
      { value: 'Über 20 Jahre', label: 'Praxiserfahrung' },
      { value: 'Hatha · Yin · Prenatal', label: 'Lehrerin für drei Yogastile' },
      {
        value: 'Asien',
        label: 'Retreats und Lehrgänge in Malaysia und Indonesien, Leben im Yoga-Ashram',
      },
    ],
  },
  gallery: {
    heading: 'Yoga unterwegs',
    images: [
      'galleryBeachHandstand',
      'galleryCliffBalance',
      'galleryBeachSidePlank',
      'galleryBeachArmBalance',
    ] as const satisfies readonly CopyMediaKey[],
  },
  philosophy: {
    eyebrow: 'Lebensphilosophie',
    quote: 'Wo die Lebensenergie frei durch den Körper fließt,',
    accent: 'befreit sich die Seele von ihrem Leid.',
    author: 'Liudmyla Schiemann',
  },
  /** The same band as on the home page; one Seitentexte field feeds both. */
  prana: homeCopy.prana,
  certificates: {
    eyebrow: 'Zertifikate',
    heading: 'Qualifikationen',
    intro: 'Yoga Alliance E-RYT 200, E-RYT 500 und YACEP sowie die Zertifikate ihrer Ausbildungen.',
    hint: 'Tippen oder klicken Sie auf ein Zertifikat, um es in voller Größe zu sehen.',
    /** Shown on each thumbnail and, with the caption, its accessible name. */
    zoom: 'Vergrößern',
    lightbox: {
      label: 'Zertifikat in voller Größe',
      close: 'Schließen',
      previous: 'Zurück',
      next: 'Weiter',
      counter: (position: number, total: number) => `Zertifikat ${position} von ${total}`,
    },
  },
  studio: {
    eyebrow: 'Das Studio',
    image: 'aboutStudio' as CopyMediaKey,
    link: 'Kontakt und Karte',
  },
  trial: {
    eyebrow: 'Einstieg',
    priceJoiner: 'für',
    text: 'Eine Stunde in einem Kurs Ihrer Wahl.',
  },
} as const
