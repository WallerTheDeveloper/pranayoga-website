import { CACHE_TAGS } from '@/cache/tags'

import { toPageTexts } from './mappers/pageTexts'
import { READ_OPTIONS, getPayloadClient, readContent } from './source'
import type { PageTextsView } from './types'

/**
 * The Seitentexte global, read once per cache entry for every page that uses it. Its seals and
 * certificates are images, so replacing one clears the entry through the `media` tag too.
 */
export function getPageTexts(): Promise<PageTextsView> {
  return readContent({
    key: ['page-texts'],
    tags: [CACHE_TAGS.pageTexts, CACHE_TAGS.media],
    load: async (mode) => {
      const payload = await getPayloadClient()
      const doc = await payload.findGlobal({
        slug: 'page-texts',
        ...READ_OPTIONS[mode],
        depth: 1,
      })
      return toPageTexts(doc)
    },
  })
}
