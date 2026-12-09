import type { Field, PayloadRequest, SanitizedCollectionConfig } from 'payload'
import { describe, expect, it } from 'vitest'

import {
  hiddenFromEditor,
  hideFromEditor,
  isAdmin,
  isAdminField,
  isAdminOrSelf,
  isAdminUser,
  isLoggedIn,
} from '@/access'
import {
  globalRestoreForAdminsOnly,
  restoreForAdminsOnly,
  RESTORE_FOR_ADMINS_MESSAGE,
} from '@/access/restore'
import {
  lockedPriceGroupKeys,
  PRICE_ONLY_MESSAGE,
  priceOnlyError,
  sameValue,
  type LockedKeys,
  type PriceGroupSnapshot,
} from '@/collections/priceOnlyRule'
import { Media } from '@/collections/Media'
import { adminOnly } from '@/fields/adminOnly'

const admin = { id: 1, role: 'admin', collection: 'users' }
const editor = { id: 2, role: 'editor', collection: 'users' }
const noRole = { id: 3, collection: 'users' }

type AccessArgs = Parameters<typeof isLoggedIn>[0]
type FieldAccessArgs = Parameters<typeof isAdminField>[0]
type ConditionArgs = Parameters<typeof hideFromEditor>[2]

const accessArgs = (user: unknown) => ({ req: { user } as PayloadRequest }) as AccessArgs
const fieldArgs = (user: unknown) => ({ req: { user } as PayloadRequest }) as FieldAccessArgs
const shown = (user: unknown) => hideFromEditor({}, {}, { user } as ConditionArgs)

describe('roles', () => {
  it('knows an admin by role; anything else counts as an editor', () => {
    expect(isAdminUser(admin)).toBe(true)
    expect(isAdminUser(editor)).toBe(false)
    expect(isAdminUser(noRole)).toBe(false)
    expect(isAdminUser(null)).toBe(false)
    expect(isAdminUser('admin')).toBe(false)
  })

  it('lets both roles log in, but only admins pass isAdmin', () => {
    expect(isLoggedIn(accessArgs(editor))).toBe(true)
    expect(isAdmin(accessArgs(admin))).toBe(true)
    expect(isAdmin(accessArgs(editor))).toBe(false)
    expect(isAdmin(accessArgs(null))).toBe(false)
  })

  it('limits an editor to her own account', () => {
    expect(isAdminOrSelf(accessArgs(admin))).toBe(true)
    expect(isAdminOrSelf(accessArgs(editor))).toEqual({ id: { equals: 2 } })
    expect(isAdminOrSelf(accessArgs(null))).toBe(false)
  })

  it('locks admin-only fields for editors', () => {
    expect(isAdminField(fieldArgs(admin))).toBe(true)
    expect(isAdminField(fieldArgs(editor))).toBe(false)
    expect(isAdminField(fieldArgs(null))).toBe(false)
  })

  it('hides admin-only fields from editors but keeps them for scripts without a user', () => {
    expect(shown(admin)).toBe(true)
    expect(shown(editor)).toBe(false)
    expect(shown(noRole)).toBe(false)
    expect(shown(null)).toBe(true)
  })

  it('hides whole collections and globals from editors', () => {
    expect(hiddenFromEditor({ user: admin })).toBe(false)
    expect(hiddenFromEditor({ user: editor })).toBe(true)
    expect(hiddenFromEditor({ user: null })).toBe(true)
  })
})

describe('Bilder (media) for the editor (2026-12-09)', () => {
  it('is hidden from her admin, but stays open to her image fields', () => {
    const hidden = Media.admin?.hidden as (args: { user: unknown }) => boolean
    expect(hidden({ user: editor })).toBe(true)
    expect(hidden({ user: admin })).toBe(false)
    // The pickers inside her image fields still upload and edit through this access.
    expect(Media.access?.create).toBe(isLoggedIn)
    expect(Media.access?.update).toBe(isLoggedIn)
    expect(Media.access?.delete).toBe(isAdmin)
  })
})

describe('adminOnly', () => {
  const conditionOf = (field: Field) =>
    (field.admin as { condition: typeof hideFromEditor }).condition

  it('locks a named field and hides it from editors, keeping its read access', () => {
    const readAccess = () => true
    const field = adminOnly({
      name: 'title',
      type: 'text',
      access: { read: readAccess },
      admin: { description: 'Titel' },
    })
    expect(field.access).toEqual({ read: readAccess, create: isAdminField, update: isAdminField })
    expect(field.admin?.description).toBe('Titel')
    expect(conditionOf(field)({}, {}, { user: editor } as ConditionArgs)).toBe(false)
  })

  it('combines with an existing condition', () => {
    const field = adminOnly({
      name: 'note',
      type: 'text',
      admin: { condition: (data) => data.show === true },
    })
    const condition = conditionOf(field)
    expect(condition({ show: true }, {}, { user: admin } as ConditionArgs)).toBe(true)
    expect(condition({ show: false }, {}, { user: admin } as ConditionArgs)).toBe(false)
    expect(condition({ show: true }, {}, { user: editor } as ConditionArgs)).toBe(false)
  })

  it('hides a row and locks each of its fields', () => {
    const row = adminOnly({
      type: 'row',
      fields: [
        { name: 'a', type: 'text' },
        { name: 'b', type: 'number' },
      ],
    })
    expect(conditionOf(row)({}, {}, { user: editor } as ConditionArgs)).toBe(false)
    for (const child of row.fields) {
      expect((child as { access?: { update?: unknown } }).access?.update).toBe(isAdminField)
    }
  })

  it('only hides other layout fields', () => {
    const ui = adminOnly({ name: '', type: 'ui', admin: { components: {} } } as Field)
    expect('access' in ui).toBe(false)
    expect(conditionOf(ui)).toBe(hideFromEditor)
  })
})

