import type { CollectionSlug, Payload } from 'payload'

import { seedCourses, type SeedCourse, type SeedStep } from '../data/courses'
import { seedRedirects, type SeedRedirect } from '../data/redirects'
import { seedReviews } from '../data/reviews'
import { seedPriceGroups, type SeedPriceGroup } from '../data/prices'
import { mediaId, optionalMediaId, SEED_WRITE, type MediaRefs, type SeedContext } from './context'

const PUBLISH = { ...SEED_WRITE, draft: false } as const

/** Id of the first document whose `field` equals `value`, or undefined. */
async function findId(
  payload: Payload,
  collection: CollectionSlug,
  field: string,
  value: string,
): Promise<number | undefined> {
  const result = await payload.find({
    collection,
    where: { [field]: { equals: value } },
    depth: 0,
    limit: 1,
    pagination: false,
    overrideAccess: true,
  })
  const id = result.docs[0]?.id
  return typeof id === 'number' ? id : undefined
}

function stepItems(refs: MediaRefs, items: readonly SeedStep[]) {
  return items.map((item) => ({
    title: item.title,
    text: item.text,
    image: optionalMediaId(refs, item.image),
  }))
}

/** A seed course as Payload data (without its slug). Also used by scripts/content. */
export function courseData(ctx: MediaRefs, course: SeedCourse, order: number) {
  return {
    title: course.title,
    icon: course.icon,
    tagline: course.tagline,
    badge: course.badge ?? { text: null, tone: null },
    cardTeaser: course.cardTeaser,
    cardImage: mediaId(ctx, course.cardImage),
    homeAnnouncement: {
      show: course.announcement !== undefined,
      text: course.announcement ?? null,
    },
    hero: {
      eyebrow: course.hero.eyebrow,
      lead: course.hero.lead,
      audienceLabel: course.hero.audienceLabel,
      image: mediaId(ctx, course.hero.image),
      secondaryImage: optionalMediaId(ctx, course.hero.secondaryImage),
    },
    audience: {
      paragraphs: course.audience.paragraphs.map((text) => ({ text })),
      quote: course.audience.quote ?? null,
    },
    steps: { heading: course.steps.heading, items: stepItems(ctx, course.steps.items) },
    benefits: {
      heading: course.benefits.heading,
      items: stepItems(ctx, course.benefits.items),
      sideImage: optionalMediaId(ctx, course.benefits.sideImage),
    },
    moreInfo: {
      heading: course.moreInfo?.heading ?? null,
      paragraphs: course.moreInfo?.paragraphs.map((text) => ({ text })) ?? [],
    },
    schedule: [],
    faqs: course.faqs.map((faq) => ({ ...faq })),
    order,
    _status: course.status ?? 'published',
  }
}

/** Upserts the courses by slug (unpublished ones as drafts); returns their ids by slug. */
export async function seedCourseDocs(ctx: SeedContext): Promise<Map<string, number>> {
  const ids = new Map<string, number>()
  for (const [index, course] of seedCourses.entries()) {
    const data = courseData(ctx, course, index + 1)
    const existingId = await findId(ctx.payload, 'courses', 'slug', course.slug)
    const doc =
      existingId === undefined
        ? await ctx.payload.create({
            collection: 'courses',
            data: { ...data, slug: course.slug },
            ...PUBLISH,
          })
        : await ctx.payload.update({ collection: 'courses', id: existingId, data, ...PUBLISH })
    ids.set(course.slug, doc.id)
  }
  ctx.payload.logger.info(`Courses: ${ids.size}`)
  return ids
}

/** Course id for a seed block's `courseSlug`; the slug must be one of the seeded courses. */
function linkedCourseId(courseIds: ReadonlyMap<string, number>, slug: string | undefined) {
  if (slug === undefined) return null
  const id = courseIds.get(slug)
  if (id === undefined) throw new Error(`Price block links to an unknown course: ${slug}`)
  return id
}

