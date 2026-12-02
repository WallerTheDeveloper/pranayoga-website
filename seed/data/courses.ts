import type { CourseIconName } from '../../src/components/icons/courseIconNames'
import { TRIAL_PRICE_TOKEN } from '../../src/lib/placeholders'

/**
 * Course content: the design (Kurs-*.dc.html, Kurse.dc.html) with the client's round-1 texts
 * (docs/PLAN.md "Client feedback round 1"). Images are seed file names. The array order is the
 * course order on the site.
 */

export interface SeedStep {
  title: string
  text: string
  image?: string
}

export interface SeedCourse {
  slug: string
  title: string
  icon: CourseIconName
  tagline: string
  badge?: { text: string; tone: 'light' | 'dark' }
  cardTeaser: string
  cardImage: string
  /** "Neu im Studio" on the home page; the course is announced only when this is set. */
  announcement?: string
  /** Unpublished courses stay in the admin but are hidden on the site. Default: published. */
  status?: 'published' | 'draft'
  hero: {
    eyebrow: string
    lead: string
    audienceLabel: string
    image: string
    secondaryImage?: string
  }
  audience: { paragraphs: string[]; quote?: string }
  steps: { heading: string; items: SeedStep[] }
  benefits: { heading: string; items: SeedStep[]; sideImage?: string }
  /** "Weitere Infos" after the benefits; no paragraphs = hidden. */
  moreInfo?: { heading?: string; paragraphs: string[] }
  faqs: { question: string; answer: string }[]
}

const NO_EXPERIENCE_NEEDED = {
  question: 'Brauche ich Vorerfahrung?',
  answer: 'Nein. Unsere Kurse sind für jeden geeignet – unabhängig von Alter, Beruf und Fitness.',
}

const WHEN = {
  question: 'Wann findet der Kurs statt?',
  answer:
    'Aktuelle Termine und verfügbare Plätze finden Sie in unserem Online-Buchungssystem EasyWeek. Gerne können Sie uns auch per WhatsApp kontaktieren.',
}

const TRIAL = {
  question: 'Was kostet eine Probestunde?',
  answer: `Eine Probestunde in einem Kurs Ihrer Wahl kostet ${TRIAL_PRICE_TOKEN}. Alle Preise finden Sie unter Mitgliedschaft & Preise.`,
}

const BRING_ALONG = {
  question: 'Was muss ich mitbringen?',
  answer: 'Eine eigene Yogamatte, bequeme Kleidung und gute Laune.',
}

const HEALTH_QUESTION = 'Ich habe gesundheitliche Beschwerden. Darf ich mitmachen?'

/** Her medical sentence (round 1), as on every course page. */
const HEALTH = {
  question: HEALTH_QUESTION,
  answer:
    'Bei gesundheitlichen Bedenken halten Sie bitte vorab ärztliche Rücksprache. Gerne beantworten wir Ihre Fragen zum Kurs.',
}

const SHARED_FAQS = [WHEN, TRIAL, BRING_ALONG, HEALTH]

export const PSYCHOLOGICAL_YOGA_SLUG = 'psychologisches-yoga'

