import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

import { login, type AdminHeaders } from './admin-api'
import { E2E_EDITOR } from './constants'

/**
 * The client's cut-down admin (docs/PLAN.md "Access & permissions", Phase 5): she sees Kurse,
 * Preisgruppen, Bilder, Yogaausbildung and Seitentexte only (there just the Kurszeiten and
 * Teilnahmebedingungen images), never a read-only field, and in price groups only the amounts.
 * The editor account is created here through the admin API and deleted afterwards.
 */

test.describe.configure({ mode: 'serial' })

interface PriceGroupDoc {
  id: number
  title: string
  blocks: { id: string; name: string; price: number | null }[]
}

let adminHeaders: AdminHeaders
let editorId: number | null = null
let originalGroup: PriceGroupDoc | null = null

async function editorHeaders(request: APIRequestContext): Promise<AdminHeaders> {
  const response = await request.post('/api/users/login', { data: E2E_EDITOR })
  expect(response.ok(), await response.text()).toBe(true)
  const { token } = (await response.json()) as { token: string }
  return { Authorization: `JWT ${token}` }
}

async function logInAsEditor(page: Page): Promise<void> {
  await page.goto('/admin/login/')
  await page.locator('#field-email').fill(E2E_EDITOR.email)
  await page.locator('#field-password').fill(E2E_EDITOR.password)
  await page.locator('button[type="submit"]').click()
  await expect(page.locator('#field-email')).toHaveCount(0)
}

async function firstPriceGroup(request: APIRequestContext): Promise<PriceGroupDoc> {
  const response = await request.get('/api/price-groups/', {
    headers: adminHeaders,
    params: { sort: 'order', limit: '1', depth: '0' },
  })
  const { docs } = (await response.json()) as { docs: PriceGroupDoc[] }
  expect(docs[0]?.blocks.length).toBeGreaterThan(0)
  return docs[0]!
}

/** No field in the open document form is read-only or disabled. */
async function expectNoReadOnlyField(page: Page): Promise<void> {
  const form = page.locator('.document-fields')
  await expect(form).toBeVisible()
  await expect(form.locator('.field-type.read-only')).toHaveCount(0)
  await expect(form.locator('input:disabled, textarea:disabled, select:disabled')).toHaveCount(0)
}

test.beforeAll(async ({ request }) => {
  adminHeaders = await login(request)
  const created = await request.post('/api/users/', {
    headers: adminHeaders,
    data: { ...E2E_EDITOR, name: 'E2E Redaktion', role: 'editor' },
  })
  expect(created.ok(), await created.text()).toBe(true)
  editorId = ((await created.json()) as { doc: { id: number } }).doc.id
  originalGroup = await firstPriceGroup(request)
})

test.afterAll(async ({ request }) => {
  if (originalGroup) {
    await request.patch(`/api/price-groups/${originalGroup.id}/`, {
      headers: adminHeaders,
      data: { blocks: originalGroup.blocks, _status: 'published' },
    })
  }
  if (editorId !== null) {
    await request.delete(`/api/users/${editorId}/`, { headers: adminHeaders })
  }
})

test('the editor sees only Kurse, Preisgruppen, Yogaausbildung and Seitentexte (no Bilder)', async ({
  page,
}) => {
  await logInAsEditor(page)
  await page.goto('/admin/')
  const navIds = await page
    .locator('.nav__link')
    .evaluateAll((links) => links.map((link) => link.id).sort())
  expect(navIds).toEqual([
    'nav-courses',
    'nav-global-page-texts',
    'nav-global-teacher-training',
    'nav-price-groups',
  ])
})

test('no read-only field appears in her forms', async ({ page }) => {
  await logInAsEditor(page)
  await page.goto('/admin/collections/courses/')
  await page.locator('table a', { hasText: /^Hatha Yoga$/ }).click()
  await expect(page.locator('#field-title')).toHaveValue('Hatha Yoga')
  await expect(page.locator('#field-slug')).toHaveCount(0)
  await expectNoReadOnlyField(page)

  await page.goto(`/admin/collections/price-groups/${originalGroup!.id}/`)
  await expect(page.locator('#field-blocks__0__price')).toBeVisible()
  await expectNoReadOnlyField(page)

  await page.goto('/admin/globals/teacher-training/')
  await expect(page.locator('#field-price')).toBeVisible()
  await expect(page.locator('#field-teaser__heading')).toHaveCount(0)
  await expectNoReadOnlyField(page)

  // Seitentexte: only the Kurse, Über uns and Preise tabs, each with only its images (Kurszeiten
  // schedule, Yoga unterwegs photos, Teilnahmebedingungen flyer).
  await page.goto('/admin/globals/page-texts/')
  const tabs = page.locator('.tabs-field__tab-button:visible')
  await expect(tabs).toHaveText(['Kurse', 'Über uns', 'Preise'])
  await tabs.filter({ hasText: 'Kurse' }).click()
  await expect(page.locator('#field-courses__timesImage')).toBeVisible()
  await expect(page.locator('#field-courses__heroLead')).toHaveCount(0)
  await expect(page.locator('#field-courses__timesHeading')).toHaveCount(0)
  await expectNoReadOnlyField(page)
  await tabs.filter({ hasText: 'Über uns' }).click()
  await expect(page.locator('#field-about__travelImages')).toBeVisible()
  await expect(page.locator('#field-about__heroLead')).toHaveCount(0)
  await expect(page.locator('#field-about__certificates')).toHaveCount(0)
  await expectNoReadOnlyField(page)
  await tabs.filter({ hasText: 'Preise' }).click()
  await expect(page.locator('#field-pricing__termsImage')).toBeVisible()
  await expect(page.locator('#field-pricing__heroLead')).toHaveCount(0)
  await expect(page.locator('#field-home__heroLead')).toHaveCount(0)
  await expectNoReadOnlyField(page)

  await page.goto('/admin/account/')
  await expect(page.locator('#field-name')).toBeVisible()
  await expect(page.locator('#field-role')).toHaveCount(0)
  await expectNoReadOnlyField(page)
})

