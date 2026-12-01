/**
 * Pins the Payload behaviour the content scripts (scripts/content) rely on: an update keeps the
 * fields it leaves out (course times, training months), and an array row sent with its id keeps
 * the keys the row leaves out. The scripts' dry-run diff (`applyPatch`) assumes the same.
 */
import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { applyPatch } from '../../scripts/content/lib/rows'
import { closePayload, courseData, getTestPayload, uploadImage, wipeCollections } from './helpers'

let payload: Payload
let heroImage: number

beforeAll(async () => {
  payload = await getTestPayload()
  await wipeCollections(payload)
  heroImage = await uploadImage(payload, 700, 900)
})

afterAll(async () => {
  await closePayload(payload)
})

describe('a partial update', () => {
  it('keeps omitted fields and the omitted keys of rows sent with their id', async () => {
    const created = await payload.create({
      collection: 'courses',
      data: {
        ...courseData('partial-update', heroImage, {
          steps: {
            heading: 'Ablauf',
            items: [{ title: 'Ankommen', text: 'Alter Text', image: heroImage }],
          },
          schedule: [{ weekday: 'monday', start: '18:00', end: '19:30' }],
        }),
        _status: 'published',
      },
      // The scripts read with depth 0: relations as ids.
      depth: 0,
      overrideAccess: true,
      context: { disableRevalidate: true },
    })
    const rowId = created.steps.items?.[0]?.id
    expect(rowId).toBeTruthy()

    const patch = {
      cardTeaser: 'Neuer Kartentext.',
      steps: { items: [{ id: rowId, text: 'Neuer Text' }] },
    }
    const updated = await payload.update({
      collection: 'courses',
      id: created.id,
      data: patch,
      draft: false,
      depth: 0,
      overrideAccess: true,
      context: { disableRevalidate: true },
    })

    expect(updated.cardTeaser).toBe('Neuer Kartentext.')
    expect(updated.schedule).toEqual([
      expect.objectContaining({ weekday: 'monday', start: '18:00', end: '19:30' }),
    ])
    expect(updated.steps.heading).toBe('Ablauf')
    expect(updated.steps.items?.[0]).toMatchObject({
      id: rowId,
      title: 'Ankommen',
      text: 'Neuer Text',
      image: heroImage,
    })

    // The scripts' dry-run diff predicts the same result.
    const predicted = applyPatch(created, patch) as typeof updated
    expect(predicted.cardTeaser).toBe(updated.cardTeaser)
    expect(predicted.schedule).toEqual(updated.schedule)
    expect(predicted.steps).toEqual(updated.steps)
  })
})