/** A seed price group as Payload data. Also used by scripts/content. */
export function priceGroupData(
  group: SeedPriceGroup,
  order: number,
  courseIds: ReadonlyMap<string, number>,
) {
  return {
    kicker: group.kicker,
    title: group.title,
    description: group.description ?? null,
    blocks: group.blocks.map(({ courseSlug, ...block }) => ({
      ...block,
      inclusions: block.inclusions?.map((row) => ({ ...row })) ?? [],
      course: linkedCourseId(courseIds, courseSlug),
    })),
    order,
    _status: 'published' as const,
  }
}

/** Upserts price groups by title (or former title). The trial group comes first, so the one-trial rule holds. */
export async function seedPriceGroupDocs(
  ctx: SeedContext,
  courseIds: ReadonlyMap<string, number>,
): Promise<void> {
  for (const [index, group] of seedPriceGroups.entries()) {
    const data = priceGroupData(group, index + 1, courseIds)
    const existingId =
      (await findId(ctx.payload, 'price-groups', 'title', group.title)) ??
      (group.formerTitle === undefined
        ? undefined
        : await findId(ctx.payload, 'price-groups', 'title', group.formerTitle))
    if (existingId === undefined) {
      await ctx.payload.create({ collection: 'price-groups', data, ...PUBLISH })
    } else {
      await ctx.payload.update({ collection: 'price-groups', id: existingId, data, ...PUBLISH })
    }
  }
  ctx.payload.logger.info(`Price groups: ${seedPriceGroups.length}`)
}

/** Upserts reviews by author. */
export async function seedReviewDocs(ctx: SeedContext): Promise<void> {
  for (const [index, review] of seedReviews.entries()) {
    const data = {
      author: review.author,
      text: review.text,
      source: 'Google-Bewertung',
      order: index + 1,
      _status: 'published' as const,
    }
    const existingId = await findId(ctx.payload, 'reviews', 'author', review.author)
    if (existingId === undefined) {
      await ctx.payload.create({ collection: 'reviews', data, ...PUBLISH })
    } else {
      await ctx.payload.update({ collection: 'reviews', id: existingId, data, ...PUBLISH })
    }
  }
  ctx.payload.logger.info(`Reviews: ${seedReviews.length}`)
}

/** Upserts the WordPress 301s by source path, pointing at the seeded courses. */
function redirectTo(redirect: SeedRedirect, courseIds: ReadonlyMap<string, number>) {
  if ('toUrl' in redirect) return { type: 'custom' as const, url: redirect.toUrl }
  const courseId = courseIds.get(redirect.toCourseSlug)
  if (courseId === undefined)
    throw new Error(`Redirect target course missing: ${redirect.toCourseSlug}`)
  return {
    type: 'reference' as const,
    reference: { relationTo: 'courses' as const, value: courseId },
  }
}

export async function seedRedirectDocs(
  ctx: SeedContext,
  courseIds: ReadonlyMap<string, number>,
): Promise<void> {
  for (const redirect of seedRedirects) {
    const data = { from: redirect.from, to: redirectTo(redirect, courseIds) }
    const existingId = await findId(ctx.payload, 'redirects', 'from', redirect.from)
    if (existingId === undefined) {
      await ctx.payload.create({ collection: 'redirects', data, ...SEED_WRITE })
    } else {
      await ctx.payload.update({ collection: 'redirects', id: existingId, data, ...SEED_WRITE })
    }
  }
  ctx.payload.logger.info(`Redirects: ${seedRedirects.length}`)
}

/** Every image file name the seed data points at, for the up-front manifest check. */
export function referencedCourseImages(): string[] {
  return seedCourses.flatMap((course) =>
    [
      course.cardImage,
      course.hero.image,
      course.hero.secondaryImage,
      course.benefits.sideImage,
      ...course.steps.items.map((item) => item.image),
      ...course.benefits.items.map((item) => item.image),
    ].filter((name): name is string => name !== undefined),
  )
}
