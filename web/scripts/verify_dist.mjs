// Verifies the static site GitHub Pages actually serves: every route shell
// emitted by spa-fallback must exist and carry unique route metadata, the 404
// page must be noindex, the sitemap must cover exactly those routes, robots.txt
// must point at the sitemap, and internal HTML references must resolve to a
// built file or route shell. Runs against `web/dist` after `npm run build`.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { languagePair, redirects, routeUrl, routes } from './spa-fallback.mjs'

const DIST = resolve(
  process.env.VERIFY_DIST_DIR || resolve(import.meta.dirname, '..', 'dist'),
)
const SITE_ROOT = new URL(routeUrl(''))
const BASE_PATH = SITE_ROOT.pathname
const SITEMAP_URL = `${routeUrl('')}sitemap.xml`
const errors = []
const fail = (message) => errors.push(message)

function decodeEntities(value) {
  return value
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replace(/&#(\d+);/g, (_match, code) => String.fromCodePoint(Number(code)))
}

function parseAttrs(source) {
  const attrs = {}
  for (const match of source.matchAll(
    /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g,
  )) {
    attrs[match[1].toLowerCase()] = decodeEntities(match[2] ?? match[3] ?? '')
  }
  return attrs
}

function parseTags(html, tagName) {
  const pattern = new RegExp(`<${tagName}\\b([^>]*)>`, 'gi')
  return [...html.matchAll(pattern)].map((match) => parseAttrs(match[1]))
}

function shellPath(routePath) {
  return routePath ? join(DIST, routePath, 'index.html') : join(DIST, 'index.html')
}

function readHtml(file) {
  if (!existsSync(file) || !statSync(file).isFile()) {
    return null
  }
  return readFileSync(file, 'utf8')
}

function checkMeta(page, label, attr, key, expected) {
  const metas = parseTags(page, 'meta').filter((meta) => meta[attr] === key)
  if (metas.length !== 1) {
    fail(`${label}: expected exactly 1 meta ${attr}="${key}", found ${metas.length}`)
    return
  }
  if (metas[0].content !== expected) {
    fail(
      `${label}: meta ${attr}="${key}" is ${JSON.stringify(metas[0].content)}, expected ${JSON.stringify(expected)}`,
    )
  }
}

function checkLink(page, label, predicate, description, expectedHref) {
  const links = parseTags(page, 'link').filter(predicate)
  if (links.length !== 1) {
    fail(`${label}: expected exactly 1 ${description}, found ${links.length}`)
    return
  }
  if (links[0].href !== expectedHref) {
    fail(
      `${label}: ${description} href is ${JSON.stringify(links[0].href)}, expected ${JSON.stringify(expectedHref)}`,
    )
  }
}

const seenTitles = new Map()
const seenDescriptions = new Map()
const seenCanonicals = new Map()
const seenOgUrls = new Map()

function checkUniqueAcrossPages(map, kind, value, label) {
  if (map.has(value)) {
    fail(`${label}: duplicate ${kind} ${JSON.stringify(value)} (also used by ${map.get(value)})`)
    return
  }
  map.set(value, label)
}

function verifyRouteShells() {
  const paths = routes.map((route) => route.path)
  if (new Set(paths).size !== paths.length) {
    fail('spa-fallback routes contain duplicate paths')
  }

  for (const route of routes) {
    const label = `route ${route.path === '' ? '/' : route.path}`
    const file = shellPath(route.path)
    const page = readHtml(file)
    if (page === null) {
      fail(`${label}: missing shell at ${relative(DIST, file)}`)
      continue
    }

    const titleMatches = [...page.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)]
    if (titleMatches.length !== 1) {
      fail(`${label}: expected exactly 1 <title>, found ${titleMatches.length}`)
    } else {
      const title = decodeEntities(titleMatches[0][1]).trim()
      if (title !== route.title) {
        fail(`${label}: <title> is ${JSON.stringify(title)}, expected ${JSON.stringify(route.title)}`)
      }
      checkUniqueAcrossPages(seenTitles, 'title', title, label)
    }

    checkMeta(page, label, 'name', 'description', route.description)
    checkUniqueAcrossPages(seenDescriptions, 'description', route.description, label)
    checkMeta(page, label, 'name', 'robots', 'index, follow')
    checkMeta(page, label, 'property', 'og:title', route.title)
    checkMeta(page, label, 'property', 'og:description', route.description)
    checkMeta(page, label, 'property', 'og:image', `${routeUrl('')}og-card.png`)
    checkMeta(page, label, 'name', 'twitter:card', 'summary_large_image')
    checkMeta(page, label, 'name', 'twitter:image', `${routeUrl('')}og-card.png`)

    const url = routeUrl(route.path)
    checkLink(page, label, (link) => link.rel === 'canonical', 'canonical link', url)
    checkUniqueAcrossPages(seenCanonicals, 'canonical', url, label)
    checkMeta(page, label, 'property', 'og:url', url)
    checkUniqueAcrossPages(seenOgUrls, 'og:url', url, label)

    const pair = languagePair(route.path)
    const alternates = {
      en: routeUrl(pair.en),
      'pt-BR': routeUrl(pair.pt),
      'x-default': routeUrl(pair.en),
    }
    const alternateLinks = parseTags(page, 'link').filter(
      (link) => link.rel === 'alternate' && link.hreflang !== undefined,
    )
    if (alternateLinks.length !== Object.keys(alternates).length) {
      fail(
        `${label}: expected ${Object.keys(alternates).length} hreflang links, found ${alternateLinks.length}`,
      )
    }
    for (const [hreflang, href] of Object.entries(alternates)) {
      const matches = alternateLinks.filter((link) => link.hreflang === hreflang)
      if (matches.length !== 1) {
        fail(`${label}: expected exactly 1 hreflang="${hreflang}" link, found ${matches.length}`)
      } else if (matches[0].href !== href) {
        fail(
          `${label}: hreflang="${hreflang}" href is ${JSON.stringify(matches[0].href)}, expected ${JSON.stringify(href)}`,
        )
      }
    }

    const htmlTags = parseTags(page, 'html')
    if (htmlTags.length !== 1) {
      fail(`${label}: expected exactly 1 <html> tag, found ${htmlTags.length}`)
    } else if (htmlTags[0].lang !== route.lang) {
      fail(`${label}: <html lang> is ${JSON.stringify(htmlTags[0].lang)}, expected ${JSON.stringify(route.lang)}`)
    }
  }
}

