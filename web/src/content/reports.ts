import type { Lang, SiteContent } from './types'

const cache: Partial<Record<Lang, SiteContent>> = {}

/**
 * Load the long copy of the technical reports on demand for a single language
 * so English readers do not download the Portuguese bundle (and vice versa).
 */
export async function loadReportCopy(lang: Lang): Promise<SiteContent> {
  const cached = cache[lang]
  if (cached) return cached

  const content = lang === 'pt' ? (await import('./pt')).pt : (await import('./en')).en
  cache[lang] = content
  return content
}

export function getCachedReportCopy(lang: Lang): SiteContent | undefined {
  return cache[lang]
}
