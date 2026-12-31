// Collects every outbound link React renders, in both languages, from the built site.
//   npm run test:links               links into this repository must name a committed path
//   npm run test:links -- --external also request every other site (weekly workflow)
// Other sites block robots and go down, so they never decide whether a pull request merges.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium } from '@playwright/test'
import { preview } from 'vite'
import { routes } from './spa-fallback.mjs'

const web = resolve(import.meta.dirname, '..')
if (!existsSync(resolve(web, 'dist', 'index.html'))) throw new Error('web/dist is missing; run `npm run build` first')
const REPO = 'https://github.com/andersontavares0/applied-data-science'
const external = process.argv.includes('--external')

const server = await preview({ root: web, preview: { host: '127.0.0.1', port: 4318, strictPort: true } })
const browser = await chromium.launch()
const found = new Map()
try {
  const page = await browser.newPage()
  for (const { path } of routes) {
    await page.goto(new URL(path, server.resolvedUrls.local[0]).href)
    await page.waitForLoadState('networkidle')
    for (const href of await page.locator('a[href^="http"]').evaluateAll((links) => links.map((a) => a.href))) {
      if (new URL(href).hostname !== '127.0.0.1' && !found.has(href)) found.set(href, `/${path}`)
    }
  }
} finally {
  await browser.close()
  await server.close()
}
if (found.size === 0) throw new Error('no outbound link was rendered; the crawl is broken')

const committed = new Set(
  execFileSync('git', ['ls-files'], { cwd: resolve(web, '..'), encoding: 'utf8' }).split('\n'),
)
const broken = []
const unsure = []
for (const [href, from] of found) {
  const lower = href.toLowerCase()
  const file = lower.startsWith(REPO) && href.slice(REPO.length).match(/^\/(blob|tree)\/main\/([^?#]+)/)
  if (file) {
    const path = decodeURIComponent(file[2]).replace(/\/$/, '')
    const known = file[1] === 'blob' ? committed.has(path) : [...committed].some((name) => name.startsWith(`${path}/`))
    if (!known) broken.push(`${href} (on ${from}): not committed`)
  } else if (external) {
    try {
      const response = await fetch(href, { signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } })
      await response.body?.cancel()
      if ([404, 410].includes(response.status)) broken.push(`${href} (on ${from}): ${response.status}`)
      else if (!response.ok) unsure.push(`${href}: ${response.status}`)
    } catch (error) {
      unsure.push(`${href}: ${error.cause?.code ?? error.name}`)
    }
  }
}
for (const line of unsure) console.warn(`could not confirm ${line}`)
if (broken.length > 0) {
  console.error(broken.join('\n'))
  process.exit(1)
}
console.log(`ok: ${found.size} outbound links on ${routes.length} routes`)