function verifyRedirects() {
  const known = new Set(routes.map((route) => route.path))
  for (const { from, to } of redirects) {
    const label = `redirect ${from}`
    if (known.has(from)) fail(`${label}: is also a route`)
    if (!known.has(to)) fail(`${label}: target ${JSON.stringify(to)} is not a route`)
    const page = readHtml(shellPath(from))
    if (page === null) {
      fail(`${label}: missing page`)
      continue
    }
    const target = routeUrl(to)
    checkLink(page, label, (link) => link.rel === 'canonical', 'canonical link', target)
    checkMeta(page, label, 'name', 'robots', 'noindex, follow')
    if (!page.includes(`content="0; url=${new URL(target).pathname}"`)) fail(`${label}: does not lead to ${target}`)
  }
}

function verifyNotFound() {
  const file = join(DIST, '404.html')
  const page = readHtml(file)
  if (page === null) {
    fail('404: missing dist/404.html')
    return
  }
  checkMeta(page, '404', 'name', 'robots', 'noindex, follow')
  const canonical = parseTags(page, 'link').filter((link) => link.rel === 'canonical')
  const alternates = parseTags(page, 'link').filter(
    (link) => link.rel === 'alternate' && link.hreflang !== undefined,
  )
  const ogUrl = parseTags(page, 'meta').filter((meta) => meta.property === 'og:url')
  if (canonical.length !== 0) {
    fail(`404: expected no canonical link, found ${canonical.length}`)
  }
  if (alternates.length !== 0) {
    fail(`404: expected no hreflang links, found ${alternates.length}`)
  }
  if (ogUrl.length !== 0) {
    fail(`404: expected no og:url meta, found ${ogUrl.length}`)
  }
  if (!/<title\b[^>]*>[^<]+<\/title>/i.test(page)) {
    fail('404: missing or empty <title>')
  }
  const descriptions = parseTags(page, 'meta').filter((meta) => meta.name === 'description')
  if (descriptions.length !== 1 || !descriptions[0].content) {
    fail('404: missing or duplicate meta description')
  }
  if (/hreflang=/i.test(page)) {
    fail('404: page still contains hreflang markup')
  }
}

