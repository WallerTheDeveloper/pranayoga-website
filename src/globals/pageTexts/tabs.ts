import type { CollapsibleField, Field, Tab } from 'payload'

import { hideFromEditor } from '@/access'
import { adminOnly } from '@/fields/adminOnly'
import { legalTextEditor } from '@/globals/legal'
import { imageField } from '@/fields/builders'
import { label, type Label } from '@/fields/labels'

import { PAGE_TEXT_DEFAULTS as D } from './defaults'
import { accentText, certificateList, copyText, imageList, paragraphList } from './fields'

/** One tab per page (docs/PLAN.md "Phase 6"). Field names are part of the database schema. */

function section(sectionLabel: Label, fields: Field[]): CollapsibleField {
  return { type: 'collapsible', label: sectionLabel, fields }
}

const LEAD = label('Einleitung', 'Lead')
const HERO = label('Titelbereich', 'Hero')

const home: Tab = {
  name: 'home',
  label: label('Startseite', 'Home'),
  fields: [
    section(HERO, [
      accentText({
        name: 'heroHeading',
        label: label('Überschrift', 'Heading'),
        defaultValue: D.home.heroHeading,
        maxText: 120,
        maxAccent: 60,
      }),
      copyText({
        name: 'heroLead',
        label: LEAD,
        maxLength: 300,
        multiline: true,
        defaultValue: D.home.heroLead,
      }),
    ]),
    section(label('Kurse', 'Courses'), [
      copyText({
        name: 'coursesIntro',
        label: LEAD,
        maxLength: 300,
        multiline: true,
        defaultValue: D.home.coursesIntro,
      }),
    ]),
    section(label('Neu im Studio', 'New in the studio'), [
      copyText({
        name: 'newInStudioEyebrow',
        label: label('Dachzeile', 'Eyebrow'),
        maxLength: 40,
        defaultValue: D.home.newInStudioEyebrow,
      }),
      accentText({
        name: 'newInStudioHeading',
        label: label('Überschrift', 'Heading'),
        defaultValue: D.home.newInStudioHeading,
        maxText: 80,
        maxAccent: 60,
      }),
    ]),
    section(label('Ihre Lehrerin', 'Your teacher'), [
      paragraphList({
        name: 'teacherBio',
        label: label('Über mich', 'About me'),
        defaultValue: D.home.teacherBio,
        maxRows: 6,
        maxLength: 700,
      }),
      paragraphList({
        name: 'teacherPhilosophy',
        label: label('Meine Philosophie', 'My philosophy'),
        defaultValue: D.home.teacherPhilosophy,
        maxRows: 6,
        maxLength: 700,
      }),
      copyText({
        name: 'teacherQuote',
        label: label('Zitat', 'Quote'),
        maxLength: 300,
        multiline: true,
        defaultValue: D.home.teacherQuote,
      }),
      imageList({
        name: 'seals',
        label: label('Siegel', 'Seals'),
        labels: { singular: label('Siegel', 'Seal'), plural: label('Siegel', 'Seals') },
        tier: 'small',
        maxRows: 6,
        description: label(
          'Auch im Titelbereich von „Über uns“. Ohne Einträge wird die Siegel-Reihe ausgeblendet.',
          'Also in the Über uns hero. With no entries, the row of seals is hidden.',
        ),
        fields: [
          {
            type: 'row',
            fields: [
              {
                name: 'title',
                type: 'text',
                label: label('Titel', 'Title'),
                required: true,
                maxLength: 24,
                admin: { description: label('z. B. „E-RYT 500“', 'e.g. "E-RYT 500"') },
              },
              {
                name: 'issuer',
                type: 'text',
                label: label('Vergeben von', 'Issued by'),
                maxLength: 40,
                admin: { description: label('z. B. „Yoga Alliance“', 'e.g. "Yoga Alliance"') },
              },
            ],
          },
        ],
      }),
    ]),
    section(label('Prana', 'Prana'), [
      copyText({
        name: 'pranaText',
        label: label('Text im Prana-Band', 'Prana band text'),
        maxLength: 300,
        multiline: true,
        defaultValue: D.home.pranaText,
        description: label(
          'Erscheint auf der Startseite und auf „Über uns“. Leer gelassen, erscheint der Standardtext.',
          'Shown on the home page and on Über uns. When empty, the default text is shown.',
        ),
      }),
    ]),
  ],
}

