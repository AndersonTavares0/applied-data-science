import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import type { Lang, Slug } from '../content/types'
import seo from '../seo.json'

const SITE = 'https://AndersonTavares0.github.io/applied-data-science'

export type SeoKey = 'home' | 'about' | Slug | `report:${Slug}`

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

function setLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]`
  let link = document.head.querySelector<HTMLLinkElement>(selector)
  if (!link) {
    link = document.createElement('link')
    link.rel = rel
    if (hreflang) link.setAttribute('hreflang', hreflang)
    document.head.appendChild(link)
  }
  link.setAttribute('href', href)
}

function describe(title: string, description: string, lang: Lang) {
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en'
  document.title = title
  setMeta('name', 'description', description)
  setMeta('property', 'og:title', title)
  setMeta('property', 'og:description', description)
  setMeta('property', 'og:locale', lang === 'pt' ? 'pt_BR' : 'en_US')
  setMeta('property', 'og:locale:alternate', lang === 'pt' ? 'en_US' : 'pt_BR')
  setMeta('name', 'twitter:title', title)
  setMeta('name', 'twitter:description', description)
}

/** Metadata of a published page, from the same file the static shells are built from. */
export function useSeo(key: SeoKey, lang: Lang) {
  const { pathname } = useLocation()
  useEffect(() => {
    const { title, description } = seo[key][lang]
    describe(title, description, lang)
    const path = normalizePath(pathname)
    const pair = languagePair(path)
    setMeta('name', 'robots', 'index, follow')
    setMeta('property', 'og:url', canonicalFor(path))
    setLink('canonical', canonicalFor(path))
    setLink('alternate', canonicalFor(pair.en), 'en')
    setLink('alternate', canonicalFor(pair.pt), 'pt-BR')
    setLink('alternate', canonicalFor(pair.en), 'x-default')
  }, [key, lang, pathname])
}

/** An address that does not exist: kept out of search, with no canonical. */
export function useNotFoundSeo(title: string, description: string, lang: Lang) {
  useEffect(() => {
    describe(title, description, lang)
    setMeta('name', 'robots', 'noindex, follow')
    for (const node of document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang], meta[property="og:url"]')) node.remove()
  }, [title, description, lang])
}
