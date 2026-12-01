import { isPlainObject, isRichText } from './values'

function isPresent(value: unknown): boolean {
  return value !== null && value !== undefined && value !== ''
}

/**
 * The desired data, with every array row carrying the id of the current row at the same position
 * (at any depth), so Payload updates rows in place instead of replacing them. Keys in
 * `keepCurrent` keep a non-empty current value, e.g. images the admin has swapped since the seed.
 * Returns new objects; neither input is changed.
 */
export function alignRows<T>(
  current: unknown,
  desired: T,
  keepCurrent: ReadonlySet<string> = new Set(),
): T {
  if (Array.isArray(desired)) {
    const rows = Array.isArray(current) ? current : []
    return desired.map((row: unknown, index) => {
      const currentRow: unknown = rows[index]
      const aligned = alignRows(currentRow, row, keepCurrent)
      const id = isPlainObject(currentRow) ? currentRow.id : undefined
      return isPlainObject(aligned) && (typeof id === 'string' || typeof id === 'number')
        ? { ...aligned, id }
        : aligned
    }) as T
  }
  if (isPlainObject(desired) && !isRichText(desired)) {
    const source = isPlainObject(current) ? current : {}
    return Object.fromEntries(
      Object.entries(desired).map(([key, value]) => [
        key,
        keepCurrent.has(key) && isPresent(source[key]) && !isPlainObject(source[key])
          ? source[key]
          : alignRows(source[key], value, keepCurrent),
      ]),
    ) as T
  }
  return desired
}

/**
 * What Payload stores for a PATCH: keys the patch leaves out keep their current value (also
 * inside groups and in rows matched by id); arrays become the patch's rows. Used to show the
 * real outcome in the diff. Returns new objects.
 */
export function applyPatch(current: unknown, patch: unknown): unknown {
  if (Array.isArray(patch)) {
    const rows = Array.isArray(current) ? current : []
    return patch.map((row: unknown) => {
      const id = isPlainObject(row) ? row.id : undefined
      const match =
        id === undefined ? undefined : rows.find((item) => isPlainObject(item) && item.id === id)
      return match === undefined ? row : applyPatch(match, row)
    })
  }
  if (isPlainObject(patch) && !isRichText(patch)) {
    const merged: Record<string, unknown> = isPlainObject(current) ? { ...current } : {}
    for (const [key, value] of Object.entries(patch)) {
      if (value !== undefined) merged[key] = applyPatch(merged[key], value)
    }
    return merged
  }
  return patch
}