const courses: Tab = {
  name: 'courses',
  label: label('Kurse', 'Courses'),
  fields: [
    copyText({
      name: 'heroLead',
      label: LEAD,
      maxLength: 300,
      multiline: true,
      defaultValue: D.courses.heroLead,
    }),
    section(label('Hinweis zu den Kurszeiten', 'Course times note'), [
      copyText({
        name: 'timesHeading',
        label: label('Überschrift', 'Heading'),
        maxLength: 60,
        defaultValue: D.courses.timesHeading,
      }),
      copyText({
        name: 'timesText',
        label: label('Text', 'Text'),
        maxLength: 300,
        multiline: true,
        defaultValue: D.courses.timesText,
      }),
    ]),
    // Top level, not in the section above: `forRoles` opens top-level fields to the editor only.
    imageField({
      name: 'timesImage',
      label: label('Kurszeiten (Bild)', 'Course times (image)'),
      tier: 'feature',
      description: label(
        'Im Hinweis „Kurszeiten und freie Plätze“ auf der Seite Kurse, z. B. die Kursübersicht. Bitte im Alternativtext des Bildes die Kurszeiten nennen, für Menschen, die das Bild nicht sehen. Leer = kein Bild.',
        'In the "Kurszeiten und freie Plätze" note on the Kurse page, e.g. the weekly schedule. Please list the times in the image\'s alt text, for people who cannot see the image. Empty = no image.',
      ),
    }),
  ],
}

const coursePages: Tab = {
  name: 'coursePages',
  label: label('Kursseiten', 'Course pages'),
  description: label('Gilt für alle Kursseiten.', 'Applies to every course page.'),
  fields: [
    copyText({
      name: 'bookingHint',
      label: label('Hinweis im Titelbereich', 'Hero hint'),
      maxLength: 200,
      multiline: true,
      defaultValue: D.coursePages.bookingHint,
    }),
    copyText({
      name: 'trialHint',
      label: label('Hinweis bei „Kurszeiten & Probestunde“', 'Course times & trial hint'),
      maxLength: 200,
      multiline: true,
      defaultValue: D.coursePages.trialHint,
    }),
    copyText({
      name: 'medicalNote',
      label: label('Gesundheitshinweis unter „Für wen“', 'Health note under "Für wen"'),
      maxLength: 200,
      multiline: true,
      defaultValue: D.coursePages.medicalNote,
    }),
  ],
}

/** "Yoga unterwegs" on Über uns: one row of four portrait photos. */
const TRAVEL_IMAGE_COUNT = 4

