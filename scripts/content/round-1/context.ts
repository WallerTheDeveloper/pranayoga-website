import type { ApiClient, Query } from '../lib/api'
import { diff, formatChanges, type Change } from '../lib/diff'
import { applyPatch } from '../lib/rows'
import { pick } from '../lib/values'

/** What every step gets: the API, the mode, the output and ids that only exist after writes. */
export interface StepContext {
  readonly client: ApiClient
  readonly dryRun: boolean
  readonly log: (line: string) => void
  /** Media ids by seed file name; filled by the media step. */
  readonly mediaIds: Map<string, number>
  /** Course ids by slug; filled by the course step. */
  readonly courseIds: Map<string, number>
  /** Stand-in ids for documents a dry run did not create, with what they stand for. */
  readonly placeholders: Map<number, string>
  readonly summary: { changed: number; unchanged: number; warnings: number }
}

export function createContext(client: ApiClient, dryRun: boolean, log: (line: string) => void) {
  const context: StepContext = {
    client,
    dryRun,
    log,
    mediaIds: new Map(),
    courseIds: new Map(),
    placeholders: new Map(),
    summary: { changed: 0, unchanged: 0, warnings: 0 },
  }
  return context
}

/** A negative id for something a dry run would create; diffs print its label. */
export function placeholder(ctx: StepContext, label: string): number {
  const id = -(ctx.placeholders.size + 1)
  ctx.placeholders.set(id, `[${label}]`)
  return id
}

export function warn(ctx: StepContext, message: string): void {
  ctx.summary.warnings += 1
  ctx.log(`  ! ${message}`)
}

/** The changes a patch makes to a document, as Payload merges it (only the keys it sets). */
export function changesOf(current: unknown, patch: Record<string, unknown>): Change[] {
  const before = pick(current, Object.keys(patch))
  return diff(before, applyPatch(before, patch))
}

/** Prints a document's changes; true when there are any, so the caller writes. */
export function report(ctx: StepContext, title: string, changes: readonly Change[]): boolean {
  if (changes.length === 0) {
    ctx.summary.unchanged += 1
    ctx.log(`= ${title}: unchanged`)
    return false
  }
  ctx.summary.changed += 1
  ctx.log(`~ ${title}: ${changes.length} change${changes.length === 1 ? '' : 's'}`)
  for (const line of formatChanges(changes, ctx.placeholders)) ctx.log(line)
  return true
}

export interface FindResult<T> {
  docs: T[]
}

/** The first document whose `field` equals `value` (published version), or undefined. */
export async function findOne<T>(
  ctx: StepContext,
  collection: string,
  field: string,
  value: string,
): Promise<T | undefined> {
  const query: Query = {
    [`where[${field}][equals]`]: value,
    depth: 0,
    limit: 1,
    draft: false,
  }
  const result = await ctx.client.get<FindResult<T>>(`/api/${collection}`, query)
  return result.docs[0]
}

/**
 * Warns when a document has a draft newer than its published version: the update starts from the
 * published one, so the draft's edits would be superseded (they stay in the version history).
 */
export async function warnIfNewerDraft(
  ctx: StepContext,
  path: string,
  published: { updatedAt?: string | null },
  title: string,
): Promise<void> {
  const latest = await ctx.client.get<{ updatedAt?: string | null; _status?: string | null }>(
    path,
    { depth: 0, draft: true },
  )
  if (
    latest._status === 'draft' &&
    latest.updatedAt &&
    published.updatedAt &&
    Date.parse(latest.updatedAt) > Date.parse(published.updatedAt)
  ) {
    warn(ctx, `${title} has an unpublished draft (${latest.updatedAt}); this update replaces it`)
  }
}
