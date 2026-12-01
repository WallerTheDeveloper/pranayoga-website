import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

import { login, publishGlobal } from './admin-api'
import { seriousViolations } from './axe'
import { E2E_ORIGIN } from './constants'

/**
 * Anmeldeformular and Kontakt (UI only until launch). Both are switched off in the seed: the
 * Anmeldeformular redirects to the prices and Kontakt shows only the details. Switched on through
 * the admin: validation on submit, an error summary that takes focus and links to each field, and
 * the thank-you message in place of the form.
 */

const FLAGS_OFF = { introLoader: false, cookieBanner: false, signupForm: false, contactForm: false }

/** Publishes both form flags and waits until the pages show the change. */
async function switchForms(request: APIRequestContext, on: boolean): Promise<void> {
  await publishGlobal(request, await login(request), 'technical-settings', {
    featureFlags: { ...FLAGS_OFF, signupForm: on, contactForm: on },
  })
  await expect
    .poll(async () => (await request.get('/anmeldeformular/', { maxRedirects: 0 })).status(), {
      timeout: 30_000,
    })
    .toBe(on ? 200 : 307)
  await expect
    .poll(
      async () => (await (await request.get('/kontakt/')).text()).includes('Nachricht senden'),
      {
        timeout: 30_000,
      },
    )
    .toBe(on)
}

function summary(page: Page) {
  // Next's route announcer is an alert too, so pick the summary by its text.
  return page.getByRole('alert').filter({ hasText: 'Bitte prüfen Sie' })
}

/** A date a week from now, as a date input expects it. */
function nextWeek(): string {
  return new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10)
}

async function fillPersonalDetails(page: Page): Promise<void> {
  await page.getByLabel('Vor- und Nachname', { exact: true }).fill('Erika Mustermann')
  await page.getByLabel('Geburtsdatum', { exact: true }).fill('1990-04-12')
  await page.getByLabel('Straße und Hausnummer', { exact: true }).fill('Musterweg 1')
  await page.getByLabel('Postleitzahl', { exact: true }).fill('45356')
  await page.getByLabel('Ort', { exact: true }).fill('Essen')
  await page.getByLabel('Telefonnummer', { exact: true }).fill('0175 1234567')
  await page.getByLabel('E-Mail', { exact: true }).fill('erika@example.test')
  await page.getByLabel('Yoga-Abonnement', { exact: true }).selectOption({ index: 1 })
  await page.getByLabel('Beginn ab', { exact: true }).fill(nextWeek())
  await page.getByRole('checkbox', { name: /Ich erkläre mich damit einverstanden/ }).check()
}

test.describe('switched off, as seeded', () => {
  test('the Anmeldeformular redirects temporarily to the prices', async ({ request }) => {
    const response = await request.get('/anmeldeformular/', { maxRedirects: 0 })
    expect(response.status()).toBe(307)
    const location = new URL(response.headers()['location'] ?? '', E2E_ORIGIN)
    expect(location.pathname).toBe('/mitgliedschaft-preise/')
  })

  test('the footer has no Anmeldeformular link', async ({ page }) => {
    await page.goto('/')
    const footer = page.getByRole('contentinfo')
    await expect(footer.getByRole('link', { name: 'Impressum' })).toBeVisible()
    await expect(footer.getByRole('link', { name: 'Anmeldeformular' })).toHaveCount(0)
  })

  test('Kontakt spreads the details across the full width, without a form', async ({ page }) => {
    await page.goto('/kontakt/')
    await expect(page.getByRole('button', { name: 'Nachricht senden' })).toHaveCount(0)
    const main = page.getByRole('main')
    const phone = await main.getByRole('link', { name: '0175 5830372' }).first().boundingBox()
    const email = await main
      .getByRole('link', { name: 'info@pranayogastudio.de' })
      .first()
      .boundingBox()
    // Side by side in one row, not stacked in the narrow column beside a form.
    expect(Math.abs((phone?.y ?? 0) - (email?.y ?? 1000))).toBeLessThan(8)
  })
})

