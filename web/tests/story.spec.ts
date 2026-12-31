import { expect, test } from '@playwright/test'
import { redirects } from '../scripts/spa-fallback.mjs'

const SLUGS = [
  'route-or-period',
  'pipeline-reliability',
  'retail-analytics',
  'late-delivery',
  'slm-viability',
  'voice-of-customer',
  'focus-vs-naive',
  'cvm-leverage',
]

test('home: name, introduction and both main cases are there without a click', async ({ page }) => {
  await page.goto('pt')
  await expect(page.getByRole('link', { name: 'Anderson Tavares' })).toBeInViewport()
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport()
  await expect(page.getByText('Sou estudante de ciência de dados')).toBeInViewport()
  for (const slug of SLUGS) {
    const row = page.locator(`.h-list a[href$="/pt/projects/${slug}"]`)
    await expect(row.locator('strong')).toBeVisible()
    await expect(row.locator('span > span')).toBeVisible()
  }
})

test('home: focusing a project lights its path and moves nothing', async ({ page }) => {
  await page.goto('pt')
  const row = page.locator('.h-list a').nth(4)
  // Position on the page, not on the screen: a phone scrolls to reach the focused row.
  const place = () => row.evaluate((node) => {
    const { left, top, width, height } = node.getBoundingClientRect()
    return [left, top + window.scrollY, width, height].map(Math.round)
  })
  const before = await place()
  await row.focus()
  await expect(row).toHaveClass(/h-on/)
  await expect(page.locator('.h-node.h-on')).not.toHaveCount(0)
  expect(await place()).toEqual(before)
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/pt\/projects\/slm-viability$/)
})

for (const width of [1024, 1360, 1600]) {
  test(`home: graph labels never touch at ${width} px`, async ({ page }, { project }) => {
    test.skip(project.name === 'mobile', 'phones hide the labels')
    await page.setViewportSize({ width, height: 900 })
    await page.goto('pt')
    for (let i = 0; i < SLUGS.length; i++) {
      const row = page.locator('.h-list a').nth(i)
      await row.focus()
      await expect(row).toHaveClass(/h-on/)
      const clashes = await page.evaluate(() => {
        const box = (node: Element) => node.getBoundingClientRect()
        const labels = [...document.querySelectorAll('.h-node i')].filter((node) => node.getClientRects().length)
        const list = box(document.querySelector('.h-list')!).left
        return labels.flatMap((one, a) => {
          const p = box(one)
          const hits = labels.slice(a + 1).filter((other) => {
            const q = box(other)
            return p.left < q.right && q.left < p.right && p.top + 1 < q.bottom && q.top + 1 < p.bottom
          })
          return [...hits.map((other) => `${one.textContent} × ${other.textContent}`), ...(p.right > list ? [`${one.textContent} × list`] : [])]
        })
      })
      expect(clashes, SLUGS[i]).toEqual([])
    }
  })
}

for (const width of [1280, 1536, 1920]) {
  test(`pages use the screen at ${width} px and keep short lines`, async ({ page }, { project }) => {
    test.skip(project.name === 'mobile', 'large screens only')
    await page.setViewportSize({ width, height: 900 })
    for (const path of ['pt', 'pt/about', 'pt/projects/late-delivery?view=detailed', 'pt/projects/late-delivery/report']) {
      await page.goto(path)
      await expect(page.locator('main h1')).toBeVisible()
      const used = await page.locator('main > div').first().evaluate((node) => {
        const { paddingLeft, paddingRight } = getComputedStyle(node)
        return (node.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight)) / window.innerWidth
      })
      expect(used, path).toBeGreaterThan(0.85)
      const widest = await page.locator('.s-text p, .s-notes p').evaluateAll((nodes) =>
        Math.max(0, ...nodes.map((node) => node.getBoundingClientRect().width / parseFloat(getComputedStyle(node).fontSize))),
      )
      expect(widest, path).toBeLessThan(38)
    }
  })
}

test('menu marks the current page with and without the final slash', async ({ page }) => {
  for (const path of ['pt', 'pt/']) {
    await page.goto(path)
    await expect(page.getByRole('navigation', { name: 'Principal' }).locator('[aria-current="page"]')).toHaveText('Projetos')
  }
})

