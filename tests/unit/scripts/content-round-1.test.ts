import path from 'node:path'

import { seedCourses } from '../../../seed/data/courses'
import { pageTextImages, SEED_TRAVEL_IMAGES } from '../../../seed/data/pageTexts'
import { seedPriceGroups } from '../../../seed/data/prices'
import { SEED_CURRICULUM_IMAGE, SEED_FLYER_IMAGE } from '../../../seed/data/teacherTraining'
import { courseData, priceGroupData, referencedCourseImages } from '../../../seed/steps/content'
import type { ApiClient, Query } from '../../../scripts/content/lib/api'
import { createContext, warnIfNewerDraft } from '../../../scripts/content/round-1/context'
import { coursePatch, updateCourses } from '../../../scripts/content/round-1/courses'
import { updateDownloads } from '../../../scripts/content/round-1/downloads'
import {
  businessSettingsPatch,
  pageTextsPatch,
  privacyPolicyPatch,
  teacherTrainingPatch,
  updateGlobals,
} from '../../../scripts/content/round-1/globals'
import { ensureMedia } from '../../../scripts/content/round-1/media'
import { matchGroup, updatePriceGroups } from '../../../scripts/content/round-1/prices'
import { redirectTarget, updateRedirects } from '../../../scripts/content/round-1/redirects'
import { makeClientEditor } from '../../../scripts/content/round-1/users'
import { teacherCopy } from '@/content/copy/teacher'

const SEED_DIR = path.resolve(__dirname, '../../../seed')
const CONTRACT = path.join(SEED_DIR, 'downloads', 'prana-yoga-vertrag.pdf')
const PSYCH = 'psychologisches-yoga'

interface Write {
  method: string
  path: string
  body: unknown
}

type Reader = (path: string, query: Query) => unknown

/** A fake API: reads come from `read`, writes are recorded. */
function fakeClient(read: Reader) {
  const writes: Write[] = []
  let nextId = 500
  const client: ApiClient = {
    login: async () => {},
    get: async <T>(p: string, query: Query = {}) => read(p, query) as T,
    send: async <T>(method: string, p: string, body: unknown) => {
      writes.push({ method, path: p, body })
      return { doc: { id: nextId++ } } as T
    },
    upload: async <T>(method: string, p: string, file: { name: string }, data: unknown) => {
      writes.push({ method, path: p, body: { file: file.name, data } })
      return { doc: { id: nextId++, filename: file.name } } as T
    },
    remove: async (p: string) => {
      writes.push({ method: 'DELETE', path: p, body: null })
    },
  }
  return { client, writes }
}

function setup(read: Reader, dryRun = false) {
  const { client, writes } = fakeClient(read)
  const lines: string[] = []
  const ctx = createContext(client, dryRun, (line) => lines.push(line))
  return { ctx, writes, lines }
}

const ALL_IMAGES = [
  ...new Set([
    ...referencedCourseImages(),
    ...pageTextImages(),
    SEED_CURRICULUM_IMAGE,
    SEED_FLYER_IMAGE,
  ]),
]

function fillMedia(ids: Map<string, number>): void {
  ALL_IMAGES.forEach((file, index) => ids.set(file, index + 1))
}

const docs = (items: unknown[]) => ({ docs: items })

describe('course patch', () => {
  it('takes the seed texts and keeps row ids, set images and the course times', () => {
    const refs = { mediaIds: new Map<string, number>() }
    fillMedia(refs.mediaIds)
    const course = seedCourses[0]!
    const desired = courseData(refs, course, 1)
    const current = {
      ...desired,
      cardImage: 900,
      hero: { ...desired.hero, image: 901, lead: 'alt' },
      steps: {
        heading: 'alt',
        items: [{ id: 's1', title: 'Posen', text: 'alt', image: 902 }],
      },
      schedule: [{ id: 't1', weekday: 'monday', start: '18:00' }],
    }
    const patch = coursePatch(current, desired)
    expect(patch).not.toHaveProperty('schedule')
    expect(patch.cardImage).toBe(900)
    expect(patch.hero).toMatchObject({ image: 901, lead: desired.hero.lead })
    const items = (patch.steps as { items: { id?: string; image: number | null }[] }).items
    expect(items[0]).toMatchObject({ id: 's1', image: 902, title: course.steps.items[0]!.title })
    expect(items[1]).toMatchObject({ image: desired.steps.items[1]!.image })
    expect(items[1]).not.toHaveProperty('id')
  })
})