const about: Tab = {
  name: 'about',
  label: label('Über uns', 'About'),
  fields: [
    copyText({
      name: 'heroLead',
      label: LEAD,
      maxLength: 300,
      multiline: true,
      defaultValue: D.about.heroLead,
    }),
    section(label('Weg zum Yoga', 'Path to yoga'), [
      copyText({
        name: 'storyHeading',
        label: label('Überschrift', 'Heading'),
        maxLength: 80,
        defaultValue: D.about.storyHeading,
      }),
      paragraphList({
        name: 'storyParagraphs',
        label: label('Absätze', 'Paragraphs'),
        defaultValue: D.about.storyParagraphs,
        maxRows: 8,
        maxLength: 800,
      }),
      copyText({
        name: 'storyClosing',
        label: label('Schlusszeile', 'Closing line'),
        maxLength: 120,
        defaultValue: D.about.storyClosing,
        description: label(
          'Eine Zeile unter den Absätzen. Leer = keine Schlusszeile.',
          'One line under the paragraphs. Empty = no closing line.',
        ),
      }),
      copyText({
        name: 'storyTraining',
        label: label('Ausbildung', 'Training'),
        maxLength: 300,
        multiline: true,
        defaultValue: D.about.storyTraining,
      }),
      {
        name: 'storyFacts',
        type: 'array',
        label: label('Liudmyla in Zahlen', 'Liudmyla in numbers'),
        labels: { singular: label('Eintrag', 'Fact'), plural: label('Einträge', 'Facts') },
        maxRows: 4,
        defaultValue: () => D.about.storyFacts.map((fact) => ({ ...fact })),
        admin: {
          description: label(
            'Die Spalte neben dem Text. Ohne Einträge erscheinen die Standardangaben.',
            'The column beside the text. With no entries, the default facts are shown.',
          ),
        },
        fields: [
          {
            type: 'row',
            fields: [
              {
                name: 'value',
                type: 'text',
                label: label('Wert', 'Value'),
                required: true,
                maxLength: 40,
              },
              {
                name: 'label',
                type: 'text',
                label: label('Erläuterung', 'Explanation'),
                required: true,
                maxLength: 120,
              },
            ],
          },
        ],
      },
    ]),
    {
      name: 'travelImages',
      type: 'array',
      label: label('Yoga unterwegs (Bilder)', 'Yoga unterwegs (images)'),
      labels: {
        singular: label('Bild', 'Image'),
        plural: label('Bilder', 'Images'),
      },
      // Exactly four, as the row on the page; an empty list hides the gallery.
      minRows: TRAVEL_IMAGE_COUNT,
      maxRows: TRAVEL_IMAGE_COUNT,
      admin: {
        description: label(
          'Auf der Seite Über uns unter „Yoga unterwegs“: vier Fotos nebeneinander, in dieser Reihenfolge. Zum Tauschen im jeweiligen Eintrag ein anderes Bild wählen oder hochladen. Bitte im Alternativtext des Bildes beschreiben, was das Foto zeigt.',
          'On the About page under “Yoga unterwegs”: four photos side by side, in this order. To swap one, choose or upload another image in its row. Please describe what the photo shows in the image’s alt text.',
        ),
      },
      fields: [
        imageField({ name: 'image', label: label('Bild', 'Image'), tier: 'card', required: true }),
      ],
    },
    section(label('Lebensphilosophie', 'Philosophy'), [
      accentText({
        name: 'philosophy',
        label: label('Zitat', 'Quote'),
        defaultValue: D.about.philosophy,
        maxText: 400,
        maxAccent: 80,
        multiline: true,
      }),
    ]),
    certificateList({
      name: 'certificates',
      label: label('Qualifikationen', 'Qualifications'),
      maxRows: 16,
      description: label(
        'Zertifikate zum Vergrößern. Ohne Einträge wird der Bereich ausgeblendet.',
        'Zoomable certificates. With no entries, the section is hidden.',
      ),
    }),
  ],
}

const training: Tab = {
  name: 'training',
  label: label('Yogaausbildung', 'Teacher training'),
  fields: [
    section(HERO, [
      accentText({
        name: 'heroHeading',
        label: label('Überschrift', 'Heading'),
        defaultValue: D.training.heroHeading,
        maxText: 80,
        maxAccent: 60,
      }),
      copyText({
        name: 'heroLead',
        label: LEAD,
        maxLength: 400,
        multiline: true,
        defaultValue: D.training.heroLead,
      }),
    ]),
    section(label('Professionelle Yogalehrerausbildung', 'Professional teacher training'), [
      copyText({
        name: 'professionalHeading',
        label: label('Überschrift', 'Heading'),
        maxLength: 80,
        defaultValue: D.training.professionalHeading,
      }),
      copyText({
        name: 'professionalTagline',
        label: label('Leitsatz', 'Tagline'),
        maxLength: 200,
        multiline: true,
        defaultValue: D.training.professionalTagline,
        description: label('Leer = kein Leitsatz.', 'Empty = no tagline.'),
      }),
      certificateList({
        name: 'accreditations',
        label: label('Unsere Akkreditierungen', 'Our accreditations'),
        maxRows: 12,
        // The default table name plus "_image_id_media_id_fk" would pass 63 characters.
        dbName: 'page_texts_accreditations',
        description: label(
          'Ohne Einträge wird die Galerie ausgeblendet.',
          'With no entries, the gallery is hidden.',
        ),
      }),
    ]),
    copyText({
      name: 'bilingualText',
      label: label('Text „Zweisprachiger Unterricht“', '"Zweisprachiger Unterricht" text'),
      maxLength: 400,
      multiline: true,
      defaultValue: D.training.bilingualText,
    }),
    copyText({
      name: 'datesText',
      label: label('Text „Ihr Zeitinvestment“', '"Ihr Zeitinvestment" text'),
      maxLength: 300,
      multiline: true,
      defaultValue: D.training.datesText,
    }),
    imageField({
      name: 'certificateImage',
      label: label('Musterzertifikat', 'Sample certificate'),
      tier: 'feature',
      description: label(
        'Im Kasten „Zertifizierung“, zum Vergrößern. Leer = kein Bild.',
        'In the "Zertifizierung" box, zoomable. Empty = no image.',
      ),
    }),
  ],
}

