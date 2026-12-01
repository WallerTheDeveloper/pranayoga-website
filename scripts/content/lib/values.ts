/** Value helpers shared by the diff and the row alignment. */

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Lexical rich text (`{ root: … }`): compared and shown as one value. */
export function isRichText(value: unknown): value is { root: unknown } {
  return isPlainObject(value) && isPlainObject(value.root)
}

/** JSON with sorted keys, so Postgres jsonb (which reorders keys) compares equal. */
export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`
  if (isPlainObject(value)) {
    const entries = Object.keys(value)
      .filter((key) => value[key] !== undefined)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`)
    return `{${entries.join(',')}}`
  }
  return JSON.stringify(value) ?? 'null'
}

/** The listed keys of a document (absent ones as undefined), to diff only what a patch sets. */
export function pick(source: unknown, keys: readonly string[]): Record<string, unknown> {
  const record = isPlainObject(source) ? source : {}
  return Object.fromEntries(keys.map((key) => [key, record[key]]))
}

/** A copy without the listed top-level keys. */
export function omit<T extends Record<string, unknown>, K extends keyof T>(
  source: T,
  keys: readonly K[],
): Omit<T, K> {
  const skip = new Set<keyof T>(keys)
  return Object.fromEntries(Object.entries(source).filter(([key]) => !skip.has(key))) as Omit<T, K>
}