describe('updateCourses', () => {
  function coursesApi(modified: { slug: string } & Record<string, unknown>) {
    const refs = { mediaIds: new Map<string, number>() }
    fillMedia(refs.mediaIds)
    const stored = seedCourses
      .filter((course) => course.slug !== PSYCH)
      .map((course, index) => ({
        ...courseData(refs, course, seedCourses.indexOf(course) + 1),
        id: index + 10,
        slug: course.slug,
        updatedAt: '2026-11-30T10:00:00.000Z',
        ...(course.slug === modified.slug ? modified : {}),
      }))
    return (p: string, query: Query) => {
      if (p === '/api/courses') {
        return docs(stored.filter((doc) => doc.slug === query['where[slug][equals]']))
      }
      const byId = stored.find((doc) => p === `/api/courses/${doc.id}`)
      if (byId) return byId
      throw new Error(`unexpected read ${p}`)
    }
  }

  it('prints the plan and writes nothing in a dry run', async () => {
    const { ctx, writes, lines } = setup(
      coursesApi({ slug: 'hatha-yoga', cardTeaser: 'Alter Kartentext' }),
      true,
    )
    fillMedia(ctx.mediaIds)
    await updateCourses(ctx)
    expect(writes).toEqual([])
    expect(lines).toContain(`+ course ${PSYCH}: create "Psychologisches Yoga" (published)`)
    expect(lines).toContain('~ course hatha-yoga: 1 change')
    expect(ctx.courseIds.get(PSYCH)).toBeLessThan(0)
    expect(ctx.placeholders.get(ctx.courseIds.get(PSYCH)!)).toBe(`[new course ${PSYCH}]`)
    expect(ctx.summary).toEqual({ changed: 2, unchanged: seedCourses.length - 2, warnings: 0 })
  })

  it('creates the new course and patches only the changed ones', async () => {
    const { ctx, writes } = setup(coursesApi({ slug: 'rad-yoga', cardTeaser: 'Alt' }))
    fillMedia(ctx.mediaIds)
    await updateCourses(ctx)
    expect(writes.map((write) => `${write.method} ${write.path}`)).toEqual([
      'POST /api/courses',
      `PATCH /api/courses/${ctx.courseIds.get('rad-yoga')}`,
    ])
    expect(writes[0]?.body).toMatchObject({ slug: PSYCH, _status: 'published', order: 4 })
    expect(writes[1]?.body).toMatchObject({ cardTeaser: seedCourses[4]!.cardTeaser })
    expect(ctx.courseIds.get(PSYCH)).toBe(500)
  })

  it('unpublishes a course the seed keeps as a draft', async () => {
    const youth = seedCourses.find((course) => course.status === 'draft')!
    const { ctx, writes, lines } = setup(coursesApi({ slug: youth.slug, _status: 'published' }))
    fillMedia(ctx.mediaIds)
    await updateCourses(ctx)
    const patch = writes.find((write) => write.method === 'PATCH')
    expect(patch?.path).toBe(`/api/courses/${ctx.courseIds.get(youth.slug)}`)
    expect(patch?.body).toMatchObject({ _status: 'draft' })
    expect(lines).toContain('  _status: "published" → "draft"')
  })

  it('warns when a course has a newer unpublished draft', async () => {
    const { ctx, lines } = setup((p, query) =>
      query.draft === true
        ? { _status: 'draft', updatedAt: '2026-12-01T09:00:00.000Z' }
        : { _status: 'published', updatedAt: '2026-11-30T09:00:00.000Z' },
    )
    await warnIfNewerDraft(ctx, '/api/courses/1', { updatedAt: '2026-11-30T09:00:00.000Z' }, 'x')
    expect(lines[0]).toMatch(/x has an unpublished draft/)
    expect(ctx.summary.warnings).toBe(1)
    await warnIfNewerDraft(ctx, '/api/courses/1', { updatedAt: '2026-12-02T09:00:00.000Z' }, 'x')
    expect(ctx.summary.warnings).toBe(1)
  })
})