function verifySitemapAndRobots() {
  const sitemapFile = join(DIST, 'sitemap.xml')
  const sitemap = readFileSyncOrNull(sitemapFile)
  if (sitemap === null) {
    fail('sitemap: missing dist/sitemap.xml')
  } else {
    const expected = new Map()
    for (const route of routes) {
      const pair = languagePair(route.path)
      expected.set(routeUrl(route.path), {
        en: routeUrl(pair.en),
        'pt-BR': routeUrl(pair.pt),
        'x-default': routeUrl(pair.en),
      })
    }
    const actual = new Map()
    for (const match of sitemap.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/gi)) {
      const block = match[1]
      const locMatch = block.match(/<loc>\s*([\s\S]*?)\s*<\/loc>/i)
      if (!locMatch) {
        fail('sitemap: <url> entry is missing <loc>')
        continue
      }
      const loc = decodeEntities(locMatch[1].trim())
      if (actual.has(loc)) {
        fail(`sitemap: duplicate <loc> ${loc}`)
        continue
      }
      const alternates = {}
      for (const linkMatch of block.matchAll(/<xhtml:link\b([^>]*)\/?>/gi)) {
        const attrs = parseAttrs(linkMatch[1])
        if (attrs.hreflang !== undefined) {
          if (alternates[attrs.hreflang] !== undefined) {
            fail(`sitemap: duplicate hreflang="${attrs.hreflang}" for ${loc}`)
          }
          alternates[attrs.hreflang] = attrs.href
        }
      }
      actual.set(loc, alternates)
    }

    for (const [loc, alternates] of expected) {
      if (!actual.has(loc)) {
        fail(`sitemap: missing route ${loc}`)
        continue
      }
      const got = actual.get(loc)
      for (const [hreflang, href] of Object.entries(alternates)) {
        if (got[hreflang] !== href) {
          fail(
            `sitemap: ${loc} hreflang="${hreflang}" is ${JSON.stringify(got[hreflang])}, expected ${JSON.stringify(href)}`,
          )
        }
      }
      const extra = Object.keys(got).filter((key) => !(key in alternates))
      if (extra.length > 0) {
        fail(`sitemap: ${loc} has unexpected hreflang entries: ${extra.join(', ')}`)
      }
    }
    for (const loc of actual.keys()) {
      if (!expected.has(loc)) {
        fail(`sitemap: entry does not match any generated route shell: ${loc}`)
      }
    }
  }

  const robotsFile = join(DIST, 'robots.txt')
  const robots = readFileSyncOrNull(robotsFile)
  if (robots === null) {
    fail('robots: missing dist/robots.txt')
  } else {
    const sitemapLine = `Sitemap: ${SITEMAP_URL}`
    const lines = robots.split(/\r?\n/).map((line) => line.trim())
    if (!lines.includes(sitemapLine)) {
      fail(`robots: expected a "${sitemapLine}" line`)
    }
  }
}

