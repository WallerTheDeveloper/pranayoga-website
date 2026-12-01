import type { BusinessSetting, PageText, PrivacyPolicy, TeacherTraining } from '@/payload-types'

import { seedBusinessSettings } from '../../../seed/data/settings'
import { pageTextsData } from '../../../seed/steps/pageTexts'
import { teacherTrainingData } from '../../../seed/steps/teacherTraining'
import { replaceInText } from '../lib/richText'
import { alignRows } from '../lib/rows'
import { canonicalJson, omit } from '../lib/values'
import { changesOf, report, warn, warnIfNewerDraft, type StepContext } from './context'

const WRITE = { depth: 0, draft: false } as const

/** Reads a global (published version), applies `build` and publishes the result if it differs. */
async function updateGlobal<T extends { updatedAt?: string | null }>(
  ctx: StepContext,
  slug: string,
  build: (current: T) => Record<string, unknown>,
): Promise<void> {
  const path = `/api/globals/${slug}`
  const current = await ctx.client.get<T>(path, { depth: 0, draft: false })
  await warnIfNewerDraft(ctx, path, current, `global ${slug}`)
  const patch = build(current)
  if (report(ctx, `global ${slug}`, changesOf(current, patch)) && !ctx.dryRun) {
    await ctx.client.send('POST', path, { ...patch, _status: 'published' }, WRITE)
  }
}

/**
 * Yogaausbildung: costs, topics, requirements, certification, teaser, curriculum and flyer image.
 * The start and end month stay as the admin set them.
 */
export function teacherTrainingPatch(current: unknown, ctx: StepContext): Record<string, unknown> {
  const desired = omit(teacherTrainingData(ctx), ['startMonth', 'endMonth', '_status'])
  return alignRows(current, desired)
}

/**
 * Seitentexte: every text back to the code copy (round 1 changed most of them, and the stored
 * values are the defaults of their first save), plus the image lists. Alt texts set in the admin
 * stay.
 */
export function pageTextsPatch(current: unknown, ctx: StepContext): Record<string, unknown> {
  return alignRows(current, pageTextsData(ctx), new Set(['alt']))
}

/** The personal WhatsApp chat and EasyWeek links; the other business details stay. */
export function businessSettingsPatch(current: BusinessSetting): Record<string, unknown> {
  return {
    whatsApp: { ...current.whatsApp, ...seedBusinessSettings.whatsApp },
    booking: { ...current.booking, ...seedBusinessSettings.booking },
  }
}

/** The privacy policy outline's old "WhatsApp-Gruppe" heading (no group any more). */
export function privacyPolicyPatch(current: PrivacyPolicy): Record<string, unknown> {
  return { content: replaceInText(current.content, 'WhatsApp-Gruppe', 'WhatsApp') }
}

export async function updateGlobals(ctx: StepContext): Promise<void> {
  await updateGlobal<TeacherTraining>(ctx, 'teacher-training', (current) =>
    teacherTrainingPatch(current, ctx),
  )
  await updateGlobal<PageText>(ctx, 'page-texts', (current) => pageTextsPatch(current, ctx))
  await updateGlobal<BusinessSetting>(ctx, 'business-settings', businessSettingsPatch)
  await updateGlobal<PrivacyPolicy>(ctx, 'privacy-policy', (current) => {
    const patch = privacyPolicyPatch(current)
    // The replacement works per text node: wording split by formatting needs the admin.
    if (canonicalJson(patch.content).includes('WhatsApp-Gruppe')) {
      warn(ctx, 'privacy-policy still says "WhatsApp-Gruppe": change it in the admin')
    }
    return patch
  })
}