describe('updatePriceGroups', () => {
  it('finds a renamed group by its former title and keeps its row ids', async () => {
    const youth = seedPriceGroups.find((group) => group.formerTitle === 'Jugend-Yoga')!
    expect(matchGroup([{ title: 'Jugend-Yoga' }], youth)).toEqual({ title: 'Jugend-Yoga' })
    expect(matchGroup([{ title: 'Andere' }], youth)).toBeUndefined()

    const courseIds = new Map(seedCourses.map((course, index) => [course.slug, index + 1]))
    const stored = seedPriceGroups.map((group, index) => ({
      ...priceGroupData(group, index + 1, courseIds),
      id: index + 1,
    }))
    const youthIndex = seedPriceGroups.indexOf(youth)
    const youthDoc = {
      ...stored[youthIndex]!,
      title: 'Jugend-Yoga',
      blocks: [{ ...stored[youthIndex]!.blocks[0]!, id: 'blk', price: null }],
    }
    const before = stored.map((doc, index) => (index === youthIndex ? youthDoc : doc))
    const { ctx, writes } = setup((p) => {
      if (p === '/api/price-groups') return docs(before)
      return { updatedAt: null }
    })
    courseIds.forEach((id, slug) => ctx.courseIds.set(slug, id))
    await updatePriceGroups(ctx)
    expect(writes).toHaveLength(1)
    expect(writes[0]?.path).toBe(`/api/price-groups/${youthIndex + 1}`)
    expect(writes[0]?.body).toMatchObject({
      title: 'Psychologisches Yoga',
      blocks: [{ id: 'blk', price: 35, course: courseIds.get(PSYCH) }],
    })
  })

  it('creates a group that is missing', async () => {
    const { ctx, writes } = setup(() => docs([]), false)
    seedCourses.forEach((course, index) => ctx.courseIds.set(course.slug, index + 1))
    await updatePriceGroups(ctx)
    expect(writes.filter((write) => write.method === 'POST')).toHaveLength(seedPriceGroups.length)
  })
})

