import {
  ValidationError,
  type FieldHook,
  type PayloadRequest,
  type SanitizedCollectionConfig,
  type TextField,
} from 'payload'

import { hideFromEditor } from '@/access'
import { canResolveSlug, slugify } from '@/lib/validation/slug'

import { label } from './labels'

/**
 * Context flag for a maintenance script that renames a published slug on purpose, together with a
 * 301 in Redirects (docs/PLAN.md "Course URL slugs"). The admin never sets it.
 */
export const ALLOW_SLUG_CHANGE = 'allowSlugChange'

const MISSING_SLUG_MESSAGE = 'Bitte einen Titel eingeben: daraus entsteht das URL-Kürzel.'
const LOCKED_SLUG_MESSAGE =
  'Das URL-Kürzel bleibt nach der ersten Veröffentlichung fest, weil die Adresse schon öffentlich ist.'
const TAKEN_SLUG_MESSAGE = 'Dieses URL-Kürzel hat schon ein anderer Kurs.'

/** A title slug another course already uses gets `-2` … `-20`; past that the unique index reports it. */
const MAX_SUFFIX = 20

function textOf(value: unknown): string | null {
  return typeof value === 'string' ? slugify(value) || null : null
}

interface LockCheck {
  collection: SanitizedCollectionConfig | null
  originalDoc: Record<string, unknown> | undefined
  req: PayloadRequest
}

interface SlugScope {
  collection: SanitizedCollectionConfig | null
  /** The document being saved, left out of the search; none on create. */
  id: number | string | undefined
  req: PayloadRequest
}

function slugError(message: string, { collection, req }: SlugScope): ValidationError {
  return new ValidationError({
    collection: collection?.slug,
    errors: [{ path: 'slug', message }],
    req,
  })
}

/**
 * Another course uses the slug in its main row (published or first saved; the unique index's table)
 * or in its latest draft: a course that has only been autosaved keeps its slug in its versions.
 */
async function isTaken(slug: string, { collection, id, req }: SlugScope): Promise<boolean> {
  if (!collection) return false
  const otherRows = id === undefined ? [] : [{ id: { not_equals: id } }]
  const rows = await req.payload.count({
    collection: collection.slug,
    where: { and: [{ slug: { equals: slug } }, ...otherRows] },
    overrideAccess: true,
    req,
  })
  if (rows.totalDocs > 0) return true
  if (!collection.versions?.drafts) return false
  const otherDrafts = id === undefined ? [] : [{ parent: { not_equals: id } }]
  const drafts = await req.payload.countVersions({
    collection: collection.slug,
    where: {
      and: [{ 'version.slug': { equals: slug } }, { latest: { equals: true } }, ...otherDrafts],
    },
    overrideAccess: true,
    req,
  })
  return drafts.totalDocs > 0
}

/** The title's slug, or `<slug>-2`, `-3` … while another course uses it (e.g. a copy). */
async function freeSlug(base: string | null, scope: SlugScope): Promise<string | null> {
  if (!base) return null
  for (let suffix = 1; suffix <= MAX_SUFFIX; suffix += 1) {
    const candidate = suffix === 1 ? base : `${base}-${suffix}`
    if (!(await isTaken(candidate, scope))) return candidate
  }
  return base
}

/** True while the slug is still the one made from the title (none yet, `<title>` or `<title>-<n>`). */
export function followsTitle(slug: string | null, title: unknown): boolean {
  if (slug === null) return true
  const base = textOf(title)
  if (base === null) return false
  if (slug === base) return true
  const suffix = slug.startsWith(`${base}-`) ? slug.slice(base.length + 1) : ''
  return /^\d+$/.test(suffix) && Number(suffix) >= 2 && Number(suffix) <= MAX_SUFFIX
}

/**
 * Once any version was published, the URL may be live, bookmarked or indexed, so the slug stays,
 * even after unpublishing. Without drafts every saved document is live.
 */
async function wasEverPublished({ collection, originalDoc, req }: LockCheck): Promise<boolean> {
  if (!originalDoc || !collection) return false
  if (!collection.versions?.drafts) return true
  if (originalDoc._status === 'published') return true
  const { totalDocs } = await req.payload.countVersions({
    collection: collection.slug,
    where: {
      and: [{ parent: { equals: originalDoc.id } }, { 'version._status': { equals: 'published' } }],
    },
    req,
  })
  return totalDocs > 0
}

/**
 * The admin autosaves a new document before its title is typed, so "create" is usually an empty
 * draft. Until the first publish the slug therefore follows the title on every save, skipping
 * slugs other courses use (a copy keeps its title at first). A slug typed by hand replaces it and
 * then stays. After the first publish it is fixed. On create an explicit slug (seed, API) wins.
 * Empty means `null`, so untitled drafts never clash on the unique index.
 */
function slugFromTitle(sourceField: string): FieldHook {
  return async ({ operation, value, data, originalDoc, collection, req }) => {
    const requested = textOf(value)
    const title = data?.[sourceField] ?? originalDoc?.[sourceField]
    const id = originalDoc?.id as number | string | undefined
    const scope: SlugScope = { collection, id, req }
    if (operation === 'create') return requested ?? (await freeSlug(textOf(title), scope))
    if (req.context[ALLOW_SLUG_CHANGE] === true && requested) return requested
    const stored = textOf(originalDoc?.slug)
    const typed = requested !== null && requested !== stored
    if (await wasEverPublished({ collection, originalDoc, req })) {
      if (typed) throw slugError(LOCKED_SLUG_MESSAGE, scope)
      return stored
    }
    if (typed) {
      if (await isTaken(requested, scope)) throw slugError(TAKEN_SLUG_MESSAGE, scope)
      return requested
    }
    if (!followsTitle(stored, originalDoc?.[sourceField])) return stored
    return (await freeSlug(textOf(title), scope)) ?? stored
  }
}

/**
 * URL slug, made from the title until the first publish and locked after that (docs/PLAN.md
 * "Course URL slugs"). Admins can type their own until then; editors don't see it. The hook is
 * also the lock: field access can't be used here, because Payload checks it after `beforeValidate`
 * hooks and would throw away the slug the hook made from the title.
 */
export function slugField(sourceField = 'title'): TextField {
  return {
    name: 'slug',
    type: 'text',
    label: label('URL-Kürzel', 'URL slug'),
    unique: true,
    index: true,
    required: true,
    // Replaces the plain required check: the admin validates the form before saving, while the
    // slug is still empty and only the hook will fill it in from the title.
    validate: (value, { siblingData }) =>
      canResolveSlug(value, (siblingData as Record<string, unknown> | undefined)?.[sourceField])
        ? true
        : MISSING_SLUG_MESSAGE,
    hooks: {
      beforeValidate: [slugFromTitle(sourceField)],
      // Instead of Payload's "<slug> - Copy": the copy's first save picks a free slug from its title.
      beforeDuplicate: [() => null],
    },
    admin: {
      position: 'sidebar',
      condition: hideFromEditor,
      description: label(
        'Entsteht beim Speichern aus dem Titel und lässt sich bis zur ersten Veröffentlichung von Hand ändern. Danach bleibt es fest (Teil der Adresse).',
        'Made from the title on save; you can change it by hand until the first publish. Fixed after that (part of the URL).',
      ),
    },
  }
}
