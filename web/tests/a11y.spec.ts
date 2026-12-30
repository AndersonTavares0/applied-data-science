import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'
// The list that writes the static shells and the sitemap, so a new route is
// covered here without editing this file.
import { routes } from '../scripts/spa-fallback.mjs'

const WCAG_A_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

/** Uncaught errors, console errors and subresources that do not exist. */
function collectErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`)
  })
  // `vite preview` answers a missing file with the SPA shell and a 200, so a
  // script, style, font or image that comes back as HTML is a broken reference.
  page.on('response', (response) => {
    const isPage = response.request().resourceType() === 'document'
    if (!isPage && response.headers()['content-type']?.startsWith('text/html')) {
      errors.push(`missing file: ${response.url()}`)
    }
  })
  return errors
}

async function expectNoViolations(page: Page, state: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_A_AA).analyze()
  // One readable line per failing element instead of axe's full JSON.
  const found = violations.flatMap(({ id, nodes }) =>
    nodes.map((node) => `${id} | ${node.target.join(' ')} | ${node.failureSummary?.replace(/\s+/g, ' ')}`),
  )
  expect.soft(found, `axe violations (${state})`).toEqual([])
}

async function expectNoOverflow(page: Page, state: string) {
  const overflow = await page.evaluate(() => {
    const root = document.documentElement
    return root.scrollWidth - root.clientWidth
  })
  expect.soft(overflow, `horizontal page overflow in px (${state})`).toBe(0)
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme })

    for (const { path, lang } of routes) {
      test(`/${path}`, async ({ page }) => {
        const errors = collectErrors(page)
        const response = await page.goto(path)
        expect(response?.status()).toBe(200)

        await expect(page.locator('h1')).toHaveCount(1)
        await page.waitForLoadState('networkidle')
        // The charts of a study are a lazy chunk; until it lands the page holds their space.
        await expect(page.locator('main [aria-busy="true"]')).toHaveCount(0)
        await page.evaluate(() => document.fonts.ready)
        await expect(page.locator('html')).toHaveAttribute('lang', lang)
        // The in-app not-found page also has an h1; it is the noindex one.
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow')
        await expect(page.locator('html')).toHaveClass(colorScheme === 'dark' ? /\bdark\b/ : /^(?!.*\bdark\b)/)

        // Collapsed content (data tables, filters) is part of the page.
        await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)))
        const studyToggle = page.locator('[aria-controls~="study-list"]')
        if (await studyToggle.isVisible()) await studyToggle.click()
        await expectNoOverflow(page, 'initial')
        await expectNoViolations(page, 'initial')
        // Inactive tab panels are hidden, which axe skips: open each in turn.
        for (const tab of await page.locator('[role="tab"][aria-selected="false"]').all()) {
          await tab.click()
          const state = `tab ${await tab.textContent()}`
          await expectNoOverflow(page, state)
          await expectNoViolations(page, state)
        }

        expect(errors).toEqual([])
      })
    }
  })
}

/** Tab leaves neither end of the dialog; Escape closes it and returns focus. */
async function expectTrapAndRestore(page: Page, dialog: Locator, opener: Locator) {
  await expect(dialog).toBeVisible()
  const focusInside = () => dialog.evaluate((node) => node.contains(document.activeElement))
  await expect.poll(focusInside).toBe(true)

  const stops = await dialog.locator('a[href], button, input').count()
  for (const key of ['Tab', 'Shift+Tab']) {
    for (let press = 0; press <= stops; press += 1) {
      await page.keyboard.press(key)
      expect(await focusInside(), `${key} press ${press + 1} left the dialog`).toBe(true)
    }
  }

  await expectNoViolations(page, 'dialog open')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(opener).toBeFocused()
}

test('command palette: keyboard', async ({ page }) => {
  await page.goto('')
  const opener = page.getByRole('button', { name: /^Search/ })
  await opener.focus()
  await page.keyboard.press('Control+k')
  await expectTrapAndRestore(page, page.getByRole('dialog'), opener)
})

test('command palette: finds studies by question, headline and tags', async ({ page }) => {
  await page.goto('')
  await page.keyboard.press('Control+k')
  const options = page.getByRole('option')
  for (const [query, expected] of [
    ['AUC', /Late-Delivery Risk/],
    ['chatbot', /SLM|Edge/],
    ['method', /^Method/],
    ['archive', /^Archive/],
  ] as const) {
    await page.getByRole('combobox').fill(query)
    await expect(options.filter({ hasText: expected }).first(), query).toBeVisible()
  }
})

test('/projects lands on the study list', async ({ page }) => {
  // Not a built route: the server answers with the 404 shell and the router redirects.
  await page.goto('projects')
  await expect(page).toHaveURL(/#projects$/)
  await expect(page.locator('#projects')).toBeInViewport()
  await expect(page.locator('#study-list a').first()).toBeVisible()
})

test('mobile menu: keyboard', async ({ page }, { project }) => {
  test.skip(project.name !== 'mobile', 'the menu exists only below the lg breakpoint')
  await page.goto('')
  const opener = page.locator('[aria-controls="mobile-menu"]')
  await opener.focus()
  await page.keyboard.press('Enter')
  await expectTrapAndRestore(page, page.getByRole('dialog'), opener)
})