describe('global patches', () => {
  function refsContext() {
    const { ctx } = setup(() => ({}))
    fillMedia(ctx.mediaIds)
    return ctx
  }

  it('leaves the training dates alone and sets the new images', () => {
    const ctx = refsContext()
    const patch = teacherTrainingPatch({ startMonth: '2027-03-01', topics: [{ id: 't1' }] }, ctx)
    expect(patch).not.toHaveProperty('startMonth')
    expect(patch).not.toHaveProperty('_status')
    expect(patch.curriculumImage).toBe(ctx.mediaIds.get(SEED_CURRICULUM_IMAGE))
    expect((patch.topics as { id?: string }[])[0]?.id).toBe('t1')
  })

  it('keeps alt texts set in the admin on the Seitentexte image lists', () => {
    const ctx = refsContext()
    const patch = pageTextsPatch(
      { about: { certificates: [{ id: 'c1', image: 1, caption: 'x', alt: 'Eigener Alt' }] } },
      ctx,
    )
    const certificates = (patch.about as { certificates: { id?: string; alt: unknown }[] })
      .certificates
    expect(certificates[0]).toMatchObject({ id: 'c1', alt: 'Eigener Alt' })
    expect(certificates[1]?.alt).toBeNull()
  })

  it('sets her flyer on Preise and fills Meine Philosophie (2026-12-02)', () => {
    const ctx = refsContext()
    const patch = pageTextsPatch(
      { home: { teacherBio: [{ id: 'b1', text: 'alt' }] }, pricing: { termsImage: 77 } },
      ctx,
    )
    expect((patch.pricing as { termsImage: unknown }).termsImage).toBe(
      ctx.mediaIds.get('pricing-terms.jpg'),
    )
    // Her schedule on Kurse (2026-12-09).
    const schedule = ctx.mediaIds.get('courses-schedule.jpg')
    expect(schedule).toEqual(expect.any(Number))
    expect((patch.courses as { timesImage: unknown }).timesImage).toBe(schedule)
    // Her Yoga unterwegs photos on Über uns (2026-12-09), in order.
    const travel = (patch.about as { travelImages: { image: unknown }[] }).travelImages
    expect(travel.map((row) => row.image)).toEqual(
      SEED_TRAVEL_IMAGES.map((file) => ctx.mediaIds.get(file)),
    )
    expect(travel.every((row) => typeof row.image === 'number')).toBe(true)
    const home = patch.home as Record<string, unknown>
    expect(home).not.toHaveProperty('teacherExperience')
    expect((home.teacherPhilosophy as { text: string }[]).map((row) => row.text)).toEqual(
      teacherCopy.philosophy,
    )
    expect((home.teacherBio as { id?: string }[])[0]?.id).toBe('b1')
  })

  it('sets the chat and EasyWeek links and keeps the other settings', () => {
    const patch = businessSettingsPatch({
      whatsApp: { personalChatUrl: 'https://wa.me/1', note: 'x' },
      booking: null,
    } as unknown as Parameters<typeof businessSettingsPatch>[0])
    expect(patch).toEqual({
      whatsApp: { personalChatUrl: 'https://wa.me/491755830372', note: 'x' },
      booking: { easyWeekUrl: 'https://yoga-essen.easyweek.de/' },
    })
  })

  it('renames the privacy outline heading', () => {
    const content = {
      root: { type: 'root', children: [{ type: 'text', text: '[4. WhatsApp-Gruppe]' }] },
    }
    const patch = privacyPolicyPatch({ id: 1, content } as unknown as Parameters<
      typeof privacyPolicyPatch
    >[0])
    expect(JSON.stringify(patch.content)).toContain('[4. WhatsApp]')
  })

  it('publishes a changed global and skips an unchanged one', async () => {
    const { ctx, writes, lines } = setup((p) => {
      if (p === '/api/globals/privacy-policy') return { content: null }
      return {}
    })
    fillMedia(ctx.mediaIds)
    await updateGlobals(ctx)
    expect(writes.map((write) => write.path)).toEqual([
      '/api/globals/teacher-training',
      '/api/globals/page-texts',
      '/api/globals/business-settings',
    ])
    expect(writes[0]?.body).toMatchObject({ _status: 'published' })
    expect(lines).toContain('= global privacy-policy: unchanged')
  })
})

describe('updateDownloads', () => {
  const contractSize = 91_972

  it('replaces the contract file only when its size differs, and deletes the flyer entry', async () => {
    const entries: Record<string, unknown> = {
      'membership-contract': { id: 1, filename: 'alt.pdf', filesize: 10 },
      'teacher-training-flyer': { id: 2, title: 'Flyer' },
    }
    const { ctx, writes } = setup((_p, query) =>
      docs([entries[String(query['where[usage][equals]'])]].filter(Boolean)),
    )
    await updateDownloads(ctx, CONTRACT)
    expect(writes.map((write) => `${write.method} ${write.path}`)).toEqual([
      'PATCH /api/downloads/1',
      'DELETE /api/downloads/2',
    ])

    entries['membership-contract'] = { id: 1, filename: 'neu.pdf', filesize: contractSize }
    delete entries['teacher-training-flyer']
    const again = setup((_p, query) =>
      docs([entries[String(query['where[usage][equals]'])]].filter(Boolean)),
    )
    await updateDownloads(again.ctx, CONTRACT)
    expect(again.writes).toEqual([])
  })

  it('creates the contract entry when there is none', async () => {
    const { ctx, writes } = setup(() => docs([]))
    await updateDownloads(ctx, CONTRACT)
    expect(writes).toEqual([
      {
        method: 'POST',
        path: '/api/downloads',
        body: {
          file: 'prana-yoga-vertrag.pdf',
          data: { usage: 'membership-contract', title: 'Mitgliedsvertrag' },
        },
      },
    ])
  })
})

