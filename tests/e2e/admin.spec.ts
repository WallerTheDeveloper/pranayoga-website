import { expect, test, type APIRequestContext, type Page, type Response } from '@playwright/test'

import { E2E_ADMIN } from './constants'

/**
 * Editor flows in the real admin UI. The URL slug comes from the title until the first publish:
 * the admin autosaves a new course before its title is typed, which once left the slug empty and
 * blocked publishing. Courses created here are deleted again, so the other suites see only the seeded ones.
 */

const TITLE_PREFIX = 'E2E Kurs'

async function logIn(page: Page): Promise<void> {
  await page.goto('/admin/login/')
  await page.locator('#field-email').fill(E2E_ADMIN.email)
  await page.locator('#field-password').fill(E2E_ADMIN.password)
  await page.locator('button[type="submit"]').click()
  await expect(page.locator('#field-email')).toHaveCount(0)
}

async function deleteTestCourses(request: APIRequestContext): Promise<void> {
  const login = await request.post('/api/users/login/', { data: E2E_ADMIN })
  const { token } = (await login.json()) as { token: string }
  const headers = { Authorization: `JWT ${token}` }
  const found = await request.get('/api/courses/', {
    headers,
    params: { 'where[title][like]': TITLE_PREFIX, draft: 'true', depth: '0', limit: '50' },
  })
  const { docs } = (await found.json()) as { docs: { id: number }[] }
  for (const doc of docs) {
    await request.delete(`/api/courses/${doc.id}/`, { headers })
  }
}

/** The publish request: a PATCH of one course that isn't an autosave. */
function isPublishResponse(response: Response): boolean {
  const url = new URL(response.url())
  return (
    response.request().method() === 'PATCH' &&
    /^\/api\/courses\/\d+\/$/.test(url.pathname) &&
    !url.searchParams.has('autosave')
  )
}

test.describe.configure({ mode: 'serial' })

test.afterAll(async ({ request }) => {
  await deleteTestCourses(request)
})

test('a new course takes its slug from the title and the slug never blocks publishing', async ({
  page,
}) => {
  await logIn(page)
  await page.goto('/admin/collections/courses/create/')
  await page.locator('#field-title').fill(`${TITLE_PREFIX} Abend`)

  const slug = page.locator('#field-slug')
  // Admins may type their own slug until the first publish.
  await expect(slug).toBeEditable()
  await expect(slug).toHaveValue('e2e-kurs-abend', { timeout: 15_000 })

  // Other required fields are still empty, so publishing fails, but not because of the slug.
  await page.locator('#action-save').click()
  const error = page.locator('.toast-error')
  await expect(error).toContainText('Symbol')
  await expect(error).not.toContainText('URL-Kürzel')
})

test('a duplicated course publishes under the URL made from its new title', async ({
  page,
  request,
}) => {
  await logIn(page)
  await page.goto('/admin/collections/courses/')
  await page.locator('table a', { hasText: /^Rad Yoga$/ }).click()
  await expect(page.locator('#field-slug')).toHaveValue('rad-yoga')

  await page.locator('.doc-controls .popup-button').click()
  await page.locator('#action-duplicate').click()
  await expect(page.locator('#field-slug')).toHaveValue('rad-yoga-2', { timeout: 15_000 })

  await page.locator('#field-title').fill(`${TITLE_PREFIX} Rad am Morgen`)
  await expect(page.locator('#field-slug')).toHaveValue('e2e-kurs-rad-am-morgen', {
    timeout: 15_000,
  })
  // Wait for the publish before visiting: a page request that renders while the publish is still
  // running reads the old course list, and Next stores that 404 as fresh (written after the
  // revalidation), so it would stay until the next publish.
  const published = page.waitForResponse(isPublishResponse)
  await page.locator('#action-save').click()
  expect((await published).ok()).toBe(true)
  await expect(page.locator('.toast-error')).toHaveCount(0)

  await expect
    .poll(async () => (await request.get('/kurse/e2e-kurs-rad-am-morgen/')).status(), {
      timeout: 15_000,
    })
    .toBe(200)
})

test('an admin can type the slug of an unpublished copy by hand', async ({ page, request }) => {
  await logIn(page)
  await page.goto('/admin/collections/courses/')
  await page.locator('table a', { hasText: /^Hatha Yoga$/ }).click()
  await expect(page.locator('#field-slug')).toHaveValue('hatha-yoga')

  await page.locator('.doc-controls .popup-button').click()
  await page.locator('#action-duplicate').click()
  const slug = page.locator('#field-slug')
  await expect(slug).toHaveValue('hatha-yoga-2', { timeout: 15_000 })
  await expect(slug).toBeEditable()

  await page.locator('#field-title').fill(`${TITLE_PREFIX} Hatha Eigen`)
  await expect(slug).toHaveValue('e2e-kurs-hatha-eigen', { timeout: 15_000 })
  await slug.fill('e2e-kurs-eigene-adresse')
  const published = page.waitForResponse(isPublishResponse)
  await page.locator('#action-save').click()
  expect((await published).ok()).toBe(true)
  await expect(page.locator('.toast-error')).toHaveCount(0)
  await expect(slug).toHaveValue('e2e-kurs-eigene-adresse')

  await expect
    .poll(async () => (await request.get('/kurse/e2e-kurs-eigene-adresse/')).status(), {
      timeout: 15_000,
    })
    .toBe(200)
})
