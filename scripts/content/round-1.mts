/**
 * Content update round 1 (docs/PLAN.md, phase 8): brings a running site's database to the
 * client's round-1 texts, prices and images over the REST API. The values come from the seed
 * data and the copy modules, so seed and live site cannot drift. Idempotent: a second run finds
 * nothing to change. `--dry-run` prints the plan and writes nothing. See docs/DEPLOY.md.
 */
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { referencedCourseImages } from '../../seed/steps/content'
import { pageTextImages } from '../../seed/data/pageTexts'
import { SEED_CURRICULUM_IMAGE, SEED_FLYER_IMAGE } from '../../seed/data/teacherTraining'
import { createApiClient } from './lib/api'
import { parseOptions, USAGE } from './lib/options'
import { createContext } from './round-1/context'
import { updateCourses } from './round-1/courses'
import { updateDownloads } from './round-1/downloads'
import { updateGlobals } from './round-1/globals'
import { ensureMedia } from './round-1/media'
import { updatePriceGroups } from './round-1/prices'
import { updateRedirects } from './round-1/redirects'
import { makeClientEditor } from './round-1/users'

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const seedDir = path.join(projectDir, 'seed')

function log(line: string): void {
  process.stdout.write(`${line}\n`)
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/** Runs one step; a failure names it (the steps before it are done, and a rerun is safe). */
async function step(name: string, run: () => Promise<void>): Promise<void> {
  try {
    await run()
  } catch (error: unknown) {
    throw new Error(`Step "${name}" failed: ${messageOf(error)}`, { cause: error })
  }
}

async function main(): Promise<void> {
  const options = parseOptions(process.argv.slice(2), process.env)
  if (options === 'help') {
    log(USAGE)
    return
  }
  const client = createApiClient({ baseUrl: options.baseUrl, basicAuth: options.basicAuth })
  log(`${options.dryRun ? 'Dry run against' : 'Updating'} ${options.baseUrl}`)
  await client.login(options.adminEmail, options.adminPassword)

  const ctx = createContext(client, options.dryRun, log)
  await step('media', () =>
    ensureMedia(ctx, seedDir, [
      ...referencedCourseImages(),
      ...pageTextImages(),
      SEED_CURRICULUM_IMAGE,
      SEED_FLYER_IMAGE,
    ]),
  )
  await step('courses', () => updateCourses(ctx))
  await step('price groups', () => updatePriceGroups(ctx))
  await step('globals', () => updateGlobals(ctx))
  await step('downloads', () =>
    updateDownloads(ctx, path.join(seedDir, 'downloads', 'prana-yoga-vertrag.pdf')),
  )
  await step('redirects', () => updateRedirects(ctx))
  await step('client account', () => makeClientEditor(ctx, options.clientEmail, options.adminEmail))

  const { changed, unchanged, warnings } = ctx.summary
  log(
    `\n${options.dryRun ? 'Would change' : 'Changed'}: ${changed}, unchanged: ${unchanged}, warnings: ${warnings}`,
  )
  if (options.dryRun && changed > 0) log('Nothing was written. Run again without --dry-run.')
}

main().catch((error: unknown) => {
  process.stderr.write(`${messageOf(error)}\n`)
  process.exitCode = 1
})