test('a shared link opens the detailed reading, also after changing language', async ({ page }) => {
  await page.goto('pt/projects/focus-vs-naive?view=detailed')
  await expect(page.getByRole('button', { name: /^Detalhada/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.s-how')).toHaveCount(4)
  await page.getByRole('link', { name: 'English' }).click()
  await expect(page).toHaveURL(/\/projects\/focus-vs-naive\?view=detailed$/)
  await expect(page.getByRole('button', { name: /^Detailed/ })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: /^Summary/ }).click()
  await expect(page).toHaveURL(/\/projects\/focus-vs-naive$/)
  await expect(page.locator('.s-how')).toHaveCount(0)
})

test('one step can be explained on its own, and choosing a reading resets it', async ({ page }) => {
  await page.goto('pt/projects/route-or-period')
  const step = page.locator('.s-step').nth(1)
  await step.getByRole('button', { name: /^Detalhar este passo/ }).click()
  await expect(page.locator('.s-how')).toHaveCount(1)
  await expect(step.getByRole('table')).toBeVisible()
  await page.getByRole('button', { name: /^Resumida/ }).click()
  await expect(page.locator('.s-how')).toHaveCount(0)
})

test('chart values open by keyboard and close with Escape', async ({ page }) => {
  await page.goto('pt/projects/route-or-period')
  const quarter = page.locator('.s-hit').nth(4)
  await quarter.focus()
  await expect(quarter.locator('.s-tip')).toBeVisible()
  await expect(quarter.locator('.s-tip')).toContainText('31,7% de 1.711 entregas')
  await page.keyboard.press('Escape')
  await expect(quarter.locator('.s-tip')).toBeHidden()
})

test('controls change what the figure says', async ({ page }) => {
  await page.goto('pt/projects/slm-viability')
  const upkeep = page.getByRole('slider', { name: /Manutenção/ })
  await upkeep.fill('0')
  await expect(page.locator('.s-reading')).toContainText('104 milhões de tokens')

  await page.goto('pt/projects/late-delivery')
  await page.getByRole('slider').fill('3')
  await expect(page.locator('.s-reading')).toContainText('875 dos 1.421 atrasos (62%)')

  await page.goto('pt/projects/retail-analytics')
  await page.getByRole('button', { name: /^AL / }).click()
  await page.getByRole('button', { name: '+ 7 dias' }).click()
  await expect(page.locator('.p1-state')).toContainText('11,8%')

  await page.goto('pt/projects/pipeline-reliability')
  await page.getByRole('button', { name: 'Nota 9 de 5' }).click()
  await expect(page.locator('.p7-times')).toContainText('11,6 s')
})

test('every project leads to its report and back', async ({ page }) => {
  for (const slug of SLUGS) {
    await page.goto(`pt/projects/${slug}`)
    await page.getByRole('link', { name: 'Relatório técnico completo' }).click()
    await expect(page).toHaveURL(new RegExp(`/pt/projects/${slug}/report$`))
    await page.getByRole('link', { name: 'Voltar para a explicação' }).click()
    await expect(page).toHaveURL(new RegExp(`/pt/projects/${slug}$`))
  }
})

test('old addresses still lead somewhere', async ({ page }) => {
  for (const { from, to } of redirects) {
    await page.goto(from)
    await expect(page, from).toHaveURL(new RegExp(`/applied-data-science${to && `/${to}`}/?$`))
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  }
})

// Everything else runs with motion off, which hides errors that only animated visitors would meet.
test.describe('with normal motion', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('a figure waits for the reader, plays once and ends complete', async ({ page }) => {
    await page.goto('pt/projects/route-or-period')
    const panel = page.locator('.s-panel').last()
    // Out of sight the drawing is complete, so a capture of the whole page never shows it empty.
    await expect(panel).not.toHaveClass(/s-seen/)
    expect(await panel.evaluate((node) => node.getAnimations({ subtree: true }).length)).toBe(0)
    await panel.scrollIntoViewIfNeeded()
    await panel.evaluate((node) => node.scrollIntoView({ block: 'center' }))
    await expect(panel).toHaveClass(/s-seen/)
    const running = () => panel.evaluate((node) => node.getAnimations({ subtree: true }).filter((item) => item.playState !== 'finished').length)
    await expect.poll(running).toBe(0)
  })

  test('choosing a fault runs the stages up to the one that notices', async ({ page }) => {
    await page.goto('pt/projects/pipeline-reliability')
    await page.getByRole('button', { name: 'Nota 9 de 5' }).click()
    await expect(page.locator('.p7-pass')).toHaveCount(4)
    await expect(page.locator('.p7-hit')).toHaveText('Criar e testar tabelas')
  })

  test('home survives pointing, opening a project, going back and leaving', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto('pt')
    const row = page.locator('.h-list a').nth(2)
    await row.hover()
    await expect(row).toHaveClass(/h-on/)
    await page.getByRole('button', { name: 'Pausar animação' }).click()
    await expect(page.getByRole('button', { name: 'Retomar animação' })).toBeVisible()
    await row.click()
    await expect(page.locator('.s-step').first()).toBeVisible()
    await page.goBack()
    await expect(page.locator('.h-list a')).toHaveCount(8)
    await page.getByRole('link', { name: 'Sobre' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Sobre' })).toBeVisible()
    expect(errors).toEqual([])
  })
})

test('the report returns to the reading it was opened from', async ({ page }) => {
  await page.goto('pt/projects/cvm-leverage?view=detailed')
  await page.getByRole('link', { name: 'Relatório técnico completo' }).click()
  await page.getByRole('link', { name: 'Voltar para a explicação' }).click()
  await expect(page.getByRole('button', { name: /^Detalhada/ })).toHaveAttribute('aria-pressed', 'true')
})

test('no request leaves the site', async ({ page, baseURL }) => {
  const outside: string[] = []
  page.on('request', (request) => {
    if (!request.url().startsWith(new URL(baseURL!).origin) && !request.url().startsWith('data:')) outside.push(request.url())
  })
  await page.goto('pt/projects/cvm-leverage?view=detailed')
  await page.waitForLoadState('networkidle')
  expect(outside).toEqual([])
})
