import { expect, test } from '@playwright/test'

import { seedCourses } from '../../seed/data/courses'
import { login, publishGlobal } from './admin-api'
import { seriousViolations } from './axe'
import { ALL_PAGES, INFO_PAGES, PLACEHOLDER } from './pages'

const EASYWEEK = 'https://yoga-essen.easyweek.de/'
const PERSONAL_CHAT = 'https://wa.me/491755830372'

/** The phase-3 pages: they answer, carry their heading and canonical URL, and hide placeholders. */

for (const sitePage of INFO_PAGES) {
  test(`${sitePage.path} answers 200 with its heading and no placeholders`, async ({ page }) => {
    const response = await page.goto(sitePage.path)
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1, name: sitePage.heading })).toBeVisible()
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
    expect(new URL(canonical ?? '', 'http://x').pathname).toBe(sitePage.path)
    expect(await page.locator('body').innerText()).not.toMatch(PLACEHOLDER)
  })
}

test('teacher training: questions go to the personal WhatsApp chat', async ({ page }) => {
  await page.goto('/yogaausbildungen/')
  // Offered twice: in the hero and again under "So melden Sie sich an".
  const links = page.getByRole('link', {
    name: 'Fragen per WhatsApp an Liudmyla (öffnet WhatsApp)',
  })
  await expect(links).toHaveCount(2)
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute('href', 'https://wa.me/491755830372')
  }
  await expect(
    page
      .getByRole('region', { name: 'So melden Sie sich an' })
      .getByRole('link', { name: /^Fragen per WhatsApp an Liudmyla/ }),
  ).toBeVisible()
  // No curriculum image in the seed: the page says the dates follow.
  await expect(page.getByText('Die genauen Termine geben wir bald bekannt.')).toBeVisible()
  await expect(page.getByRole('button', { name: /Ausbildungsplan/ })).toHaveCount(0)
})

test('teacher training: the curriculum image zooms in the lightbox', async ({ page, request }) => {
  const headers = await login(request)
  const media = await request.get(
    '/api/media?limit=1&depth=0&where[width][greater_than_equal]=900&where[height][greater_than_equal]=900',
    { headers },
  )
  const { docs } = (await media.json()) as { docs: { id: number }[] }
  expect(docs.length).toBe(1)
  await publishGlobal(request, headers, 'teacher-training', { curriculumImage: docs[0]!.id })
  try {
    const zoom = page.getByRole('button', { name: /Ausbildungsplan/ })
    await expect(async () => {
      await page.goto('/yogaausbildungen/')
      await expect(zoom).toBeVisible({ timeout: 2_000 })
    }).toPass({ timeout: 30_000 })
    await expect(page.getByText('Die genauen Termine geben wir bald bekannt.')).toHaveCount(0)

    const dialog = page.getByRole('dialog', { name: 'Ausbildungsplan' })
    await expect(async () => {
      await zoom.click()
      await expect(dialog).toBeVisible({ timeout: 1_000 })
    }).toPass()
    expect(await seriousViolations(page)).toEqual([])
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(zoom).toBeFocused()
  } finally {
    await publishGlobal(request, headers, 'teacher-training', { curriculumImage: null })
  }
})

test('teacher training: "Flyer öffnen" opens the flyer image, there is no PDF', async ({
  page,
}) => {
  await page.goto('/yogaausbildungen/')
  await expect(page.getByRole('link', { name: /Flyer öffnen/ })).toHaveAttribute(
    'href',
    /^\/api\/media\/file\//,
  )
  await expect(page.locator('a[href$=".pdf"]')).toHaveCount(0)
})

