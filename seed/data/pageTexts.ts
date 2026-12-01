/**
 * Seitentexte images from the design (Startseite.dc.html seals, Ueber-uns.dc.html certificates).
 * The texts themselves are the global's defaults (src/globals/pageTexts/defaults.ts), which are
 * the code copy. Files are in seed/images and listed in the manifest.
 */

export interface SeedSeal {
  file: string
  title: string
  issuer: string
}

export interface SeedCertificate {
  file: string
  caption: string
}

export const SEED_SEALS: readonly SeedSeal[] = [
  { file: 'seal-e-ryt-200.png', title: 'E-RYT 200', issuer: 'Yoga Alliance' },
  { file: 'seal-e-ryt-500.png', title: 'E-RYT 500', issuer: 'Yoga Alliance' },
  { file: 'seal-yacep.png', title: 'YACEP', issuer: 'Yoga Alliance' },
]

export const SEED_CERTIFICATES: readonly SeedCertificate[] = [
  {
    file: 'certificate-hatha-200.jpg',
    caption: 'Hatha Yoga Teacher Training, 200 Stunden – Arhanta Yoga Ashram, Niederlande',
  },
  {
    file: 'certificate-yin-50.jpg',
    caption: 'Yin Yoga Teacher Training, 50 Stunden – Arhanta Yoga',
  },
  {
    file: 'certificate-prenatal-85.jpg',
    caption: 'Prenatal Yoga Teacher Training, 85 Stunden – Arhanta Yoga',
  },
  {
    file: 'certificate-ukrainian-yoga-alliance.jpg',
    caption: 'Certificate of Appreciation – Ukrainian Yoga Alliance',
  },
  {
    file: 'certificate-introduction-yoga.jpg',
    caption: 'Introduction to Yoga Theory and Practice',
  },
  {
    file: 'certificate-introduction-yoga-ru.jpg',
    caption: 'Einführung in Theorie und Praxis des Yoga (russischsprachiges Zertifikat)',
  },
]

/** Every image the Seitentexte seed uses, for the manifest check. */
export function pageTextImages(): string[] {
  return [...SEED_SEALS.map((seal) => seal.file), ...SEED_CERTIFICATES.map((cert) => cert.file)]
}