test.describe('switched on', () => {
  test.describe.configure({ mode: 'serial' })

  test.beforeAll(async ({ playwright }) => {
    const request = await playwright.request.newContext({ baseURL: E2E_ORIGIN })
    await switchForms(request, true)
    await request.dispose()
  })

  test.afterAll(async ({ playwright }) => {
    const request = await playwright.request.newContext({ baseURL: E2E_ORIGIN })
    await switchForms(request, false)
    await request.dispose()
  })

  test('the footer links the Anmeldeformular', async ({ page }) => {
    await page.goto('/')
    await expect(
      page.getByRole('contentinfo').getByRole('link', { name: 'Anmeldeformular' }),
    ).toHaveAttribute('href', '/anmeldeformular/')
  })

  for (const { path, submit } of [
    { path: '/anmeldeformular/', submit: 'Anmeldung senden' },
    { path: '/kontakt/', submit: 'Nachricht senden' },
  ]) {
    test(`${path} has no serious axe findings with its errors showing`, async ({ page }) => {
      await page.goto(path)
      const button = page.getByRole('button', { name: submit })
      await expect(button).toBeEnabled()
      await button.click()
      await expect(summary(page)).toBeFocused()
      expect(await seriousViolations(page)).toEqual([])
    })
  }

  test.describe('Anmeldeformular', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/anmeldeformular/')
      // The submit button is enabled once the form has hydrated.
      await expect(page.getByRole('button', { name: 'Anmeldung senden' })).toBeEnabled()
    })

    test('an empty submit lists every missing field and focuses the summary', async ({ page }) => {
      await page.getByRole('button', { name: 'Anmeldung senden' }).click()
      await expect(summary(page)).toBeFocused()
      await expect(summary(page)).toContainText('Bitte prüfen Sie 13 Felder.')
      await expect(summary(page).getByRole('link')).toHaveCount(13)

      await summary(page)
        .getByRole('link', { name: /^Vor- und Nachname:/ })
        .click()
      const name = page.getByLabel('Vor- und Nachname', { exact: true })
      await expect(name).toBeFocused()
      await expect(name).toHaveAttribute('aria-invalid', 'true')
      await expect(name).toHaveAccessibleDescription(/Bitte geben Sie Ihren Vor- und Nachnamen ein/)
    })

    test('the IBAN is checked; paying by transfer drops the bank fields', async ({ page }) => {
      await fillPersonalDetails(page)
      await page.getByLabel('Kontoinhaber/in', { exact: true }).fill('Erika Mustermann')
      await page.getByLabel('Kreditinstitut', { exact: true }).fill('Musterbank')
      await page.getByLabel('IBAN', { exact: true }).fill('DE11 3607 0024 0454 8384 02')
      await page.getByRole('button', { name: 'Anmeldung senden' }).click()

      await expect(summary(page)).toContainText('Bitte prüfen Sie 1 Feld.')
      await expect(summary(page)).toContainText('Diese IBAN ist nicht gültig')

      await page.getByRole('radio', { name: /Überweisung/ }).check()
      await expect(page.getByLabel('IBAN', { exact: true })).toHaveCount(0)
      await expect(page.getByText('Bitte überweisen Sie an:')).toBeVisible()
      await expect(page.getByText('DE11 3607 0024 0454 8384 01')).toBeVisible()
    })

    test('a complete signup shows the thank-you message in place of the form', async ({ page }) => {
      await fillPersonalDetails(page)
      await page.getByLabel('Kontoinhaber/in', { exact: true }).fill('Erika Mustermann')
      await page.getByLabel('Kreditinstitut', { exact: true }).fill('Musterbank')
      await page.getByLabel('IBAN', { exact: true }).fill('DE11 3607 0024 0454 8384 01')
      await page.getByRole('button', { name: 'Anmeldung senden' }).click()

      const success = page
        .getByRole('status')
        .filter({ hasText: 'Vielen Dank für Ihre Anmeldung!' })
      await expect(success).toBeFocused()
      await expect(page.getByRole('form', { name: 'Anmeldeformular' })).toHaveCount(0)
    })
  })

  test.describe('Kontakt', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/kontakt/')
      await expect(page.getByRole('button', { name: 'Nachricht senden' })).toBeEnabled()
    })

    test('name, email and message are required; the email is checked', async ({ page }) => {
      const submit = page.getByRole('button', { name: 'Nachricht senden' })
      await submit.click()
      await expect(summary(page)).toBeFocused()
      await expect(summary(page)).toContainText('Bitte prüfen Sie 3 Felder.')

      await page.getByLabel('Name', { exact: true }).fill('Erika Mustermann')
      await page.getByLabel('E-Mail', { exact: true }).fill('erika@')
      await page.getByLabel('Nachricht', { exact: true }).fill('Gibt es noch Plätze am Montag?')
      await submit.click()
      await expect(summary(page)).toContainText('Bitte prüfen Sie 1 Feld.')
      await expect(page.getByLabel('E-Mail', { exact: true })).toHaveAttribute(
        'aria-invalid',
        'true',
      )
    })

    test('a complete message shows the thank-you message', async ({ page }) => {
      await page.getByLabel('Name', { exact: true }).fill('Erika Mustermann')
      await page.getByLabel('E-Mail', { exact: true }).fill('erika@example.test')
      await page.getByLabel('Nachricht', { exact: true }).fill('Gibt es noch Plätze am Montag?')
      await page.getByRole('button', { name: 'Nachricht senden' }).click()

      const success = page
        .getByRole('status')
        .filter({ hasText: 'Vielen Dank für Ihre Nachricht!' })
      await expect(success).toBeFocused()
    })
  })

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false })

    for (const { path, submit } of [
      { path: '/anmeldeformular/', submit: 'Anmeldung senden' },
      { path: '/kontakt/', submit: 'Nachricht senden' },
    ]) {
      test(`${path} explains that the form needs JavaScript`, async ({ page }) => {
        await page.goto(path)
        await expect(page.getByRole('button', { name: submit })).toBeDisabled()
        await expect(page.getByText(/JavaScript/)).toBeVisible()
      })
    }
  })
})
