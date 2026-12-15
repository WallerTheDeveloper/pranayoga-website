import { expect, test, type Locator } from '@playwright/test'

import { readFileSync } from 'node:fs'
import path from 'node:path'

import { publishedSeedCourses } from '../../seed/data/courses'
import { SEED_TRAVEL_IMAGES } from '../../seed/data/pageTexts'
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
})

test('teacher training: the seeded curriculum image zooms in the lightbox', async ({ page }) => {
  await page.goto('/yogaausbildungen/')
  const zoom = page.getByRole('button', { name: /Ausbildungsplan/ })
  await expect(zoom).toBeVisible()
  // With a curriculum image the "dates follow" line gives way to it.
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

test('home: "Neu im Studio" shows the announced course', async ({ page }) => {
  await page.goto('/')
  const section = page.getByRole('region', { name: 'Bald startet ein neuer Gruppenkurs:' })
  const links = section.getByRole('link')
  await expect(links).toHaveCount(1)
  await expect(links.first()).toHaveAttribute('href', '/kurse/psychologisches-yoga/')
  await expect(links.first()).toContainText('Demnächst')
  await expect(links.first()).toContainText('Erwecke deine Lebensenergie.')
})

// A Set: the page list already has one course page.
const EVERY_PAGE = new Set([
  ...ALL_PAGES.map((sitePage) => sitePage.path),
  ...publishedSeedCourses.map((course) => `/kurse/${course.slug}/`),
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

test('pricing: the Teilnahmebedingungen show as her flyer, the text stays for screen readers', async ({
  page,
}) => {
  await page.goto('/mitgliedschaft-preise/')
  const section = page.getByRole('region', { name: 'Teilnahmebedingungen' })
  await expect(section.getByRole('heading', { level: 2 })).toBeVisible()
  const flyer = section.getByRole('img', { name: /^Teilnahmebedingungen von Prana Yoga/ })
  await flyer.scrollIntoViewIfNeeded()
  await expect(flyer).toBeVisible()
  await expect
    .poll(() => flyer.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0)
  // The text version is in the accessibility tree, clipped to a 1px box on screen.
  const firstTerm = section.getByRole('heading', { level: 3, name: '1. Pünktlichkeit' })
  await expect(firstTerm).toBeAttached()
  const clipBox = await firstTerm.evaluate((element) => {
    const box = element.closest('.visually-hidden')?.getBoundingClientRect()
    return box ? Math.max(box.width, box.height) : null
  })
  expect(clipBox).toBe(1)
  await expect(section.getByText('Die 10er-Karte ist 12 Wochen gültig.')).toBeAttached()
  // The price card says the same.
  await expect(page.getByText('12 Wochen gültig', { exact: true })).toBeVisible()
})

test('home: Ihre Lehrerin has "Über mich" and "Meine Philosophie", no experience line', async ({
  page,
}) => {
  await page.goto('/')
  const card = page.getByRole('region', { name: 'Liudmyla Schiemann' })
  await expect(card.getByRole('heading', { level: 3, name: 'Über mich' })).toBeVisible()
  await expect(card.getByRole('heading', { level: 3, name: 'Meine Philosophie' })).toBeVisible()
  await expect(card.getByText(/^Aus dieser Überzeugung entstand Prana Yoga/)).toBeVisible()
  await expect(card.getByText('Über 20 Jahre Praxiserfahrung.')).toHaveCount(0)
})

test('course cards: Rücken Yoga and Psychologisches Yoga show her card texts', async ({ page }) => {
  await page.goto('/kurse/')
  const back = page.getByRole('link', { name: /Rücken Yoga/ }).filter({ hasText: 'vorbeugen' })
  await expect(back).toContainText(
    'Den Rücken stärken, Verspannungen lösen und Rückenschmerzen vorbeugen.',
  )
  const psych = page
    .getByRole('link', { name: /Psychologisches Yoga/ })
    .filter({ hasText: 'Erwecke deine Lebensenergie.' })
  await expect(psych).toHaveCount(1)
})

test('Psychologisches Yoga: the Prana paragraph is the second lead paragraph', async ({ page }) => {
  await page.goto('/kurse/psychologisches-yoga/')
  const hero = page
    .locator('section')
    .filter({ has: page.getByRole('heading', { level: 1, name: 'Psychologisches Yoga' }) })
  const lead = hero.getByText(/^(Ein Gruppenkurs nach|In der Yogatradition bezeichnet Prana)/)
  await expect(lead).toHaveCount(2)
  await expect(lead.nth(1)).toBeVisible()
  // Only there: "Weitere Infos" no longer has it.
  await expect(page.getByText(/^In der Yogatradition bezeichnet Prana/)).toHaveCount(1)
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

/** The top of a locator's box, rounded to whole pixels. */
async function topOf(locator: Locator): Promise<number> {
  const box = await locator.boundingBox()
  expect(box).not.toBeNull()
  return Math.round(box!.y)
}

const ROW_OF_THREE = ['Probestunde', '10er-Karte', 'Psychologisches Yoga']

test('pricing: Probestunde, 10er-Karte and Psychologisches Yoga share one row above Regelmäßig üben', async ({
  page,
}) => {
  await page.goto('/mitgliedschaft-preise/')
  const group = (name: string) => page.getByRole('region', { name, exact: true })
  const row = ROW_OF_THREE.map(group)

  // Side by side, left to right, headings and cards each on one line.
  const lefts = await Promise.all(row.map(async (region) => (await region.boundingBox())!.x))
  expect(lefts).toEqual([...lefts].sort((a, b) => a - b))
  expect(new Set(lefts).size).toBe(3)
  const headingTops = await Promise.all(
    row.map((region) => topOf(region.getByRole('heading', { level: 2 }))),
  )
  expect(new Set(headingTops).size).toBe(1)
  const cardTops = await Promise.all(row.map((region) => topOf(region.getByRole('article'))))
  expect(new Set(cardTops).size).toBe(1)

  // Then Regelmäßig üben, Privatstunden, and the teacher-training teaser after all prices.
  const membership = group('Regelmäßig üben')
  await expect(membership.getByRole('article')).toHaveCount(3)
  const membershipTop = await topOf(membership)
  expect(membershipTop).toBeGreaterThan(cardTops[0]!)
  const privateTop = await topOf(group('Ganz für Sie allein'))
  expect(privateTop).toBeGreaterThan(membershipTop)
  expect(await topOf(page.locator('#teacher-training-heading'))).toBeGreaterThan(privateTop)
})

test('pricing: on a phone the row of three stacks in order, above Regelmäßig üben @mobile', async ({
  page,
}) => {
  await page.goto('/mitgliedschaft-preise/')
  const group = (name: string) => page.getByRole('region', { name, exact: true })
  const tops = await Promise.all(
    [...ROW_OF_THREE, 'Regelmäßig üben'].map((name) => topOf(group(name))),
  )
  expect(tops).toEqual([...tops].sort((a, b) => a - b))
  expect(new Set(tops).size).toBe(4)
})

test('Kurse: the Kurszeiten note shows her schedule, which opens larger', async ({ page }) => {
  await page.goto('/kurse/')
  const opener = page.getByRole('button', { name: 'Vergrößern: Kurszeiten und freie Plätze' })
  await opener.scrollIntoViewIfNeeded()
  await expect(opener).toBeVisible()
  // The note's texts stay as they were.
  await expect(page.getByText('Kurszeiten und freie Plätze', { exact: true })).toBeVisible()
  // Retry until hydrated: before that the opener is a plain button.
  const lightbox = page.getByRole('dialog', { name: 'Kurszeiten und freie Plätze' })
  await expect(async () => {
    await opener.click()
    await expect(lightbox).toBeVisible({ timeout: 1_000 })
  }).toPass()
  const full = lightbox.getByRole('img', { name: /^Kursübersicht von Prana Yoga: Mo 17:20/ })
  await expect(full).toBeVisible()
  await expect
    .poll(() => full.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0)
  await page.keyboard.press('Escape')
  await expect(lightbox).toBeHidden()
})

test('Kurse: on a phone the schedule sits between the note text and the WhatsApp button @mobile', async ({
  page,
}) => {
  await page.goto('/kurse/')
  const opener = page.getByRole('button', { name: 'Vergrößern: Kurszeiten und freie Plätze' })
  await opener.scrollIntoViewIfNeeded()
  const note = page
    .locator('div')
    .filter({ has: opener })
    .filter({ hasText: 'Kurszeiten und freie Plätze' })
    .last()
  const textTop = await topOf(note.getByText('Kurszeiten und freie Plätze', { exact: true }))
  const imageTop = await topOf(opener)
  const buttonTop = await topOf(note.getByRole('link', { name: /WhatsApp/ }))
  expect(textTop).toBeLessThan(imageTop)
  expect(imageTop).toBeLessThan(buttonTop)
})

test('Über uns: Yoga unterwegs shows her four new photos in order (2026-12-09)', async ({
  page,
}) => {
  const manifest = JSON.parse(
    readFileSync(path.join(process.cwd(), 'seed', 'manifest.json'), 'utf8'),
  ) as { images: { file: string; alt: string }[] }
  const altOf = (file: string) => manifest.images.find((image) => image.file === file)?.alt
  await page.goto('/ueber-uns/')
  const gallery = page.getByRole('list', { name: 'Yoga unterwegs' })
  await gallery.scrollIntoViewIfNeeded()
  const photos = gallery.getByRole('img')
  await expect(photos).toHaveCount(4)
  expect(await photos.evaluateAll((imgs) => imgs.map((img) => img.getAttribute('alt')))).toEqual(
    SEED_TRAVEL_IMAGES.map(altOf),
  )
  for (const photo of await photos.all()) {
    await photo.scrollIntoViewIfNeeded()
    await expect
      .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0)
  }
})

test('footer: RYS-200 in the copyright line, and the Intelligent Project credit', async ({
  page,
}) => {
  await page.goto('/')
  const footer = page.getByRole('contentinfo')
  await expect(
    footer.getByText(
      /^© \d{4} Prana Yoga Studio Essen · Yoga Alliance RYS-200 · E-RYT 200 · E-RYT 500 · YACEP$/,
    ),
  ).toBeVisible()
  const credit = footer.getByRole('link', {
    name: 'Intelligent Project (öffnet intelligent-project.com)',
  })
  await expect(credit).toHaveAttribute('href', 'https://intelligent-project.com/')
  await expect(credit).toHaveAttribute('target', '_blank')
  await expect(footer.getByText('Made by Intelligent Project', { exact: true })).toBeVisible()
})
