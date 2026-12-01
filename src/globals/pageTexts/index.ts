import type { GlobalConfig } from 'payload'

import { hiddenFromEditor, isAdmin, publishedOrLoggedIn } from '@/access'
import { globalCacheHooks } from '@/cache/hooks'
import { CACHE_TAGS } from '@/cache/tags'
import { ADMIN_GROUPS, label } from '@/fields/labels'

import { PAGE_TEXT_TABS } from './tabs'

/**
 * Seitentexte: the page texts most likely to change, one tab per page (docs/PLAN.md "Phase 6").
 * Admin only. getPageCopy() lays the published texts over the code copy field by field, so an
 * empty field shows the code copy. Page photos stay in code (COPY_MEDIA).
 */
export const PageTexts: GlobalConfig = {
  slug: 'page-texts',
  label: label('Seitentexte', 'Page texts'),
  admin: {
    group: ADMIN_GROUPS.content,
    hidden: hiddenFromEditor,
    description: label(
      'Texte auf den Seiten der Website, nach Seite geordnet. Ein leeres Textfeld zeigt den Standardtext; eine leere Bilderliste blendet ihren Bereich aus.',
      'Texts on the website, by page. An empty text field shows the default text; an empty image list hides its section.',
    ),
  },
  access: {
    read: publishedOrLoggedIn,
    update: isAdmin,
    readVersions: isAdmin,
  },
  versions: {
    max: 25,
    drafts: { autosave: { interval: 1500 }, schedulePublish: false },
  },
  hooks: globalCacheHooks({ drafts: true, tags: [CACHE_TAGS.pageTexts] }),
  fields: [{ type: 'tabs', tabs: PAGE_TEXT_TABS }],
}