test('she changes and publishes a price but cannot add, remove or move lines', async ({
  page,
  request,
}) => {
  const group = originalGroup!
  const line = group.blocks[0]!
  const newPrice = (line.price ?? 0) + 7

  await logInAsEditor(page)
  await page.goto(`/admin/collections/price-groups/${group.id}/`)

  // Each line shows its name (and unit) and only the amount field.
  await expect(page.locator('.array-field__row-header').first()).toContainText(line.name)
  await expect(page.locator('#field-blocks__0__name')).toHaveCount(0)
  await expect(page.locator('#field-title')).toHaveCount(0)
  await expect(page.locator('.array-field__add-row')).toBeHidden()
  await expect(page.locator('.collapsible__actions').first()).toBeHidden()
  await expect(page.locator('.collapsible__drag').first()).toBeHidden()

  await page.locator('#field-blocks__0__price').fill(String(newPrice))
  await page.locator('#action-save').click()
  await expect(page.locator('.toast-success')).toBeVisible()
  await expect(page.locator('.toast-error')).toHaveCount(0)

  await expect
    .poll(async () => {
      const response = await request.get(`/api/price-groups/${group.id}/`, {
        params: { depth: '0' },
      })
      const doc = (await response.json()) as PriceGroupDoc
      return doc.blocks[0]?.price
    })
    .toBe(newPrice)

  // The server refuses a new line even when the request bypasses the hidden button.
  const headers = await editorHeaders(request)
  const added = await request.patch(`/api/price-groups/${group.id}/`, {
    headers,
    data: { blocks: [...group.blocks, { name: 'Neu', badge: 'none', action: 'signup' }] },
  })
  expect(added.status()).toBe(400)
  expect(await added.text()).toContain('Sie können nur die Preise ändern')
})

test('hidden collections and globals are closed to her', async ({ page, request }) => {
  const headers = await editorHeaders(request)
  const writes = [
    request.post('/api/reviews/', { headers, data: { author: 'X', text: 'Y' } }),
    request.post('/api/globals/business-settings/', { headers, data: {} }),
    request.post('/api/globals/technical-settings/', { headers, data: {} }),
    request.delete(`/api/courses/${originalGroup!.id}/`, { headers }),
  ]
  for (const response of await Promise.all(writes)) {
    expect(response.status(), response.url()).toBe(403)
  }
  expect((await request.get('/api/redirects/', { headers })).status()).toBe(403)

  await logInAsEditor(page)
  for (const path of [
    '/admin/collections/reviews/',
    '/admin/collections/users/',
    '/admin/collections/media/',
    '/admin/collections/media/create/',
    '/admin/globals/business-settings/',
  ]) {
    const response = await page.goto(path)
    expect(response?.status(), path).toBe(404)
  }
})

test('with Bilder hidden, her image fields still edit and choose images', async ({ page }) => {
  await logInAsEditor(page)
  await page.goto('/admin/globals/page-texts/')
  await page.locator('.tabs-field__tab-button:visible', { hasText: 'Kurse' }).click()
  const field = page.locator('#field-courses__timesImage')
  await expect(field).toBeVisible()

  // Edit the chosen image's alt text in its drawer.
  await field.locator('.upload-relationship-details__edit').click()
  await expect(page.locator('.drawer #field-alt')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.drawer #field-alt')).toHaveCount(0)

  // Choose another image from the library (not saved).
  await field.locator('.upload-relationship-details__remove').click()
  await field.locator('.upload__listToggler').click()
  const rows = page.locator('.list-drawer table tbody tr')
  await expect(rows.first()).toBeVisible()
  expect(await rows.count()).toBeGreaterThan(1)
})
