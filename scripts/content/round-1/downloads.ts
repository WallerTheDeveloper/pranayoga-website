import { readFileSync } from 'node:fs'

import type { Download } from '@/payload-types'

import { findOne, report, type StepContext } from './context'

const CONTRACT = { usage: 'membership-contract', title: 'Mitgliedsvertrag' } as const
/** The flyer is an image on the Yogaausbildung page now (phase 7); its PDF entry goes. */
const RETIRED_USAGE = 'teacher-training-flyer'

/**
 * Puts the client's new contract PDF into the "membership-contract" entry (or creates it) and
 * deletes the retired flyer entry. The file is compared by size, so a re-run uploads nothing.
 */
export async function updateDownloads(ctx: StepContext, contractPath: string): Promise<void> {
  const data = readFileSync(contractPath)
  const file = { name: 'prana-yoga-vertrag.pdf', type: 'application/pdf', data }
  const contract = await findOne<Download>(ctx, 'downloads', 'usage', CONTRACT.usage)

  if (!contract) {
    ctx.summary.changed += 1
    ctx.log(`+ download ${CONTRACT.usage}: create with ${file.name}`)
    if (!ctx.dryRun) await ctx.client.upload('POST', '/api/downloads', file, CONTRACT)
  } else {
    const changes =
      contract.filesize === data.byteLength
        ? []
        : [
            {
              path: 'file',
              before: `${contract.filename ?? '?'} (${contract.filesize ?? '?'} bytes)`,
              after: `${file.name} (${data.byteLength} bytes)`,
            },
          ]
    if (report(ctx, `download ${CONTRACT.usage}`, changes) && !ctx.dryRun) {
      await ctx.client.upload('PATCH', `/api/downloads/${contract.id}`, file, {})
    }
  }

  const retired = await findOne<Download>(ctx, 'downloads', 'usage', RETIRED_USAGE)
  if (retired) {
    ctx.summary.changed += 1
    ctx.log(`- download ${RETIRED_USAGE}: delete "${retired.title}"`)
    if (!ctx.dryRun) await ctx.client.remove(`/api/downloads/${retired.id}`)
  }
}