describe('price-only rule', () => {
  const keys: LockedKeys = { group: ['title', 'order'], block: ['name', 'inclusions', 'course'] }
  const lineA = { id: 'a', name: '1×', price: 85, inclusions: [{ id: 'i', text: 'Matte' }] }
  const lineB = { id: 'b', name: '2×', price: 145, inclusions: [], course: 7 }
  const before = { title: 'Regelmäßig üben', order: 1, blocks: [lineA, lineB] }

  it('compares values deeply, with null and undefined both empty', () => {
    expect(sameValue(undefined, null)).toBe(true)
    expect(sameValue({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }], c: null })).toBe(true)
    expect(sameValue([1, 2], [1])).toBe(false)
    expect(sameValue({ a: 1 }, { a: 2 })).toBe(false)
    expect(sameValue('1', 1)).toBe(false)
  })

  it('accepts changed amounts', () => {
    const after = {
      ...before,
      blocks: before.blocks.map((block) => ({ ...block, price: block.price + 5 })),
    }
    expect(priceOnlyError(before, after, keys)).toBeNull()
  })

  it('treats fields that were not sent as unchanged', () => {
    expect(priceOnlyError(before, { blocks: undefined }, keys)).toBeNull()
    expect(priceOnlyError(before, { blocks: [{ id: 'a' }, { id: 'b' }] }, keys)).toBeNull()
  })

  it.each([
    ['a group field', { ...before, title: 'Neu' }],
    ['a line field', { ...before, blocks: [{ ...lineA, name: '3×' }, lineB] }],
    [
      'a nested value',
      {
        ...before,
        blocks: [{ ...lineA, inclusions: [{ id: 'i', text: 'Tee' }] }, lineB],
      },
    ],
    ['a new line', { ...before, blocks: [...before.blocks, { id: 'c', name: '3×' }] }],
    ['a removed line', { ...before, blocks: before.blocks.slice(1) }],
    ['the order', { ...before, blocks: [...before.blocks].reverse() }],
    ['all lines removed', { ...before, blocks: null }],
  ] as const satisfies readonly (readonly [string, PriceGroupSnapshot])[])(
    'refuses %s',
    (_case, after) => {
      expect(priceOnlyError(before, after, keys)).toBe(PRICE_ONLY_MESSAGE)
    },
  )

  it('reads the locked keys from the collection config', () => {
    const collection = {
      flattenedFields: [
        { name: 'title' },
        { name: '_status' },
        { name: 'updatedAt' },
        { name: 'blocks', flattenedFields: [{ name: 'id' }, { name: 'name' }, { name: 'price' }] },
      ],
    } as unknown as Pick<SanitizedCollectionConfig, 'flattenedFields'>
    expect(lockedPriceGroupKeys(collection)).toEqual({ group: ['title'], block: ['name'] })
    expect(lockedPriceGroupKeys({ flattenedFields: [] })).toEqual({ group: [], block: [] })
  })
})

describe('restoring versions', () => {
  type CollectionArgs = Parameters<typeof restoreForAdminsOnly>[0]
  type GlobalArgs = Parameters<typeof globalRestoreForAdminsOnly>[0]
  const run = (operation: string, user: unknown, overrideAccess = false) =>
    restoreForAdminsOnly({
      args: { id: 1 },
      operation,
      overrideAccess,
      req: { user } as PayloadRequest,
    } as unknown as CollectionArgs)

  it('lets admins and system calls restore, and passes other operations through', () => {
    expect(run('restoreVersion', admin)).toEqual({ id: 1 })
    expect(run('restoreVersion', null, true)).toEqual({ id: 1 })
    expect(run('update', editor)).toEqual({ id: 1 })
  })

  it('refuses editors', () => {
    expect(() => run('restoreVersion', editor)).toThrow(RESTORE_FOR_ADMINS_MESSAGE)
    expect(() =>
      globalRestoreForAdminsOnly({
        args: {},
        operation: 'restoreVersion',
        req: { user: editor } as PayloadRequest,
      } as GlobalArgs),
    ).toThrow(RESTORE_FOR_ADMINS_MESSAGE)
    expect(
      globalRestoreForAdminsOnly({
        args: { ok: true },
        operation: 'update',
        req: { user: editor } as PayloadRequest,
      } as GlobalArgs),
    ).toEqual({ ok: true })
  })
})
