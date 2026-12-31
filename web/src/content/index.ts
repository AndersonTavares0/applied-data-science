import type { Lang, Slug } from './types'

export function getLang(pathname: string): Lang {
  return pathname === '/pt' || pathname.startsWith('/pt/') ? 'pt' : 'en'
}

export function localize(lang: Lang, path: string): string {
  if (lang === 'en') return path
  if (path === '/') return '/pt/'
  return `/pt${path}`
}

export function switchLanguagePath(pathname: string): string {
  if (pathname === '/pt' || pathname === '/pt/') return '/'
  if (pathname.startsWith('/pt/')) return pathname.slice(3) || '/'
  return pathname === '/' ? '/pt/' : `/pt${pathname}`
}

export function projectPath(lang: Lang, slug: Slug): string {
  return localize(lang, `/projects/${slug}`)
}

/** Reading order of the projects: the two main cases first. */
export const storyOrder: Slug[] = [
  'route-or-period',
  'pipeline-reliability',
  'retail-analytics',
  'late-delivery',
  'slm-viability',
  'voice-of-customer',
  'focus-vs-naive',
  'cvm-leverage',
]
