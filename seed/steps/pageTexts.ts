import { pageTextDefaultsData, type PageTextData } from '@/globals/pageTexts/defaults'

import { SEED_CERTIFICATES, SEED_SEALS } from '../data/pageTexts'
import { mediaId, SEED_WRITE, type SeedContext } from './context'

const PUBLISH = { ...SEED_WRITE, draft: false } as const

/**
 * The whole Seitentexte global: every text at its default (the code copy), so a re-run resets
 * admin edits like the rest of the seed, plus the design's seals and certificates. Lists the
 * design doesn't fill (accreditations, sample certificate, terms) stay empty.
 */
function pageTextsData(ctx: SeedContext): PageTextData {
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
    about: {
      ...base.about,
      certificates: SEED_CERTIFICATES.map((certificate) => ({
        image: mediaId(ctx, certificate.file),
        caption: certificate.caption,
        alt: null,
      })),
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
