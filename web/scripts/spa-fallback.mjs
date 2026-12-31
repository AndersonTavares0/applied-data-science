// GitHub Pages has no server-side rewrites. Emit the built shell at every
// public route so direct links return 200 with route-specific metadata, and
// keep 404.html for unknown paths (BrowserRouter renders the in-app not-found).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import seo from '../src/seo.json' with { type: 'json' }

const site = 'https://AndersonTavares0.github.io/applied-data-science'

const projects = [
  'route-or-period',
  'pipeline-reliability',
  'retail-analytics',
  'late-delivery',
  'slm-viability',
  'voice-of-customer',
  'focus-vs-naive',
  'cvm-leverage',
]

/** English path and the entry of seo.json that names it. */
const pages = [
  ['', 'home'],
  ['about', 'about'],
  ...projects.map((slug) => [`projects/${slug}`, slug]),
  ...projects.map((slug) => [`projects/${slug}/report`, `report:${slug}`]),
]

export const routes = pages.flatMap(([path, key]) => [
  { path, lang: 'en', ...seo[key].en },
  { path: path ? `pt/${path}` : 'pt', lang: 'pt-BR', ...seo[key].pt },
])

/** Addresses of the previous site and where each one leads now. */
export const redirects = [
  ['archive', ''],
  ['method', 'about'],
  ['projects', ''],
  ['collections/olist', ''],
  ['collections/reliability', ''],
  ['collections/tested-claims', ''],
].flatMap(([from, to]) => [
  { from, to, lang: 'en' },
  { from: `pt/${from}`, to: to ? `pt/${to}` : 'pt', lang: 'pt-BR' },
])