describe('updateRedirects', () => {
  it('points at course ids or a path, and creates missing redirects', async () => {
    const courseIds = new Map([['tibetische-klangschalen', 3]])
    expect(redirectTarget({ from: '/a/', toUrl: '/kurse/' }, courseIds)).toEqual({
      type: 'custom',
      url: '/kurse/',
      reference: null,
    })
    expect(
      redirectTarget({ from: '/a/', toCourseSlug: 'tibetische-klangschalen' }, courseIds),
    ).toMatchObject({ reference: { relationTo: 'courses', value: 3 } })
    expect(() => redirectTarget({ from: '/a/', toCourseSlug: 'fehlt' }, courseIds)).toThrow(
      'Redirect target course missing: fehlt',
    )

    const { ctx, writes } = setup(() => docs([]))
    seedCourses.forEach((course, index) => ctx.courseIds.set(course.slug, index + 1))
    await updateRedirects(ctx)
    expect(writes.every((write) => write.method === 'POST')).toBe(true)
    expect(writes.at(-1)?.body).toEqual({
      from: '/kurse/yoga-fuer-jugendliche/',
      to: { type: 'custom', url: '/kurse/', reference: null },
    })
  })
})

describe('makeClientEditor', () => {
  const user =
    (role: string, email = 'client@example.com') =>
    (_p: string, query: Query) =>
      query['where[email][equals]'] === 'client@example.com'
        ? docs([{ id: 7, role, email }])
        : docs([])

  it('switches the client to editor, once', async () => {
    const first = setup(user('admin'))
    await makeClientEditor(first.ctx, ' Client@Example.com', 'admin@example.com')
    expect(first.writes).toEqual([
      { method: 'PATCH', path: '/api/users/7', body: { role: 'editor' } },
    ])
    const again = setup(user('editor'))
    await makeClientEditor(again.ctx, 'client@example.com', 'admin@example.com')
    expect(again.writes).toEqual([])
  })

  it('skips with a warning when the email is unset or unknown, and never demotes the admin', async () => {
    const unset = setup(user('admin'))
    await makeClientEditor(unset.ctx, undefined, 'admin@example.com')
    const unknown = setup(() => docs([]))
    await makeClientEditor(unknown.ctx, 'client@example.com', 'admin@example.com')
    expect(unset.ctx.summary.warnings + unknown.ctx.summary.warnings).toBe(2)
    expect([...unset.writes, ...unknown.writes]).toEqual([])
    await expect(
      makeClientEditor(unset.ctx, 'Admin@Example.com', 'admin@example.com'),
    ).rejects.toThrow(/admin account running this script/)
  })

  it('refuses to change an account the search did not match exactly', async () => {
    const { ctx, writes } = setup(user('admin', 'someone-else@example.com'))
    await expect(makeClientEditor(ctx, 'client@example.com', 'admin@example.com')).rejects.toThrow(
      'The account search returned user 7, not CONTENT_CLIENT_EMAIL',
    )
    expect(writes).toEqual([])
  })
})

describe('ensureMedia', () => {
  const NEW_FILE = 'seal-rys-200.png'
  const read = (missing: string) => (_p: string, query: Query) =>
    query['where[filename][equals]'] === missing
      ? docs([])
      : docs([{ id: 3, filename: query['where[filename][equals]'] }])

  it('uploads missing images with the manifest alt text, or plans it in a dry run', async () => {
    const dry = setup(read(NEW_FILE), true)
    await ensureMedia(dry.ctx, SEED_DIR, [NEW_FILE, 'seal-yacep.png'])
    expect(dry.writes).toEqual([])
    expect(dry.ctx.mediaIds.get(NEW_FILE)).toBe(-1)
    expect(dry.ctx.mediaIds.get('seal-yacep.png')).toBe(3)

    const real = setup(read(NEW_FILE))
    await ensureMedia(real.ctx, SEED_DIR, [NEW_FILE])
    expect(real.writes[0]).toMatchObject({
      method: 'POST',
      path: '/api/media',
      body: { file: NEW_FILE, data: { alt: expect.stringContaining('RYS 200') } },
    })
    expect(real.ctx.mediaIds.get(NEW_FILE)).toBe(500)
  })

  it('refuses images the manifest does not list', async () => {
    const { ctx } = setup(read('unbekannt.jpg'))
    await expect(ensureMedia(ctx, SEED_DIR, ['unbekannt.jpg'])).rejects.toThrow(
      'Image not in seed/manifest.json: unbekannt.jpg',
    )
  })
})