export const seedCourses: SeedCourse[] = [
  {
    slug: 'hatha-yoga',
    title: 'Hatha Yoga',
    icon: 'hatha',
    tagline: 'Sanft, für jeden geeignet',
    cardTeaser:
      'Körper und Geist in Einklang bringen – durch Asanas, Atemtechniken und Meditation.',
    cardImage: 'hatha-seated-foot-raise.jpg',
    hero: {
      eyebrow: 'Kurs · sanft',
      lead: 'Ein sehr sanfter Yogastil mit Fokus auf statischen Posen – er verbindet alle wesentlichen Elemente des Yoga.',
      audienceLabel: 'Für alle geeignet',
      image: 'hatha-deep-straddle-stretch.jpg',
      secondaryImage: 'hatha-boat-pose-window.jpg',
    },
    audience: {
      paragraphs: [
        'Der Kurs ist für alle geeignet – unabhängig von Alter, Beruf oder Fitnesslevel. Bereits nach wenigen Einheiten können Sie erste positive Effekte wahrnehmen. Regelmäßiges Üben trägt dazu bei, Ihr körperliches und seelisches Wohlbefinden nachhaltig zu stärken.',
      ],
    },
    steps: {
      heading: 'Drei Elemente einer Stunde',
      items: [
        {
          title: 'Atmung',
          text: 'Zunächst lernen Sie, Ihren Atem zu lenken – das nennt man Pranayama. Er bringt Sie zu sich und schenkt Ihnen neue Energie.',
          image: 'camel-pose-kneeling.jpg',
        },
        {
          title: 'Asanas',
          text: 'In dieser Phase steht der Körper im Mittelpunkt. Sie üben verschiedene Yoga-Haltungen, die sogenannten Asanas.',
          image: 'hatha-seated-twist-window.jpg',
        },
        {
          title: 'Meditation',
          text: 'Zum Schluss finden Sie Ihre innere Mitte. Diese Phase ist nicht lang, aber sehr wirkungsvoll.',
          image: 'hatha-arm-balance-extended-leg.jpg',
        },
      ],
    },
    benefits: {
      heading: 'Was bringt ein Hatha-Yoga-Kurs?',
      items: [
        {
          title: 'Besserer Schlaf',
          text: 'Mit bewusster Atmung und sanften Übungen entspannen Sie Körper und Geist und verbessern Ihre Schlafqualität.',
          image: 'hatha-side-stretch-floor.jpg',
        },
        {
          title: 'Bessere Durchblutung',
          text: 'Regelmäßige Yoga-Praxis fördert die Durchblutung und verbessert die Beweglichkeit von Muskeln und Gelenken.',
          image: 'hatha-shoulder-stretch-closeup.jpg',
        },
        {
          title: 'Meditative Wirkung',
          text: 'Langsame, bewusste Bewegungen fördern die Konzentration und helfen Ihnen, im Alltag zur Ruhe zu kommen.',
          image: 'hatha-calm-stretch-studio.jpg',
        },
        {
          title: 'Mehr Ruhe',
          text: 'Yoga hilft Ihnen, Stress abzubauen, innere Ruhe zu finden und gelassener durch den Alltag zu gehen.',
          image: 'hatha-seated-from-above.jpg',
        },
        {
          title: 'Weniger Verspannungen',
          text: 'Stress wird abgebaut, Blockaden lösen sich, Rückenschmerzen werden gelindert.',
        },
        { title: 'Mehr Kraft', text: 'Ihr ganzer Körper wird stärker und kräftiger.' },
      ],
    },
    faqs: [NO_EXPERIENCE_NEEDED, ...SHARED_FAQS],
  },
  {
    slug: 'ruecken-yoga',
    title: 'Rücken Yoga',
    icon: 'back',
    tagline: 'Für die Generation 50 Plus',
    badge: { text: '50 Plus', tone: 'light' },
    // Her card text (2026-12-02).
    cardTeaser: 'Den Rücken stärken, Verspannungen lösen und Rückenschmerzen vorbeugen.',
    cardImage: 'back-shoulder-stand-window.jpg',
    hero: {
      eyebrow: 'Kurs · 50 Plus',
      // Exactly as she wrote it, without "vorbeugen." (user, 2026-12-02; round 1 had completed it).
      lead: 'Den Rücken stärken, Verspannungen lösen und Rückenschmerzen',
      audienceLabel: 'Generation 50+',
      image: 'back-bridge-wooden-floor.jpg',
      secondaryImage: 'back-spine-model.jpg',
    },
    audience: {
      paragraphs: [
        'Für alle, die Rückenschmerzen lindern, Verspannungen lösen und ihre Beweglichkeit verbessern möchten.',
        'Es ist nie zu spät, mit Yoga zu beginnen – für mehr Gesundheit und Wohlbefinden.',
      ],
    },
    steps: {
      heading: 'Für einen gesunden Rücken und mehr Beweglichkeit',
      items: [
        {
          title: 'Gesunde Körperhaltung',
          text: 'Die Rückenmuskulatur stärken, die Körperwahrnehmung verbessern und eine aufrechte Haltung fördern.',
          image: 'back-arms-behind-back.jpg',
        },
        {
          title: 'Stressabbau und Entspannung',
          text: 'Körperliche und mentale Anspannung reduzieren und bewusst Zeit für sich nehmen.',
          image: 'back-lying-leg-raised.jpg',
        },
        {
          title: 'Ganzheitliche Bewegung',
          text: 'Rücken, Bauch, Hüfte und Schultern gezielt mobilisieren und kräftigen.',
          image: 'back-shoulder-bridge-mat.jpg',
        },
        {
          title: 'Bewusste Atmung',
          text: 'Durch gezielte Atemübungen Verspannungen lösen und die innere Ruhe fördern.',
          image: 'camel-pose-kneeling.jpg',
        },
      ],
    },
    benefits: {
      heading: 'Wirkung von Rücken-Yoga',
      items: [
        {
          title: 'Kräftigung der Muskulatur',
          text: 'Gezielte Übungen stärken die Rücken- und Rumpfmuskulatur und fördern die Stabilität.',
        },
        {
          title: 'Bewegliche Wirbelsäule',
          text: 'Sanfte Bewegungen mobilisieren die Wirbelsäule und verbessern die Beweglichkeit.',
        },
        {
          title: 'Muskuläre Balance',
          text: 'Dehnung und Kräftigung wirken muskulären Dysbalancen und Verspannungen entgegen.',
        },
        {
          title: 'Aktive Entspannung',
          text: 'Bewusste Atmung und meditative Elemente fördern den Stressabbau und die körperliche sowie mentale Entspannung.',
        },
      ],
      sideImage: 'back-spine-model-discussion.jpg',
    },
    faqs: [NO_EXPERIENCE_NEEDED, ...SHARED_FAQS],
  },
  {
    slug: 'tibetische-klangschalen',
    title: 'Tibetische Klangschalen',
    icon: 'singingBowl',
    tagline: 'Ruhe und Entspannung',
    cardTeaser: 'Tiefe Entspannung erleben, innere Ruhe finden und die Körperwahrnehmung stärken.',
    cardImage: 'singing-bowl-forward-bend-cushion.jpg',
    hero: {
      eyebrow: 'Kurs · Achtsamkeit',
      lead: 'Die vielfältigen Frequenzen und Obertöne tibetischer Klangschalen können die psychophysiologische Entspannung unterstützen. Wissenschaftliche Untersuchungen weisen darauf hin, dass Klangmeditationen die Gehirnwellenaktivität beeinflussen und meditative Bewusstseinszustände begünstigen können.',
      audienceLabel: 'Für alle geeignet',
      image: 'singing-bowl-teacher-holding.jpg',
      secondaryImage: 'singing-bowl-meditation-above.jpg',
    },
    audience: {
      paragraphs: [
        'Für alle, die innere Ruhe finden, Stress abbauen und ihre Körperwahrnehmung stärken möchten. Die sanften Klänge unterstützen Sie dabei, bewusst zu entspannen und sich selbst achtsam wahrzunehmen.',
      ],
      quote: '„Jede Seele hat ihren eigenen Klang. Kommen Sie in Einklang mit sich selbst.“',
    },
    steps: {
      heading: 'So arbeiten wir',
      items: [
        {
          title: 'Achtsamkeit',
          text: 'Sie richten Ihre Aufmerksamkeit nach innen, nehmen Ihren Körper bewusst wahr und stärken die Verbindung zu sich selbst.',
          image: 'singing-bowl-relaxed-hand.jpg',
        },
        {
          title: 'Tiefenentspannung',
          text: 'In einer bequemen Ruheposition können Sie körperliche und mentale Anspannung reduzieren und die natürliche Entspannungsreaktion unterstützen.',
          image: 'singing-bowl-head-on-cushion.jpg',
        },
        {
          title: 'Klang und Frequenzen',
          text: 'Die vielfältigen Frequenzen und Obertöne tibetischer Klangschalen können die Gehirnwellenaktivität beeinflussen und Entspannungszustände begünstigen, die mit Alpha- und Theta-Wellen assoziiert sind.',
          image: 'singing-bowl-two-bowls.jpg',
        },
      ],
    },
    benefits: {
      heading: 'Wirkung tibetischer Klangschalen',
      items: [
        {
          title: 'Stressreduktion',
          text: 'Die harmonischen Klänge können das Nervensystem beruhigen und den Abbau innerer Anspannung unterstützen.',
        },
        {
          title: 'Mentale Klarheit',
          text: 'Achtsames Hören fördert die Selbstwahrnehmung, innere Ruhe und geistige Präsenz.',
        },
        {
          title: 'Erholsamer Schlaf',
          text: 'Klangmeditation kann das Einschlafen erleichtern und die Schlafqualität positiv beeinflussen.',
        },
        {
          title: 'Psychophysiologische Entspannung',
          text: 'Klänge und Schwingungen können körperliche und emotionale Anspannung reduzieren und die Selbstregulation unterstützen.',
        },
      ],
      sideImage: 'singing-bowl-forward-bend-cushion.jpg',
    },
    faqs: [
      {
        question: 'Brauche ich Vorerfahrung?',
        answer:
          'Nein. Für die Klangmeditation sind weder Yoga- noch Meditationserfahrungen erforderlich.',
      },
      WHEN,
      TRIAL,
      {
        question: 'Was muss ich mitbringen?',
        answer:
          'Eine Yogamatte, bequeme Kleidung und gerne eine Decke sowie ein kleines Kissen für eine angenehme Entspannung.',
      },
      {
        question: HEALTH_QUESTION,
        answer:
          'Bei gesundheitlichen Beschwerden oder einer erhöhten Geräuschempfindlichkeit halten Sie bitte vorab ärztliche Rücksprache. Gerne beantworten wir Ihre individuellen Fragen.',
      },
      {
        question: 'Muss ich während der Klangmeditation etwas tun?',
        answer:
          'Nein. Sie dürfen einfach entspannen, den Klängen lauschen und Ihre Wahrnehmung achtsam auf den gegenwärtigen Moment richten.',
      },
    ],
  },
  {
    slug: PSYCHOLOGICAL_YOGA_SLUG,
    title: 'Psychologisches Yoga',
    // No icon of its own yet; the sprout is free while Yoga für Jugendliche is unpublished.
    icon: 'teens',
    tagline: 'Neuer Gruppenkurs',
    badge: { text: 'Demnächst', tone: 'dark' },
    // Her card text (2026-12-02), the same as the announcement.
    cardTeaser: 'Erwecke deine Lebensenergie.',
    // Existing photos until she sends her own (round 1).
    cardImage: 'hatha-calm-stretch-studio.jpg',
    announcement: 'Erwecke deine Lebensenergie.',
    hero: {
      eyebrow: 'Neuer Gruppenkurs',
      // Her introduction, one paragraph per line; the Prana paragraph moved up from "Weitere
      // Infos" (2026-12-02).
      lead: [
        'Ein Gruppenkurs nach meiner eigenen Methode, die Yogatherapie mit moderner Psychologie verbindet. Im Kurs verbinden wir Körperarbeit, Atmung und Aufmerksamkeit mit Selbstreflexion und Emotionsregulation. Wir lernen, körperliche Reaktionen wahrzunehmen und über das Körpererleben mit innerer Anspannung umzugehen.',
        'In der Yogatradition bezeichnet Prana die Lebensenergie. Energieblockaden gelten in dieser Tradition als Hindernisse für ihren freien Fluss. Mit bewusster Atmung und Aufmerksamkeit für den Körper lernen wir, Anspannung wahrzunehmen und sie nach und nach loszulassen.',
      ].join('\n'),
      audienceLabel: 'Erwachsene',
      image: 'hatha-seated-from-above.jpg',
      secondaryImage: 'hatha-calm-stretch-studio.jpg',
    },
    audience: {
      paragraphs: [
        'Für alle, die auf Autopilot durch den Alltag gehen, sich sehr erschöpft fühlen, Anspannung oder Schwere im Körper spüren oder bei Stress nur schwer zur Ruhe kommen.',
        'Ich empfehle die Stunden als sanfte, unterstützende Körperpraxis auch Menschen, die Antidepressiva einnehmen und ihrem Körper und Atem mehr Aufmerksamkeit schenken möchten.',
        'Der Kurs gibt dir Zeit, zur Ruhe zu kommen, in dich hineinzuhören und herauszufinden, was dir Kraft gibt. So kannst du wieder mehr Energie und Lebendigkeit im eigenen Körper spüren.',
      ],
    },
    steps: {
      heading: 'Grundprinzipien meiner Methode',
      items: [
        {
          title: 'Körper und Psyche',
          text: 'Verspannungen und gewohnte Körperhaltungen können emotionale Reaktionen und anhaltende Anspannung widerspiegeln. In den Stunden lernen wir, diesen Zusammenhang wahrzunehmen.',
        },
        {
          title: 'Arbeit mit dem Nervensystem',
          text: 'Ruhiges Atmen, sanfte Asanas und Entspannung helfen, Anspannung abzubauen. Regelmäßiges Üben kann den Umgang mit Stress und Ängsten erleichtern, Schlaf und Konzentration fördern und helfen, das innere Gleichgewicht zu bewahren.',
        },
        {
          title: 'Achtsamkeit',
          text: 'Ich begleite dich Schritt für Schritt dabei, Körperempfindungen, Gedanken und Gefühle in dem Moment wahrzunehmen, in dem sie entstehen.',
        },
      ],
    },
    // Required heading; with no items the section stays hidden.
    benefits: { heading: 'Wirkung', items: [] },
    moreInfo: {
      heading: 'Was dich in dieser Yogastunde erwartet',
      paragraphs: [
        'Der Kurs findet in der Gruppe statt und hat einen therapeutischen Schwerpunkt. Wir nehmen uns mehr Zeit für Pranayama (Atemübungen), achtsam ausgeführte Asanas und Meditation in Shavasana. Mantrasingen oder tibetische Klangschalen ergänzen die Praxis.',
        'Während der Praxis bleiben wir im Austausch. Ich begleite dich einfühlsam dabei, auf deinen Körper zu hören und wahrzunehmen, was du gerade fühlst.',
        'Ich lade Sie herzlich zum Kurs in meiner Prana Yoga Studio in Essen ein.',
        'Dauer pro Termin – ca. 90 bis 100 Minuten',
        // 35 € as agreed; her text said 30 €.
        'Preis pro Termin – 35 €',
        'Jetzt zum Kurs anmelden!',
      ],
    },
    // No trial lesson for this course, so no trial question.
    faqs: [NO_EXPERIENCE_NEEDED, WHEN, BRING_ALONG, HEALTH],
  },
  {
    slug: 'rad-yoga',
    title: 'Rad Yoga',
    icon: 'wheel',
    tagline: 'Mit dem Yoga-Rad',
    cardTeaser:
      'Kraft, Flexibilität und Balance mit dem Yoga-Rad – für eine starke Körpermitte und bessere Haltung.',
    cardImage: 'wheel-yoga-group-standing-balance.jpg',
    hero: {
      eyebrow: 'Kurs',
      lead: 'Kraft, Flexibilität und Balance mit dem Yoga-Rad – ideal für jedes Level, vom Anfänger bis zum Fortgeschrittenen.',
      audienceLabel: 'Anfänger und Fortgeschrittene',
      image: 'wheel-yoga-group-standing-balance.jpg',
    },
    audience: {
      paragraphs: [
        'Für jedes Level – vom Anfänger bis zum Fortgeschrittenen. Mit dem Yoga-Rad stärken Sie Ihre Ausdauer, fördern Ihre Beweglichkeit und bringen Körper und Geist in Einklang.',
      ],
    },
    steps: {
      heading: 'Das Yoga-Rad unterstützt Sie bei',
      items: [
        {
          title: 'Rückbeugen',
          text: 'Sanfte Öffnung des Brustkorbs und Mobilisierung der Wirbelsäule.',
          image: 'wheel-yoga-backbend-correction.jpg',
        },
        {
          title: 'Balance-Übungen',
          text: 'Förderung von Gleichgewicht, Stabilität und Koordination.',
          image: 'wheel-yoga-group-forward-bend.jpg',
        },
        {
          title: 'Krafttraining',
          text: 'Gezielte Kräftigung der Arm-, Bauch- und Rückenmuskulatur.',
          image: 'wheel-yoga-group-forearm-plank.jpg',
        },
        {
          title: 'Entspannung',
          text: 'Unterstützung sanfter Dehnungen und Lösung muskulärer Anspannung.',
          image: 'wheel-yoga-two-wheels.jpg',
        },
      ],
    },
    benefits: {
      heading: 'Wirkung von Wheel Yoga',
      items: [
        {
          title: 'Kraft',
          text: 'Stärkt die Tiefenmuskulatur und stabilisiert die Körpermitte.',
        },
        {
          title: 'Flexibilität',
          text: 'Verbessert die Beweglichkeit der Wirbelsäule, der Schultern und der Hüfte.',
        },
        {
          title: 'Balance',
          text: 'Fördert die Koordination, Körperwahrnehmung und das Gleichgewicht.',
        },
        {
          title: 'Körperhaltung',
          text: 'Unterstützt eine aufrechte Haltung und wirkt muskulären Dysbalancen entgegen.',
        },
      ],
    },
    faqs: [NO_EXPERIENCE_NEEDED, ...SHARED_FAQS],
  },
  {
    slug: 'yoga-sport-balance',
    title: 'Yoga Sport Balance',
    icon: 'sportBalance',
    tagline: 'Kraft, Ausdauer, Balance',
    cardTeaser:
      'Dynamische Bewegung, Krafttraining und Balance-Übungen in einem ganzheitlichen Training.',
    cardImage: 'sport-balance-arm-balance-stone-wall.jpg',
    hero: {
      eyebrow: 'Kurs',
      lead: 'Für Anfänger und Fortgeschrittene: Dieser Kurs fordert Sie heraus und bringt Sie auf das nächste Level.',
      audienceLabel: 'Alle, die eine sportliche Herausforderung suchen.',
      image: 'sport-balance-headstand-wall.jpg',
    },
    audience: {
      paragraphs: [
        'Für Anfänger und Fortgeschrittene, die gefordert werden möchten. Der Kurs verbindet dynamische Bewegungen, Krafttraining und intensive Balance-Übungen zu einem ganzheitlichen Training.',
      ],
    },
    steps: {
      heading: 'Highlights des Kurses',
      items: [
        {
          title: 'Kraft und Stabilität',
          text: 'Effektive Übungen für Arme, Beine und Körpermitte.',
          image: 'sport-balance-arm-balance-legs-side.jpg',
        },
        {
          title: 'Balance-Asanas',
          text: 'Haltungen wie Baum, Krieger III und Krähe.',
          image: 'sport-balance-arm-balance-stone-wall.jpg',
        },
        {
          title: 'Ausdauertraining',
          text: 'Dynamische Sequenzen fördern die Ausdauer und stärken das Herz-Kreislauf-System.',
          image: 'sport-balance-inversion-legs.jpg',
        },
        {
          title: 'Flexibilität und Fokus',
          text: 'Gezielte Dehnungen fördern die Beweglichkeit und stärken die Konzentration.',
          image: 'sport-balance-seated-forward-bend.jpg',
        },
      ],
    },
    benefits: {
      heading: 'Kraft, Ausdauer und Balance',
      items: [
        { title: 'Kraft', text: 'Gezielter Muskelaufbau in einem ganzheitlichen Training.' },
        { title: 'Ausdauer', text: 'Entwickeln Sie Ihre Ausdauer Stunde für Stunde.' },
        {
          title: 'Balance',
          text: 'Meistern Sie anspruchsvolle Balance-Asanas mit Präzision.',
        },
      ],
    },
    faqs: [NO_EXPERIENCE_NEEDED, ...SHARED_FAQS],
  },
  {
    // Unpublished in round 1: Psychologisches Yoga takes its place.
    slug: 'yoga-fuer-jugendliche',
    status: 'draft',
    title: 'Yoga für Jugendliche',
    icon: 'teens',
    tagline: 'Ab 14 Jahren',
    badge: { text: '14+', tone: 'light' },
    cardTeaser: 'Mehr Struktur, Bewegung und Ausgeglichenheit in der Pubertät.',
    cardImage: 'teens-partner-boat-pose.jpg',
    hero: {
      eyebrow: 'Kurs · ab 14 Jahren',
      lead: 'Mehr Struktur, Bewegung, Sportlichkeit und Ausgeglichenheit in der Pubertät.',
      audienceLabel: 'Jugendliche ab 14',
      image: 'teens-teacher-and-teen-smiling.jpg',
      secondaryImage: 'teens-cross-legged.jpg',
    },
    audience: {
      paragraphs: [
        'Für Jugendliche ab 14 Jahren. Sie stecken in einer entscheidenden Entwicklungsphase und stehen oft unter Anspannung, Stress und Druck.',
        'Yoga hilft, ausgeglichener und konzentrierter zu werden – das wirkt sich positiv auf die Leistungen in der Schule und das gesamte Verhalten aus.',
      ],
    },
    steps: {
      heading: 'Worum es im Kurs geht',
      items: [
        {
          title: 'Koordination',
          text: 'Die Koordinationsfähigkeit wird gestärkt.',
          image: 'teens-bridge-side-by-side.jpg',
        },
        {
          title: 'Kraft und Ausdauer',
          text: 'Sanfte Körperbewegungen fördern Kraft und Ausdauer.',
          image: 'teens-partner-boat-pose.jpg',
        },
        {
          title: 'Stress abbauen',
          text: 'Bewusste Entspannung mindert den Stress aus Schule und Alltag.',
          image: 'teens-partner-seated-stretch.jpg',
        },
      ],
    },
    benefits: {
      heading: 'Was Yoga Jugendlichen bringt',
      items: [
        {
          title: 'Entwicklung',
          text: 'Sanfte Bewegung, Aufmerksamkeit und Entspannung fördern die körperliche und geistige Entwicklung.',
        },
        {
          title: 'Selbstvertrauen',
          text: 'Stärkt das Selbstvertrauen und die Körperwahrnehmung.',
        },
        {
          title: 'Gesunder Körper',
          text: 'Beugt Rückenproblemen und Kopfschmerzen vor, stärkt Muskulatur und Kondition.',
        },
        {
          title: 'Konzentration',
          text: 'Fördert Konzentration, Gemeinschaftssinn, Kreativität und einen ruhigen Geist.',
        },
      ],
    },
    faqs: [
      {
        question: 'Brauche ich Vorerfahrung?',
        answer:
          'Nein. Der Kurs richtet sich an Jugendliche ab 14 Jahren, Vorerfahrung ist nicht nötig.',
      },
      ...SHARED_FAQS,
    ],
  },
]

/** The courses visitors see, in site order. */
export const publishedSeedCourses: SeedCourse[] = seedCourses.filter(
  (course) => course.status !== 'draft',
)