export const notFound = {
  title: 'Page not found | Anderson Tavares',
  description:
    'This page does not exist. Go back to the start to see the eight projects.',
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function assertMatches(html, pattern, label, expected = 1) {
  const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`
  const matches = html.match(new RegExp(pattern.source, flags)) ?? []
  if (matches.length !== expected) {
    throw new Error(
      `spa-fallback: expected ${expected} match(es) for ${label}, found ${matches.length}`,
    )
  }
  return matches
}

function replaceCaptured(html, pattern, value, label) {
  assertMatches(html, pattern, label)
  return html.replace(pattern, (_match, prefix, suffix) => `${prefix}${escapeHtml(value)}${suffix}`)
}

function removeChecked(html, pattern, label, expected = 1) {
  assertMatches(html, pattern, label, expected)
  const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`
  return html.replace(new RegExp(pattern.source, flags), '')
}

export function routeUrl(path) {
  return path ? `${site}/${path}` : `${site}/`
}

export function languagePair(path) {
  if (path === 'pt') return { en: '', pt: 'pt' }
  if (path.startsWith('pt/')) return { en: path.slice(3), pt: path }
  return { en: path, pt: path ? `pt/${path}` : 'pt' }
}

export function withMetadata(html, route) {
  const pair = languagePair(route.path)
  const url = routeUrl(route.path)
  const enUrl = routeUrl(pair.en)
  const ptUrl = routeUrl(pair.pt)
  const isPt = route.lang === 'pt-BR'
  const locale = isPt ? 'pt_BR' : 'en_US'
  const alternateLocale = isPt ? 'en_US' : 'pt_BR'

  let out = html
  out = replaceCaptured(out, /(<html lang=")[^"]*(")/, route.lang, 'html lang')
  out = replaceCaptured(out, /(<title>)[^<]*(<\/title>)/, route.title, 'title')
  out = replaceCaptured(
    out,
    /(<meta\s+name="description"\s+content=")[^"]*(")/,
    route.description,
    'meta description',
  )
  out = replaceCaptured(out, /(<meta\s+name="robots"\s+content=")[^"]*(")/, 'index, follow', 'robots')
  out = replaceCaptured(
    out,
    /(<link\s+rel="canonical"\s+href=")[^"]*(")/,
    url,
    'canonical',
  )
  out = replaceCaptured(
    out,
    /(<link\s+rel="alternate"\s+hreflang="en"\s+href=")[^"]*(")/,
    enUrl,
    'hreflang en',
  )
  out = replaceCaptured(
    out,
    /(<link\s+rel="alternate"\s+hreflang="pt-BR"\s+href=")[^"]*(")/,
    ptUrl,
    'hreflang pt-BR',
  )
  out = replaceCaptured(
    out,
    /(<link\s+rel="alternate"\s+hreflang="x-default"\s+href=")[^"]*(")/,
    enUrl,
    'hreflang x-default',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+property="og:title"\s+content=")[^"]*(")/,
    route.title,
    'og:title',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+property="og:description"\s+content=")[^"]*(")/,
    route.description,
    'og:description',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+property="og:url"\s+content=")[^"]*(")/,
    url,
    'og:url',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+property="og:locale"\s+content=")[^"]*(")/,
    locale,
    'og:locale',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+property="og:locale:alternate"\s+content=")[^"]*(")/,
    alternateLocale,
    'og:locale:alternate',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+name="twitter:title"\s+content=")[^"]*(")/,
    route.title,
    'twitter:title',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+name="twitter:description"\s+content=")[^"]*(")/,
    route.description,
    'twitter:description',
  )
  return out
}

export function withNotFoundMetadata(html) {
  let out = html
  out = replaceCaptured(out, /(<title>)[^<]*(<\/title>)/, notFound.title, '404 title')
  out = replaceCaptured(
    out,
    /(<meta\s+name="description"\s+content=")[^"]*(")/,
    notFound.description,
    '404 meta description',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+name="robots"\s+content=")[^"]*(")/,
    'noindex, follow',
    '404 robots',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+property="og:title"\s+content=")[^"]*(")/,
    notFound.title,
    '404 og:title',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+property="og:description"\s+content=")[^"]*(")/,
    notFound.description,
    '404 og:description',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+name="twitter:title"\s+content=")[^"]*(")/,
    notFound.title,
    '404 twitter:title',
  )
  out = replaceCaptured(
    out,
    /(<meta\s+name="twitter:description"\s+content=")[^"]*(")/,
    notFound.description,
    '404 twitter:description',
  )
  out = removeChecked(
    out,
    /[ \t]*<link\s+rel="canonical"[^>]*>\r?\n?/,
    '404 canonical removal',
  )
  out = removeChecked(
    out,
    /[ \t]*<link\s+rel="alternate"\s+hreflang="[^"]*"[^>]*>\r?\n?/,
    '404 hreflang removal',
    3,
  )
  out = removeChecked(
    out,
    /[ \t]*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>\r?\n?/,
    '404 og:url removal',
  )
  return out
}

/**
 * GitHub Pages cannot redirect on the server. The old address becomes a page that
 * moves on by itself, keeps a plain link for readers without automatic refresh, and
 * tells search engines that the target is the real page.
 */
export function redirectPage({ to, lang }) {
  const url = routeUrl(to)
  const isPt = lang === 'pt-BR'
  const text = isPt ? 'Esta página mudou de endereço.' : 'This page has moved.'
  const link = isPt ? 'Ir para a página nova' : 'Go to the new page'
  return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${text}</title>
    <meta name="robots" content="noindex, follow" />
    <meta http-equiv="refresh" content="0; url=${new URL(url).pathname}" />
    <link rel="canonical" href="${url}" />
  </head>
  <body>
    <p>${text} <a href="${new URL(url).pathname}">${link}</a></p>
  </body>
</html>
`
}

function build() {
  const dist = resolve(process.env.SPA_FALLBACK_DIST || resolve(import.meta.dirname, '..', 'dist'))
  const index = resolve(dist, 'index.html')
  const fallback = resolve(dist, '404.html')

  if (!existsSync(index)) {
    console.error('spa-fallback: dist/index.html is missing; run vite build first')
    process.exit(1)
  }

  const shell = readFileSync(index, 'utf8')
  writeFileSync(fallback, withNotFoundMetadata(shell))

  for (const route of routes) {
    const destination =
      route.path === '' ? index : resolve(dist, route.path, 'index.html')
    mkdirSync(dirname(destination), { recursive: true })
    writeFileSync(destination, withMetadata(shell, route))
  }
  for (const redirect of redirects) {
    const destination = resolve(dist, redirect.from, 'index.html')
    mkdirSync(dirname(destination), { recursive: true })
    writeFileSync(destination, redirectPage(redirect))
  }
  console.log(
    `spa-fallback: wrote dist/404.html, ${routes.length} route shells and ${redirects.length} redirects`,
  )
}

const isMain =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(resolve(process.argv[1])).href

if (isMain) {
  build()
}