const pricing: Tab = {
  name: 'pricing',
  label: label('Preise', 'Prices'),
  fields: [
    copyText({
      name: 'heroLead',
      label: LEAD,
      maxLength: 300,
      multiline: true,
      defaultValue: D.pricing.heroLead,
    }),
    section(label('So melden Sie sich an', 'How to sign up'), [
      copyText({
        name: 'onlineText',
        label: label('Text „Online anmelden“', '"Online anmelden" text'),
        maxLength: 200,
        multiline: true,
        defaultValue: D.pricing.onlineText,
      }),
      copyText({
        name: 'contractText',
        label: label('Text „Vertrag herunterladen“', '"Vertrag herunterladen" text'),
        maxLength: 200,
        multiline: true,
        defaultValue: D.pricing.contractText,
      }),
    ]),
    imageField({
      name: 'termsImage',
      label: label('Teilnahmebedingungen (Bild)', 'Terms of participation (image)'),
      tier: 'feature',
      description: label(
        'Ganz unten auf der Preisseite. Leer = stattdessen die Teilnahmebedingungen als Text.',
        'At the bottom of the pricing page. Empty = the terms as text instead.',
      ),
    }),
    {
      name: 'terms',
      type: 'richText',
      label: label('Teilnahmebedingungen (Text)', 'Terms of participation (text)'),
      editor: legalTextEditor,
      admin: {
        description: label(
          'Mit Bild: unsichtbar, nur für Screenreader und Suchmaschinen – bitte zum Bild passend halten. Ohne Bild: sichtbar ganz unten auf der Preisseite. Bild und Text leer = der Abschnitt wird ausgeblendet. Absätze mit [eckigen Klammern] bleiben ausgeblendet.',
          'With an image: invisible, for screen readers and search engines only – keep it in line with the image. Without an image: shown at the bottom of the pricing page. Image and text empty = the section is hidden. Paragraphs with [square brackets] stay hidden.',
        ),
      },
    },
  ],
}

const contact: Tab = {
  name: 'contact',
  label: label('Kontakt', 'Contact'),
  fields: [
    copyText({
      name: 'lead',
      label: LEAD,
      maxLength: 300,
      multiline: true,
      defaultValue: D.contact.lead,
    }),
  ],
}

/**
 * The editor's view (docs/PLAN.md "Access & permissions"): she swaps her Kurszeiten schedule, her
 * "Yoga unterwegs" photos and her Teilnahmebedingungen flyer, and nothing else. Every other field
 * is admin only, and every tab without one of her fields is hidden from her, so she sees just the
 * Kurse, Über uns and Preise tabs, each with only its images. Only top-level fields of a tab count.
 */
const EDITOR_FIELDS: ReadonlySet<string> = new Set(['timesImage', 'travelImages', 'termsImage'])

function isEditorField(field: Field): boolean {
  return 'name' in field && EDITOR_FIELDS.has(field.name)
}

function forRoles(tab: Tab): Tab {
  const fields = tab.fields.map((field) => (isEditorField(field) ? field : adminOnly(field)))
  if (tab.fields.some(isEditorField)) return { ...tab, fields }
  return { ...tab, admin: { ...tab.admin, condition: hideFromEditor }, fields }
}

export const PAGE_TEXT_TABS: Tab[] = [
  home,
  courses,
  coursePages,
  about,
  training,
  pricing,
  contact,
].map(forRoles)
