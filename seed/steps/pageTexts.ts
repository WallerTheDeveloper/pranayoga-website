import { pageTextDefaultsData, type PageTextData } from '@/globals/pageTexts/defaults'

import {
  SEED_ACCREDITATIONS,
  SEED_CERTIFICATES,
  SEED_COURSE_SCHEDULE_IMAGE,
  SEED_PRICING_TERMS_IMAGE,
  SEED_SAMPLE_CERTIFICATE,
  SEED_SEALS,
  SEED_TRAVEL_IMAGES,
  seedPricingTerms,
  type SeedCertificate,
} from '../data/pageTexts'
import { mediaId, SEED_WRITE, type MediaRefs, type SeedContext } from './context'

const PUBLISH = { ...SEED_WRITE, draft: false } as const

function captionedImages(ctx: MediaRefs, images: readonly SeedCertificate[]) {
  return images.map((image) => ({
    image: mediaId(ctx, image.file),
    caption: image.caption,
    alt: null,
  }))
}

/**
 * The whole Seitentexte global: every text at its default (the code copy), so a re-run resets
 * admin edits like the rest of the seed, plus the seals, certificates, accreditations, sample
 * certificate, Teilnahmebedingungen, the weekly schedule on Kurse and the Yoga unterwegs photos.
 */
export function pageTextsData(ctx: MediaRefs): PageTextData {
  const base = pageTextDefaultsData()
  return {
    ...base,
    home: {
      ...base.home,
      seals: SEED_SEALS.map((seal) => ({
        image: mediaId(ctx, seal.file),
        title: seal.title,
        issuer: seal.issuer,
      })),
    },
    courses: { ...base.courses, timesImage: mediaId(ctx, SEED_COURSE_SCHEDULE_IMAGE) },
    about: {
      ...base.about,
      travelImages: SEED_TRAVEL_IMAGES.map((file) => ({ image: mediaId(ctx, file) })),
      certificates: captionedImages(ctx, SEED_CERTIFICATES),
    },
    training: {
      ...base.training,
      accreditations: captionedImages(ctx, SEED_ACCREDITATIONS),
      certificateImage: mediaId(ctx, SEED_SAMPLE_CERTIFICATE),
    },
    pricing: {
      ...base.pricing,
      termsImage: mediaId(ctx, SEED_PRICING_TERMS_IMAGE),
      terms: seedPricingTerms(),
    },
  }
}

export async function seedPageTexts(ctx: SeedContext): Promise<void> {
  await ctx.payload.updateGlobal({
    slug: 'page-texts',
    data: { ...pageTextsData(ctx), _status: 'published' },
    ...PUBLISH,
  })
  ctx.payload.logger.info('Global: page-texts')
}
