import { canonicalJson, isPlainObject, isRichText } from './values'

/** One changed value, by dotted path ("steps.items.1.text"). */
export interface Change {
  path: string
  before: string | number | boolean | undefined
  after: string | number | boolean | undefined
}

type Leaf = string | number | boolean

const RICH_TEXT = 'rich text'

/**
 * Path → value. Empty values (null, undefined, '') count as absent, so Payload's nulls match an
 * omitted key. Row ids are skipped: Payload makes them. Rich text is one value.
 */
export function flatten(value: unknown, prefix = '', into = new Map<string, Leaf>()) {
  if (value === null || value === undefined || value === '') return into
  if (isRichText(value)) {
    into.set(prefix, `${RICH_TEXT} ${canonicalJson(value)}`)
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => flatten(item, join(prefix, String(index)), into))
  } else if (isPlainObject(value)) {
    for (const [key, item] of Object.entries(value)) {
      if (key !== 'id') flatten(item, join(prefix, key), into)
    }
  } else if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    into.set(prefix, value)
  }
  return into
}

function join(prefix: string, key: string): string {
  return prefix ? `${prefix}.${key}` : key
}

/** Every path whose value differs between the two documents, in the order of `after`. */
export function diff(before: unknown, after: unknown): Change[] {
  const old = flatten(before)
  const next = flatten(after)
  const paths = [...new Set([...next.keys(), ...old.keys()])]
  return paths
    .filter((path) => old.get(path) !== next.get(path))
    .map((path) => ({ path, before: old.get(path), after: next.get(path) }))
}

const MAX_TEXT = 70

function show(value: Change['before'], labels: ReadonlyMap<number, string>): string {
  if (value === undefined) return '–'
  if (typeof value === 'number') return labels.get(value) ?? String(value)
  if (typeof value === 'boolean') return String(value)
  if (value.startsWith(`${RICH_TEXT} `)) return RICH_TEXT
  const text = value.length > MAX_TEXT ? `${value.slice(0, MAX_TEXT - 1)}…` : value
  return JSON.stringify(text)
}

/** "  hero.lead: "old" → "new""; placeholder ids show as their label ("[new image x.jpg]"). */
export function formatChanges(
  changes: readonly Change[],
  labels: ReadonlyMap<number, string> = new Map(),
): string[] {
  return changes.map(
    (change) => `  ${change.path}: ${show(change.before, labels)} → ${show(change.after, labels)}`,
  )
}
