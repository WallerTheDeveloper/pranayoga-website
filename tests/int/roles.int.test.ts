import type { GlobalSlug, Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { RESTORE_FOR_ADMINS_MESSAGE } from '@/access/restore'
import { PRICE_ONLY_MESSAGE } from '@/collections/priceOnlyRule'
import type { PriceGroup } from '@/payload-types'

import {
  adminUser,
  closePayload,
  courseData,
  editorUser,
  getTestPayload,
  jpegFile,
  uploadImage,
  userWithRole,
  wipeCollections,
  type TestUser,
} from './helpers'

/**
 * The two roles (docs/PLAN.md "Access & permissions", Phase 5), through the Local API with access
 * checks on (`overrideAccess: false`), as the admin UI and REST API would run them.
 */

/**
 * A fresh context per call: Payload keeps flags in it (a restore sets `isRestoringVersion`), and a
 * shared object would carry them into later calls.
 */
const quiet = () => ({ context: { disableRevalidate: true } })
const system = () => ({ overrideAccess: true, ...quiet() }) as const

let payload: Payload
let admin: TestUser
let editor: TestUser
let heroImage: number
let group: PriceGroup

/** The price lines of a group (typed optional because their fields carry field access). */
const lines = (doc: Pick<PriceGroup, 'blocks'>) => doc.blocks ?? []

const asUser = (user: TestUser) => ({ overrideAccess: false, user, ...quiet() }) as const

beforeAll(async () => {
  payload = await getTestPayload()
  await wipeCollections(payload)
  heroImage = await uploadImage(payload, 700, 900)
  group = await payload.create({
    collection: 'price-groups',
    data: {
      kicker: 'Mitgliedschaft',
      title: 'Regelmäßig üben',
      description: 'Beschreibung bleibt',
      blocks: [
        { name: '1× pro Woche', badge: 'none', price: 85, unit: 'pro Monat', action: 'signup' },
        { name: '2× pro Woche', badge: 'popular', price: 145, unit: 'pro Monat', action: 'signup' },
      ],
      _status: 'published',
    },
    ...system(),
  })
  await payload.updateGlobal({
    slug: 'teacher-training',
    data: {
      price: 2400,
      deposit: 900,
      membershipDiscount: '20 % Rabatt',
      topics: [{ title: 'Asanas', text: 'Haltungen' }],
      teaser: { heading: 'Yogalehrer werden' },
      _status: 'published',
    },
    ...system(),
  })
})

afterAll(async () => {
  await closePayload(payload)
})

describe('accounts', () => {
  it('makes the very first account an admin and later ones editors by default', async () => {
    await payload.db.deleteMany({ collection: 'users', where: { id: { exists: true } } })
    const first = await payload.create({
      collection: 'users',
      data: { email: 'first@example.test', password: 'first-password-1' },
      overrideAccess: true,
    })
    const second = await payload.create({
      collection: 'users',
      data: { email: 'second@example.test', password: 'second-password-1' },
      overrideAccess: true,
    })
    expect(first.role).toBe('admin')
    expect(second.role).toBe('editor')
    await payload.db.deleteMany({ collection: 'users', where: { id: { exists: true } } })
    admin = await adminUser(payload)
    editor = await editorUser(payload)
  })
})

describe('editor: hidden collections and globals', () => {
  it('cannot create reviews or redirects', async () => {
    await expect(
      payload.create({
        collection: 'reviews',
        data: { author: 'Spam', text: 'Spam' },
        ...asUser(editor),
      }),
    ).rejects.toMatchObject({ status: 403 })
    await expect(
      payload.create({
        collection: 'redirects',
        data: { from: '/alt/', to: { type: 'custom', url: '/kurse/' } },
        ...asUser(editor),
      }),
    ).rejects.toMatchObject({ status: 403 })
  })

  it('cannot change or delete reviews, but the public read stays', async () => {
    const review = await payload.create({
      collection: 'reviews',
      data: { author: 'Gast', text: 'Schön.', _status: 'published' },
      ...system(),
    })
    await expect(
      payload.update({
        collection: 'reviews',
        id: review.id,
        data: { text: 'X' },
        ...asUser(editor),
      }),
    ).rejects.toMatchObject({ status: 403 })
    await expect(
      payload.delete({ collection: 'reviews', id: review.id, ...asUser(editor) }),
    ).rejects.toMatchObject({ status: 403 })
    const visible = await payload.find({ collection: 'reviews', overrideAccess: false })
    expect(visible.docs.map((doc) => doc.id)).toContain(review.id)
  })

  it('cannot upload downloads', async () => {
    await expect(
      payload.create({
        collection: 'downloads',
        data: { title: 'Vertrag' },
        file: { ...(await jpegFile(10, 10)), mimetype: 'application/pdf', name: 'x.pdf' },
        ...asUser(editor),
      }),
    ).rejects.toMatchObject({ status: 403 })
  })

  it('cannot read redirects', async () => {
    await expect(
      payload.find({ collection: 'redirects', ...asUser(editor) }),
    ).rejects.toMatchObject({ status: 403 })
  })

  const hiddenGlobals: readonly GlobalSlug[] = [
    'business-settings',
    'legal-notice',
    'page-texts',
    'privacy-policy',
    'technical-settings',
  ]

  it.each(hiddenGlobals)('cannot update %s', async (slug) => {
    await expect(payload.updateGlobal({ slug, data: {}, ...asUser(editor) })).rejects.toMatchObject(
      {
        status: 403,
      },
    )
  })

  it('admins can update the same globals', async () => {
    await expect(
      payload.updateGlobal({ slug: 'legal-notice', data: {}, draft: true, ...asUser(admin) }),
    ).resolves.toBeDefined()
  })
})

describe('editor: users', () => {
  it('sees only her own account', async () => {
    const result = await payload.find({ collection: 'users', ...asUser(editor) })
    expect(result.docs.map((doc) => doc.email)).toEqual([editor.email])
    const all = await payload.find({ collection: 'users', ...asUser(admin) })
    expect(all.totalDocs).toBe(2)
  })

  it('changes her name but never her role', async () => {
    const updated = await payload.update({
      collection: 'users',
      id: editor.id,
      data: { name: 'Liudmyla', role: 'admin' },
      ...asUser(editor),
    })
    expect(updated.name).toBe('Liudmyla')
    expect(updated.role).toBe('editor')
  })

  it('cannot change, create or delete other accounts', async () => {
    await expect(
      payload.update({ collection: 'users', id: admin.id, data: { name: 'X' }, ...asUser(editor) }),
    ).rejects.toMatchObject({ status: expect.any(Number) })
    await expect(
      payload.create({
        collection: 'users',
        data: { email: 'neu@example.test', password: 'neu-password-123' },
        ...asUser(editor),
      }),
    ).rejects.toMatchObject({ status: 403 })
    await expect(
      payload.delete({ collection: 'users', id: admin.id, ...asUser(editor) }),
    ).rejects.toMatchObject({ status: 403 })
    const stored = await payload.findByID({ collection: 'users', id: admin.id, ...system() })
    expect(stored.name ?? null).toBeNull()
  })
})

describe('editor: courses and media', () => {
  it('creates, publishes and unpublishes courses but cannot delete them', async () => {
    const course = await payload.create({
      collection: 'courses',
      data: { ...courseData('editor-course', heroImage), _status: 'published' },
      ...asUser(editor),
    })
    expect(course._status).toBe('published')
    const unpublished = await payload.update({
      collection: 'courses',
      id: course.id,
      data: { _status: 'draft' },
      ...asUser(editor),
    })
    expect(unpublished._status).toBe('draft')
    await expect(
      payload.delete({ collection: 'courses', id: course.id, ...asUser(editor) }),
    ).rejects.toMatchObject({ status: 403 })
    await expect(
      payload.delete({ collection: 'courses', id: course.id, ...asUser(admin) }),
    ).resolves.toBeDefined()
  })

  it('gets a slug from the title for a new course, as in the admin (slug hidden from her)', async () => {
    const draft = await payload.create({
      collection: 'courses',
      data: {},
      draft: true,
      ...asUser(editor),
    })
    const typed = await payload.update({
      collection: 'courses',
      id: draft.id,
      data: { title: 'Abendkurs Editor' },
      draft: true,
      autosave: true,
      ...asUser(editor),
    })
    expect(typed.slug).toBe('abendkurs-editor')
    const copy = await payload.duplicate({
      collection: 'courses',
      id: draft.id,
      draft: true,
      ...asUser(editor),
    })
    expect(copy.slug).not.toBe('abendkurs-editor')
    for (const id of [draft.id, copy.id]) {
      await payload.delete({ collection: 'courses', id, ...asUser(admin) })
    }
  })

  it('uploads and edits images but cannot delete them', async () => {
    const image = await payload.create({
      collection: 'media',
      data: { alt: 'Neues Bild' },
      file: await jpegFile(800, 600, 'editor-upload.jpg'),
      ...asUser(editor),
    })
    const renamed = await payload.update({
      collection: 'media',
      id: image.id,
      data: { alt: 'Anderer Text' },
      ...asUser(editor),
    })
    expect(renamed.alt).toBe('Anderer Text')
    await expect(
      payload.delete({ collection: 'media', id: image.id, ...asUser(editor) }),
    ).rejects.toMatchObject({ status: 403 })
    await expect(
      payload.delete({ collection: 'media', id: image.id, ...asUser(admin) }),
    ).resolves.toBeDefined()
  })
})

describe('editor: price groups (amounts only)', () => {
  const blocksWith = (prices: readonly number[]) =>
    lines(group).map((block, index) => ({ ...block, price: prices[index] }))

  it('changes and publishes amounts', async () => {
    const updated = await payload.update({
      collection: 'price-groups',
      id: group.id,
      data: { blocks: blocksWith([90, 150]), _status: 'published' },
      ...asUser(editor),
    })
    expect(lines(updated).map((block) => block.price)).toEqual([90, 150])
    expect(lines(updated).map((block) => block.name)).toEqual(['1× pro Woche', '2× pro Woche'])
  })

  it('autosaves a draft and publishes it with the whole stored document, as the admin does', async () => {
    const stored = await payload.findByID({
      collection: 'price-groups',
      id: group.id,
      depth: 0,
      draft: true,
      ...asUser(editor),
    })
    const changed = lines(stored).map((block, index) => ({ ...block, price: 120 + index }))
    const draft = await payload.update({
      collection: 'price-groups',
      id: group.id,
      data: { ...stored, blocks: changed },
      draft: true,
      autosave: true,
      ...asUser(editor),
    })
    expect(lines(draft).map((block) => block.price)).toEqual([120, 121])
    const published = await payload.update({
      collection: 'price-groups',
      id: group.id,
      data: { ...draft, _status: 'published' },
      ...asUser(editor),
    })
    expect(published._status).toBe('published')
    expect(lines(published).map((block) => block.price)).toEqual([120, 121])
  })

  it('keeps hidden values, including required ones, when only id and amount are sent', async () => {
    const updated = await payload.update({
      collection: 'price-groups',
      id: group.id,
      data: {
        blocks: lines(group).map((block, index) => ({ id: block.id, price: 100 + index })),
      },
      ...asUser(editor),
    })
    expect(updated).toMatchObject({
      kicker: 'Mitgliedschaft',
      title: 'Regelmäßig üben',
      description: 'Beschreibung bleibt',
    })
    expect(lines(updated)).toEqual([
      expect.objectContaining({ name: '1× pro Woche', unit: 'pro Monat', price: 100 }),
      expect.objectContaining({ name: '2× pro Woche', badge: 'popular', price: 101 }),
    ])
  })

  it('ignores changes to anything but the amount', async () => {
    const updated = await payload.update({
      collection: 'price-groups',
      id: group.id,
      data: {
        title: 'Umbenannt',
        blocks: lines(group).map((block) => ({ ...block, name: 'Umbenannt', isTrial: true })),
      },
      ...asUser(editor),
    })
    expect(updated.title).toBe('Regelmäßig üben')
    expect(lines(updated).map((block) => block.name)).toEqual(['1× pro Woche', '2× pro Woche'])
    expect(lines(updated).some((block) => block.isTrial)).toBe(false)
  })

  it.each([
    ['adds a line', () => [...lines(group), { name: 'Neu', badge: 'none', action: 'signup' }]],
    ['removes a line', () => lines(group).slice(0, 1)],
    ['reorders the lines', () => [...lines(group)].reverse()],
  ] as const)('refuses when she %s', async (_case, blocks) => {
    await expect(
      payload.update({
        collection: 'price-groups',
        id: group.id,
        data: { blocks: blocks() as PriceGroup['blocks'] },
        ...asUser(editor),
      }),
    ).rejects.toMatchObject({
      status: 400,
      data: { errors: [expect.objectContaining({ path: 'blocks', message: PRICE_ONLY_MESSAGE })] },
    })
  })

  it('admins still add lines', async () => {
    const updated = await payload.update({
      collection: 'price-groups',
      id: group.id,
      data: { blocks: [...lines(group), { name: 'Neu', badge: 'none', action: 'whatsapp' }] },
      ...asUser(admin),
    })
    expect(lines(updated)).toHaveLength(3)
    group = await payload.update({
      collection: 'price-groups',
      id: group.id,
      data: { blocks: lines(updated).slice(0, 2) },
      ...asUser(admin),
    })
  })

  it('cannot create or delete price groups', async () => {
    await expect(
      payload.create({
        collection: 'price-groups',
        data: { kicker: 'X', title: 'Y', blocks: [{ name: 'Z', badge: 'none', action: 'signup' }] },
        ...asUser(editor),
      }),
    ).rejects.toMatchObject({ status: 403 })
    await expect(
      payload.delete({ collection: 'price-groups', id: group.id, ...asUser(editor) }),
    ).rejects.toMatchObject({ status: 403 })
  })

  it('cannot restore an old version; admins can', async () => {
    const { docs } = await payload.findVersions({
      collection: 'price-groups',
      where: { parent: { equals: group.id } },
      sort: 'createdAt',
      limit: 1,
      ...system(),
    })
    const oldest = docs[0]!
    await expect(
      payload.restoreVersion({ collection: 'price-groups', id: oldest.id, ...asUser(editor) }),
    ).rejects.toMatchObject({ status: 403, message: RESTORE_FOR_ADMINS_MESSAGE })
    await expect(
      payload.restoreVersion({ collection: 'price-groups', id: oldest.id, ...asUser(admin) }),
    ).resolves.toBeDefined()
  })
})

describe('editor: teacher training', () => {
  it('changes price, deposit and membership line', async () => {
    const updated = await payload.updateGlobal({
      slug: 'teacher-training',
      data: { price: 2500, deposit: 1000, membershipDiscount: '160 €', _status: 'published' },
      ...asUser(editor),
    })
    expect(updated).toMatchObject({ price: 2500, deposit: 1000, membershipDiscount: '160 €' })
  })

  it('autosaves a draft that visitors never see', async () => {
    await payload.updateGlobal({
      slug: 'teacher-training',
      data: { price: 2700 },
      draft: true,
      ...asUser(editor),
    })
    const live = await payload.findGlobal({ slug: 'teacher-training', overrideAccess: false })
    expect(live.price).toBe(2500)
    const draft = await payload.findGlobal({
      slug: 'teacher-training',
      draft: true,
      ...asUser(editor),
    })
    expect(draft.price).toBe(2700)
  })

  it('keeps every other field, including the required teaser heading', async () => {
    const before = await payload.findGlobal({ slug: 'teacher-training', ...system() })
    const updated = await payload.updateGlobal({
      slug: 'teacher-training',
      data: {
        topics: [],
        certification: 'Geändert',
        teaser: { heading: '' },
        price: 2600,
      },
      ...asUser(editor),
    })
    expect(updated.price).toBe(2600)
    expect(updated.topics).toEqual([expect.objectContaining({ title: 'Asanas' })])
    expect(updated.certification).toBe(before.certification)
    expect(updated.teaser?.heading).toBe('Yogalehrer werden')
  })

  it('cannot restore an old version', async () => {
    const { docs } = await payload.findGlobalVersions({
      slug: 'teacher-training',
      sort: 'createdAt',
      limit: 1,
      ...system(),
    })
    await expect(
      payload.restoreGlobalVersion({
        slug: 'teacher-training',
        id: docs[0]!.id,
        ...asUser(editor),
      }),
    ).rejects.toMatchObject({ status: 403 })
  })
})

describe('last admin guard', () => {
  it('refuses to demote or delete the last admin', async () => {
    await expect(
      payload.update({
        collection: 'users',
        id: admin.id,
        data: { role: 'editor' },
        ...asUser(admin),
      }),
    ).rejects.toMatchObject({
      status: 400,
      data: { errors: [expect.objectContaining({ path: 'role' })] },
    })
    await expect(
      payload.delete({ collection: 'users', id: admin.id, ...asUser(admin) }),
    ).rejects.toThrow(/letzte Administrator/)
  })

  it('allows it once a second admin exists', async () => {
    const second = await userWithRole(
      payload,
      'admin',
      'int-admin-2@example.test',
      'second-admin-pw-1',
    )
    const demoted = await payload.update({
      collection: 'users',
      id: second.id,
      data: { role: 'editor' },
      ...asUser(admin),
    })
    expect(demoted.role).toBe('editor')
    await expect(
      payload.delete({ collection: 'users', id: second.id, ...asUser(admin) }),
    ).resolves.toBeDefined()
  })
})