function readFileSyncOrNull(file) {
  if (!existsSync(file) || !statSync(file).isFile()) {
    return null
  }
  return readFileSync(file, 'utf8')
}

function listHtmlFiles(directory) {
  const files = []
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === 'dbt-docs') {
      // Generated by `dbt docs generate` at deploy time; its single-file app
      // contains template strings rather than static content links.
      continue
    }
    const full = join(directory, entry.name)
    if (entry.isDirectory()) {
      files.push(...listHtmlFiles(full))
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      files.push(full)
    }
  }
  return files
}

function verifyInternalLinks() {
  if (!existsSync(DIST)) {
    fail(`dist: directory not found at ${DIST}`)
    return
  }
  const htmlFiles = listHtmlFiles(DIST)
  for (const file of htmlFiles) {
    const page = readFileSync(file, 'utf8')
    const pageLabel = relative(DIST, file).split(sep).join('/')
    const refs = []
    for (const anchor of parseTags(page, 'a')) {
      if (anchor.href) refs.push(anchor.href)
    }
    for (const link of parseTags(page, 'link')) {
      if (!link.href) continue
      if (link.rel === 'canonical' || link.rel === 'alternate') continue
      refs.push(link.href)
    }
    for (const script of parseTags(page, 'script')) {
      if (script.src) refs.push(script.src)
    }
    for (const image of parseTags(page, 'img')) {
      if (image.src) refs.push(image.src)
    }

    const baseUrl = new URL(BASE_PATH + pageLabel, SITE_ROOT)
    for (const ref of new Set(refs)) {
      const trimmed = ref.trim()
      if (
        trimmed === '' ||
        trimmed.startsWith('#') ||
        /^(?:mailto|tel|javascript|data):/i.test(trimmed) ||
        trimmed.startsWith('//')
      ) {
        continue
      }
      let url
      try {
        url = new URL(trimmed, baseUrl)
      } catch {
        fail(`${pageLabel}: invalid internal URL ${JSON.stringify(trimmed)}`)
        continue
      }
      if (url.origin !== SITE_ROOT.origin) {
        continue
      }
      if (!url.pathname.startsWith(BASE_PATH)) {
        fail(`${pageLabel}: internal link ${JSON.stringify(trimmed)} points outside ${BASE_PATH}`)
        continue
      }
      let decoded
      try {
        decoded = decodeURIComponent(url.pathname.slice(BASE_PATH.length))
      } catch {
        fail(`${pageLabel}: invalid percent-encoding in ${JSON.stringify(trimmed)}`)
        continue
      }
      const target = resolve(DIST, decoded)
      const distPrefix = DIST.endsWith(sep) ? DIST : `${DIST}${sep}`
      if (target !== DIST && !target.startsWith(distPrefix)) {
        fail(`${pageLabel}: internal link ${JSON.stringify(trimmed)} escapes dist/`)
        continue
      }
      const fileExists = existsSync(target) && statSync(target).isFile()
      const routeExists =
        existsSync(target) && statSync(target).isDirectory() && existsSync(join(target, 'index.html'))
      if (!fileExists && !routeExists) {
        fail(
          `${pageLabel}: internal link ${JSON.stringify(trimmed)} does not resolve to a file or route shell`,
        )
      }
    }
  }
}

if (!existsSync(DIST)) {
  console.error(`verify_dist: dist directory not found at ${DIST}; run npm run build first`)
  process.exit(1)
}

verifyRouteShells()
verifyRedirects()
verifyNotFound()
verifySitemapAndRobots()
verifyInternalLinks()

if (errors.length > 0) {
  console.error(`verify_dist: FAILED with ${errors.length} issue(s):`)
  for (const error of errors) {
    console.error(`  - ${error}`)
  }
  process.exit(1)
}

console.log(
  `verify_dist: OK — ${routes.length} route shells, ${redirects.length} redirects, 404, sitemap/robots and internal links verified in ${DIST}`,
)
