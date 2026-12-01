import type { Course } from '@/payload-types'

import { seedCourses } from '../../../seed/data/courses'
import { courseData } from '../../../seed/steps/content'
import { alignRows } from '../lib/rows'
import { omit } from '../lib/values'
import {
  changesOf,
  findOne,
  placeholder,
  report,
  warnIfNewerDraft,
  type StepContext,
} from './context'

/** Images the admin may have swapped since the seed: a set one stays. */
const KEEP_CURRENT = new Set(['image', 'secondaryImage', 'sideImage', 'cardImage'])

/** Fields the round leaves alone: course times are kept up to date in the admin. */
const UNTOUCHED = ['schedule'] as const

type CourseData = ReturnType<typeof courseData>

/** The update for an existing course: the seed's texts, its current row ids and images. */
export function coursePatch(current: unknown, desired: CourseData): Record<string, unknown> {
  return alignRows(current, omit(desired, UNTOUCHED), KEEP_CURRENT)
}

const WRITE = { depth: 0, draft: false } as const

/**
 * Brings every seed course to its round-1 state in seed order (which is the site order):
 * existing ones by slug, new ones created, unpublished ones set to draft. Fills `ctx.courseIds`.
 */
export async function updateCourses(ctx: StepContext): Promise<void> {
  for (const [index, course] of seedCourses.entries()) {
    const title = `course ${course.slug}`
    const desired = courseData(ctx, course, index + 1)
    const current = await findOne<Course>(ctx, 'courses', 'slug', course.slug)

    if (!current) {
      ctx.summary.changed += 1
      ctx.log(`+ ${title}: create "${course.title}" (${desired._status})`)
      if (ctx.dryRun) {
        ctx.courseIds.set(course.slug, placeholder(ctx, `new course ${course.slug}`))
        continue
      }
      const { doc } = await ctx.client.send<{ doc: Course }>(
        'POST',
        '/api/courses',
        { ...desired, slug: course.slug },
        WRITE,
      )
      ctx.courseIds.set(course.slug, doc.id)
      continue
    }

    ctx.courseIds.set(course.slug, current.id)
    await warnIfNewerDraft(ctx, `/api/courses/${current.id}`, current, title)
    const patch = coursePatch(current, desired)
    if (report(ctx, title, changesOf(current, patch)) && !ctx.dryRun) {
      await ctx.client.send('PATCH', `/api/courses/${current.id}`, patch, WRITE)
    }
  }
}
