import { revalidateTag } from 'next/cache'
import type { Payload } from 'payload'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { getPageCopy } from '@/content'
import { aboutCopy } from '@/content/copy/about'
import { homeCopy } from '@/content/copy/home'
import { legalCopy } from '@/content/copy/legal'
import { pageTextDefaultsData } from '@/globals/pageTexts/defaults'

import { nextState, resetNextState } from '../setup/nextState'
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  adminUser,
  closePayload,
  editorUser,
  getTestPayload,
  uploadImage,
  wipeCollections,
  type TestUser,
} from './helpers'

/**
 * Seitentexte (Phase 6) through the real hooks and database: publishing refreshes the pages that
 * read it, drafts stay in preview, images resolve. Globals survive the wipe, so the suite puts
 * the global back to its defaults before and after.
 */

const QUIET = { context: { disableRevalidate: true } } as const

let payload: Payload
let admin: TestUser
let adminHeaders: Headers

const expired = () => vi.mocked(revalidateTag).mock.calls.map(([tag]) => tag)

function resetToDefaults() {
  return payload.updateGlobal({
    slug: 'page-texts',
    data: { ...pageTextDefaultsData(), _status: 'published' },
    overrideAccess: true,
    ...QUIET,
  })
}

beforeAll(async () => {
  payload = await getTestPayload()
  await wipeCollections(payload)
  admin = await adminUser(payload)
  const { token } = await payload.login({
    collection: 'users',
    data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  })
  adminHeaders = new Headers({ Authorization: `JWT ${token}` })
  await resetToDefaults()
})

afterAll(async () => {
  await resetToDefaults()
  await closePayload(payload)
})

beforeEach(() => {
  vi.mocked(revalidateTag).mockClear()
})

afterEach(() => {
  resetNextState()
})

describe('Seitentexte', () => {
  it('shows the code copy at its defaults', async () => {
    const home = await getPageCopy('home')
    expect(home.hero).toEqual(homeCopy.hero)
    expect(home.prana.text).toBe(homeCopy.prana.text)
    const teacher = await getPageCopy('teacher')
    expect(teacher.seals).toEqual([])
    // Keys without admin texts return the code copy itself.
    expect(await getPageCopy('legal')).toBe(legalCopy)
  })

  it('publishing clears its tag, and the next read shows the new text on every page using it', async () => {
    await payload.updateGlobal({
      slug: 'page-texts',
      data: {
        home: { heroLead: 'Yoga-Kurse für jedes Alter.', pranaText: 'Prana ist der Atem.' },
        _status: 'published',
      },
      user: admin,
    })
    expect(expired()).toEqual(['page-texts'])

    const home = await getPageCopy('home')
    expect(home.hero.lead).toBe('Yoga-Kurse für jedes Alter.')
    // Unchanged fields keep their text.
    expect(home.hero.heading).toEqual(homeCopy.hero.heading)
    expect((await getPageCopy('about')).prana.text).toBe('Prana ist der Atem.')
  })

  it('a draft clears nothing and stays out of the site, but the admin preview shows it', async () => {
    await payload.updateGlobal({
      slug: 'page-texts',
      data: { home: { heroLead: 'Nur ein Entwurf.' } },
      draft: true,
      user: admin,
    })
    expect(expired()).toEqual([])
    expect((await getPageCopy('home')).hero.lead).toBe('Yoga-Kurse für jedes Alter.')

    nextState.draftMode = true
    nextState.headers = adminHeaders
    expect((await getPageCopy('home')).hero.lead).toBe('Nur ein Entwurf.')
  })

  it('an emptied field falls back to the code copy', async () => {
    await payload.updateGlobal({
      slug: 'page-texts',
      data: { home: { heroLead: '   ' }, about: { storyParagraphs: [] }, _status: 'published' },
      user: admin,
    })
    expect((await getPageCopy('home')).hero.lead).toBe(homeCopy.hero.lead)
    expect((await getPageCopy('about')).story.paragraphs).toEqual(aboutCopy.story.paragraphs)
  })

  it('resolves seals and certificates, and keeps their images from being deleted', async () => {
    const sealImage = await uploadImage(payload, 360, 360, 'int-seal.png')
    const certificateImage = await uploadImage(payload, 1024, 719, 'int-certificate.jpg')
    await payload.updateGlobal({
      slug: 'page-texts',
      data: {
        home: { seals: [{ image: sealImage, title: 'RYS 200', issuer: 'Yoga Alliance' }] },
        about: {
          certificates: [{ image: certificateImage, caption: 'Hatha 200', alt: 'Urkunde' }],
        },
        _status: 'published',
      },
      user: admin,
    })

    const teacher = await getPageCopy('teacher')
    expect(teacher.seals).toEqual([
      {
        image: expect.objectContaining({ src: expect.stringMatching(/^\/api\/media\/file\//) }),
        title: 'RYS 200',
        issuer: 'Yoga Alliance',
      },
    ])
    const about = await getPageCopy('about')
    expect(about.certificates.items).toEqual([
      { image: expect.objectContaining({ alt: 'Urkunde' }), caption: 'Hatha 200' },
    ])

    await expect(
      payload.delete({ collection: 'media', id: sealImage, overrideAccess: true, ...QUIET }),
    ).rejects.toThrow(/page-texts/)
  })

  it('refuses images below their size tier', async () => {
    const tiny = await uploadImage(payload, 200, 200, 'int-tiny-seal.png')
    await expect(
      payload.updateGlobal({
        slug: 'page-texts',
        data: { home: { seals: [{ image: tiny, title: 'Zu klein' }] } },
        user: admin,
        ...QUIET,
      }),
    ).rejects.toThrow()
  })

  it('lets the editor swap the Teilnahmebedingungen image and keeps every other field', async () => {
    const editor = await editorUser(payload)
    const flyer = await uploadImage(payload, 1000, 1400, 'int-terms-flyer.jpg')
    const before = await payload.findGlobal({ slug: 'page-texts', overrideAccess: true })

    const updated = await payload.updateGlobal({
      slug: 'page-texts',
      data: {
        pricing: { termsImage: flyer, heroLead: 'Von der Redaktion.' },
        contact: { lead: 'Von der Redaktion.' },
        home: { teacherBio: [] },
        _status: 'published',
      },
      overrideAccess: false,
      user: editor,
      ...QUIET,
    })
    const image = updated.pricing?.termsImage
    expect(typeof image === 'object' ? image?.id : image).toBe(flyer)
    expect(updated.pricing?.heroLead).toBe(before.pricing?.heroLead)
    expect(updated.contact?.lead).toBe(before.contact?.lead)
    expect(updated.home?.teacherBio?.map((row) => row.text)).toEqual(
      before.home?.teacherBio?.map((row) => row.text),
    )
  })

  it('lets only admins restore an old version', async () => {
    const editor = await editorUser(payload)
    const { docs } = await payload.findGlobalVersions({
      slug: 'page-texts',
      overrideAccess: false,
      user: editor,
      limit: 1,
    })
    expect(docs.length).toBe(1)
    await expect(
      payload.restoreGlobalVersion({
        slug: 'page-texts',
        id: docs[0]!.id,
        overrideAccess: false,
        user: editor,
        ...QUIET,
      }),
    ).rejects.toMatchObject({ status: 403 })
  })
})