test('pricing: "Online anmelden" opens EasyWeek in a new tab, the bank details are shown', async ({
  page,
}) => {
  await page.goto('/mitgliedschaft-preise/')
  const card = page.getByRole('link', { name: 'Online anmelden: 1× pro Woche (öffnet EasyWeek)' })
  await expect(card).toHaveAttribute('href', EASYWEEK)
  await expect(card).toHaveAttribute('target', '_blank')
  const way = page
    .getByRole('region', { name: 'So melden Sie sich an' })
    .getByRole('link', { name: 'Online anmelden (öffnet EasyWeek)' })
  await expect(way).toHaveAttribute('href', EASYWEEK)
  await expect(way).toHaveAttribute('target', '_blank')
  await expect(
    page.getByText('Kurs auswählen und Ihren Platz direkt online bei EasyWeek buchen.'),
  ).toBeVisible()
  await expect(page.locator('a[href="/anmeldeformular/"]')).toHaveCount(0)
  await expect(page.getByText('DE11 3607 0024 0454 8384 01')).toBeVisible()
})

test('EasyWeek is linked only from the pricing page', async ({ page }) => {
  for (const path of ['/', '/kurse/', '/kurse/hatha-yoga/', '/kontakt/', '/yogaausbildungen/']) {
    await page.goto(path)
    await expect(page.locator('a[href*="easyweek"]'), path).toHaveCount(0)
  }
})

test('home: "Neu im Studio" shows the announced courses', async ({ page }) => {
  await page.goto('/')
  const section = page.getByRole('region', { name: /Zwei neue Kurse/ })
  const links = section.getByRole('link')
  await expect(links).toHaveCount(2)
  await expect(links.nth(0)).toHaveAttribute('href', '/kurse/rad-yoga/')
  await expect(links.nth(0)).toContainText('Neu')
  await expect(links.nth(0)).toContainText('ideal für jedes Level')
  await expect(links.nth(1)).toHaveAttribute('href', '/kurse/yoga-sport-balance/')
})

// A Set: the page list already has one course page.
const EVERY_PAGE = new Set([
  ...ALL_PAGES.map((sitePage) => sitePage.path),
  ...seedCourses.map((course) => `/kurse/${course.slug}/`),
  '/gibt-es-nicht/',
])

for (const path of EVERY_PAGE) {
  test(`${path} sends every WhatsApp question to the personal chat, never a group`, async ({
    page,
  }) => {
    await page.goto(path)
    expect(await page.locator('body').innerText()).not.toContain('WhatsApp-Gruppe')
    await expect(page.locator('a[href*="chat.whatsapp.com"]')).toHaveCount(0)
    const chats = page.locator('a[href*="wa.me"]')
    expect(await chats.count()).toBeGreaterThan(0)
    for (const href of await chats.evaluateAll((links) =>
      links.map((link) => link.getAttribute('href')),
    )) {
      expect(href).toBe(PERSONAL_CHAT)
    }
  })
}

test('pricing: the Teilnahmebedingungen are left out while the Seitentexte have none', async ({
  page,
}) => {
  await page.goto('/mitgliedschaft-preise/')
  await expect(page.getByRole('heading', { name: 'Teilnahmebedingungen' })).toHaveCount(0)
})

test('pricing: the IBAN copies without spaces', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'clipboard permissions are Chromium-only')
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/mitgliedschaft-preise/')
  await page.getByRole('button', { name: 'IBAN kopieren' }).click()
  await expect(page.getByRole('button', { name: 'Kopiert' })).toBeVisible()
  await expect(page.getByText('Die IBAN wurde in die Zwischenablage kopiert.')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('DE11360700240454838401')
})

for (const path of ['/impressum/', '/datenschutz/']) {
  test(`${path} shows a note while the legal text is pending`, async ({ page }) => {
    await page.goto(path)
    await expect(page.getByText(/Dieser Text wird gerade überarbeitet/)).toBeVisible()
  })
}

test('the Impressum names the provider with phone and email', async ({ page }) => {
  await page.goto('/impressum/')
  const card = page.getByRole('main').locator('address')
  await expect(card).toContainText('Liudmyla Schiemann')
  await expect(card.getByRole('link', { name: '0175 5830372' })).toHaveAttribute(
    'href',
    'tel:+491755830372',
  )
})
