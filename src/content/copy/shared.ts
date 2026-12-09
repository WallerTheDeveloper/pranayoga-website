/**
 * Site-wide copy from the design (Startseite.dc.html shell). German text only; promoting any of it
 * to the admin later means adding a Payload field and changing src/content/copy.ts.
 */
export const sharedCopy = {
  brand: {
    name: 'Prana Yoga Studio Essen',
    logoAlt: 'Prana Yoga Studio Essen – zur Startseite',
    footerLogoAlt: 'Prana Yoga Studio Essen',
  },
  skipLink: 'Zum Inhalt springen',
  /** The first-visit loader's word (Sanskrit). */
  introWord: 'Prana',
  /** Every WhatsApp button opens Liudmyla's personal chat. */
  whatsApp: {
    bookLabel: 'Schreib uns auf WhatsApp',
    // Spoken by screen readers: the link leaves the site. Starts with the visible label, so
    // voice control can use it (WCAG 2.5.3).
    bookAriaLabel: 'Schreib uns auf WhatsApp (öffnet WhatsApp)',
    hint: 'Aktuelle Termine und verfügbare Plätze finden Sie in unserem Online-Buchungssystem EasyWeek. Gerne können Sie uns auch per WhatsApp kontaktieren.',
    personalPrompt: 'Lieber persönlich?',
    emailChip: 'E-Mail schreiben',
  },
  contactBar: {
    callPrefix: 'Rufen Sie uns an:',
  },
  social: {
    instagram: 'Instagram',
    instagramAriaLabel: 'Prana Yoga auf Instagram (öffnet Instagram)',
    facebook: 'Facebook',
    facebookAriaLabel: 'Prana Yoga auf Facebook (öffnet Facebook)',
  },
  nav: {
    mainLabel: 'Hauptmenü',
    mobileLabel: 'Hauptmenü mobil',
    courses: 'Kurse',
    allCoursesLabel: 'Alle Kurse',
    pricing: 'Mitgliedschaft & Preise',
    about: 'Über uns',
    contact: 'Kontakt',
    teacherTraining: 'Yogaausbildungen',
    menu: 'Menü',
    menuDialogLabel: 'Menü',
    closeMenu: 'Menü schließen',
    dropdownHint:
      'Aktuelle Termine und verfügbare Plätze finden Sie in unserem Online-Buchungssystem EasyWeek.',
    dropdownAllCourses: 'Alle Kurse im Überblick',
  },
  mobileBar: {
    label: 'Kontakt',
    book: 'Schreib uns auf WhatsApp',
    call: 'Anrufen',
    callAriaPrefix: 'Anrufen:',
    email: 'E-Mail',
    emailAriaPrefix: 'E-Mail an',
  },
  footer: {
    contactHeading: 'Kontakt',
    whatsApp: 'WhatsApp',
    whatsAppAriaLabel: 'WhatsApp-Chat (öffnet WhatsApp)',
    coursesHeading: 'Kurse',
    studioHeading: 'Studio',
    signup: 'Anmeldeformular',
    legalNotice: 'Impressum',
    privacyPolicy: 'Datenschutzerklärung',
    /** Year is filled in at render time. */
    copyright: (year: number) =>
      `© ${year} Prana Yoga Studio Essen · Yoga Alliance RYS-200 · E-RYT 200 · E-RYT 500 · YACEP`,
    /** The site's maker, in English as sent; only the name is a link. */
    credit: {
      prefix: 'Made by',
      name: 'Intelligent Project',
      href: 'https://intelligent-project.com/',
      ariaLabel: 'Intelligent Project (öffnet intelligent-project.com)',
    },
  },
  breadcrumbs: {
    label: 'Sie sind hier',
    home: 'Startseite',
  },
  /** "Was benötige ich?" on Kurse and "Was Sie mitbringen" on every course page. */
  bringAlong: ['Eigene Yogamatte', 'Bequeme Kleidung', 'Gute Laune'],
} as const
