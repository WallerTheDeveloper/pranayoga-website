import {
  ValidationError,
  type CollectionBeforeChangeHook,
  type FlattenedField,
  type SanitizedCollectionConfig,
} from 'payload'

import { isAdminUser } from '@/access'

/**
 * The editor changes price amounts only (docs/PLAN.md "Access & permissions"). Field access already
 * keeps every other stored value; this rule also refuses new, removed or reordered lines, and
 * stays as a second line of defence for any field that later misses its lock.
 */

export const PRICE_ONLY_MESSAGE =
  'Sie können nur die Preise ändern. Zeilen hinzufügen, entfernen oder verschieben und alle anderen Angaben übernimmt der Administrator.'

type Row = Readonly<Record<string, unknown>>

export interface PriceGroupSnapshot {
  readonly [key: string]: unknown
  readonly blocks?: readonly Row[] | null
}

export interface LockedKeys {
  /** Group fields the editor can't change. */
  readonly group: readonly string[]
  /** Fields of each price line the editor can't change (everything but the amount). */
  readonly block: readonly string[]
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Deep equality where `undefined` and `null` both mean "empty". */
export function sameValue(a: unknown, b: unknown): boolean {
  const left = a ?? null
  const right = b ?? null
  if (Array.isArray(left) && Array.isArray(right)) {
    return (
      left.length === right.length && left.every((item, index) => sameValue(item, right[index]))
    )
  }
  if (isPlainObject(left) && isPlainObject(right)) {
    const keys = new Set([...Object.keys(left), ...Object.keys(right)])
    return [...keys].every((key) => sameValue(left[key], right[key]))
  }
  return left === right
}

function rowIds(rows: readonly Row[]): string {
  return rows.map((row) => String(row.id ?? '')).join('|')
}

/** `undefined` in `after` means "not sent", so the stored value stays. */
function unchanged(before: Row, after: Row, keys: readonly string[]): boolean {
  return keys.every((key) => after[key] === undefined || sameValue(before[key], after[key]))
}

/** The error for an editor's change from `before` to `after`, or null when only amounts changed. */
export function priceOnlyError(
  before: PriceGroupSnapshot,
  after: PriceGroupSnapshot,
  keys: LockedKeys,
): string | null {
  if (!unchanged(before, after, keys.group)) return PRICE_ONLY_MESSAGE
  const rowsBefore = before.blocks ?? []
  const rowsAfter = after.blocks === undefined ? rowsBefore : (after.blocks ?? [])
  if (rowIds(rowsBefore) !== rowIds(rowsAfter)) return PRICE_ONLY_MESSAGE
  const linesKept = rowsAfter.every((row, index) =>
    unchanged(rowsBefore[index] ?? {}, row, keys.block),
  )
  return linesKept ? null : PRICE_ONLY_MESSAGE
}

const SYSTEM_KEYS = new Set(['id', '_status', 'createdAt', 'updatedAt'])

function dataNames(fields: readonly FlattenedField[], except: readonly string[]): string[] {
  return fields
    .map((field) => field.name)
    .filter((name) => !SYSTEM_KEYS.has(name) && !except.includes(name))
}

/** Every field but `blocks[].price`, read from the config so new fields are covered too. */
export function lockedPriceGroupKeys(
  collection: Pick<SanitizedCollectionConfig, 'flattenedFields'>,
): LockedKeys {
  const blocks = collection.flattenedFields.find((field) => field.name === 'blocks')
  const blockFields = blocks && 'flattenedFields' in blocks ? blocks.flattenedFields : []
  return {
    group: dataNames(collection.flattenedFields, ['blocks']),
    block: dataNames(blockFields, ['price']),
  }
}

export const enforceEditorPriceOnly: CollectionBeforeChangeHook = ({
  collection,
  data,
  operation,
  originalDoc,
  req,
}) => {
  if (operation !== 'update' || !originalDoc || !req.user || isAdminUser(req.user)) return data
  const message = priceOnlyError(originalDoc, data, lockedPriceGroupKeys(collection))
  if (message) {
    throw new ValidationError({
      collection: collection.slug,
      errors: [{ path: 'blocks', message }],
      req,
    })
  }
  return data
}
