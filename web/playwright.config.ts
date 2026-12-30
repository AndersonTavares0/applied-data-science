import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from '@playwright/test'
import viteConfig from './vite.config'

// Tests run against the built site, the same files GitHub Pages serves. A
// missing build is an error, never a skipped or empty run.
if (!existsSync(resolve(import.meta.dirname, 'dist', 'index.html'))) {
  throw new Error('playwright: web/dist is missing; run `npm run build` first')
}

const port = 4317
const baseURL = `http://127.0.0.1:${port}${viteConfig.base}`

export default defineConfig({
  testDir: 'tests',
  outputDir: 'test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // No retries: a check that passes on the second attempt is a defect to read.
  retries: 0,
  reporter: 'list',
  use: {
    browserName: 'chromium',
    baseURL,
    // Entrances and count-ups settle at once, so axe reads final colours.
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: {
    command: `npx vite preview --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: false,
  },
})
