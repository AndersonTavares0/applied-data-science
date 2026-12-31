import { expect, test } from '@playwright/test'

// Routes that used to move while loading: the footer jumped below the late charts and
// the font swap re-wrapped the headers. "Good" is a CLS under 0.1.
const paths = [
  '',
  'pt',
  'about',
  'projects/route-or-period',
  'pt/projects/cvm-leverage?view=detailed',
  'projects/route-or-period/report',
  'projects/cvm-leverage/report',
  'projects/slm-viability/report',
  'projects/retail-analytics/report',
]

for (const path of paths) {
  test(`layout shift stays under 0.1: /${path}`, async ({ page }) => {
    const network = await page.context().newCDPSession(page)
    await network.send('Network.enable')
    await network.send('Network.setCacheDisabled', { cacheDisabled: true })
    await network.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 60,
      downloadThroughput: 9e6 / 8,
      uploadThroughput: 9e6 / 8,
    })
    await page.addInitScript(() => {
      const total = window as unknown as { shift: number }
      total.shift = 0
      new PerformanceObserver((list) => {
        // The sum over the load, which is never below the session-window CLS.
        for (const entry of list.getEntries()) total.shift += (entry as unknown as { value: number }).value
      }).observe({ type: 'layout-shift', buffered: true })
    })
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('main [aria-busy="true"]')).toHaveCount(0)
    expect(await page.evaluate(() => (window as unknown as { shift: number }).shift)).toBeLessThan(0.1)
  })
}
