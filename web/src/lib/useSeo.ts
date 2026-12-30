import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import type { Lang } from '../content/types'

const SITE = 'https://AndersonTavares0.github.io/applied-data-science'

const KNOWN_ROUTES: RegExp[] = [
  /^\/$/,
  /^\/pt$/,
  /^\/archive$/,
  /^\/pt\/archive$/,
  /^\/method$/,
  /^\/pt\/method$/,
  /^\/(?:pt\/)?collections\/(?:olist|tested-claims|reliability)$/,
  /^\/(?:pt\/)?projects\/(?:retail-analytics|late-delivery|voice-of-customer|route-or-period|focus-vs-naive|cvm-leverage|pipeline-reliability|slm-viability)$/,
  /^\/about$/,
  /^\/pt\/about$/,
]

function normalizePath(pathname: string): string {
  const collapsed = `/${pathname}`.replace(/\/+/g, '/')
  return collapsed.length > 1 ? collapsed.replace(/\/+$/, '') : '/'
}

function canonicalFor(path: string): string {
  return path === '/' ? `${SITE}/` : `${SITE}${path}`
}

function languagePair(path: string): { en: string; pt: string } {
  if (path === '/pt') return { en: '/', pt: '/pt' }
  if (path.startsWith('/pt/')) return { en: path.slice(3) || '/', pt: path }
  return { en: path, pt: path === '/' ? '/pt' : `/pt${path}` }
}

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attribute, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function removeMeta(attribute: 'name' | 'property', key: string) {
  document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)?.remove()
}

function setAlternateLink(hreflang: string, href: string) {
  let link = document.head.querySelector<HTMLLinkElement>(
    `link[rel="alternate"][hreflang="${hreflang}"]`,
  )
  if (!link) {
    link = document.createElement('link')
    link.rel = 'alternate'
    link.setAttribute('hreflang', hreflang)
    document.head.appendChild(link)
  }
  link.setAttribute('href', href)
}

function removeAlternateLinks() {
  for (const link of document.head.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]')) {
    link.remove()
  }
}

export function useSeo(title: string, description: string, lang: Lang) {
  const { pathname } = useLocation()

  useEffect(() => {
    const path = normalizePath(pathname)
    const isKnown = KNOWN_ROUTES.some((pattern) => pattern.test(path))

    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en'
    document.title = title
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:locale', lang === 'pt' ? 'pt_BR' : 'en_US')
    setMeta('property', 'og:locale:alternate', lang === 'pt' ? 'en_US' : 'pt_BR')
    setMeta('name', 'twitter:title', title)
    setMeta('name', 'twitter:description', description)

    if (!isKnown) {
      setMeta('name', 'robots', 'noindex, follow')
      document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.remove()
      removeMeta('property', 'og:url')
      removeAlternateLinks()
      return
    }

    setMeta('name', 'robots', 'index, follow')
    const canonicalUrl = canonicalFor(path)
    setMeta('property', 'og:url', canonicalUrl)

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.setAttribute('href', canonicalUrl)

    const pair = languagePair(path)
    setAlternateLink('en', canonicalFor(pair.en))
    setAlternateLink('pt-BR', canonicalFor(pair.pt))
    setAlternateLink('x-default', canonicalFor(pair.en))
  }, [title, description, lang, pathname])
}
