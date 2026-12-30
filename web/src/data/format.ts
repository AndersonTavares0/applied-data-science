import type { Lang } from '../content/types'

const locales: Record<Lang, string> = { en: 'en-US', pt: 'pt-BR' }

export function formatNumber(value: number, lang: Lang, digits = 0): string {
  return new Intl.NumberFormat(locales[lang], {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)
}

export function formatPct(value: number, lang: Lang, digits = 1): string {
  return `${formatNumber(value, lang, digits)}%`
}

export function formatPp(value: number, lang: Lang, digits = 1): string {
  const sign = value > 0 ? '+' : ''
  return `${sign}${formatNumber(value, lang, digits)} pp`
}

export function formatDecimal(value: number, lang: Lang, digits = 3): string {
  return formatNumber(value, lang, digits)
}

export function formatMillions(value: number, lang: Lang): string {
  return lang === 'pt'
    ? `R$ ${formatNumber(value / 1_000_000, lang, 1)} mi`
    : `R$ ${formatNumber(value / 1_000_000, lang, 1)}m`
}

export function formatCompactNumber(value: number, lang: Lang): string {
  if (value >= 10_000) return `${formatNumber(value / 1000, lang, 0)}k`
  if (value >= 1_000) return `${formatNumber(value / 1000, lang, 1)}k`
  return formatNumber(value, lang)
}

export function formatCompactBrl(value: number, lang: Lang): string {
  if (value >= 1_000_000) {
    return `R$ ${formatNumber(value / 1_000_000, lang, 1)}${lang === 'pt' ? 'mi' : 'm'}`
  }
  if (value >= 10_000) return `R$ ${formatNumber(value / 1000, lang, 0)}k`
  return `R$ ${formatNumber(value, lang, 0)}`
}

// Axis ticks, not prose: one significant unit and no currency prefix.
export function formatCompactValue(value: number, lang: Lang): string {
  if (value >= 1_000_000) return `${formatNumber(value / 1_000_000, lang, 0)}M`
  if (value >= 1_000) return `${formatNumber(value / 1000, lang, 0)}k`
  return formatNumber(value, lang)
}

export function formatBrl(value: number, lang: Lang): string {
  return new Intl.NumberFormat(locales[lang], {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatMonth(month: string, lang: Lang, short = true): string {
  const date = new Date(`${month.slice(0, 7)}-15T00:00:00`)
  if (!short) {
    return date.toLocaleDateString(locales[lang], { month: 'short', year: 'numeric' })
  }
  const label = date.toLocaleDateString(locales[lang], { month: 'short' }).replace('.', '')
  return `${label} ’${String(date.getFullYear()).slice(2)}`
}

export function formatMonthLong(month: string, lang: Lang): string {
  const date = new Date(`${month.slice(0, 7)}-15T00:00:00`)
  return date.toLocaleDateString(locales[lang], { month: 'long', year: 'numeric' })
}

export function formatCutoff(cutoff: string, lang: Lang): string {
  return formatMonth(cutoff, lang, false)
}

/**
 * A percentage from its raw counts. The exports store percentages at two decimals, so
 * showing one of them at a single decimal rounds twice: 405/1617 is 25.046%, stored as
 * 25.05 and then printed as 25.1.
 */
export function pctOf(part: number, whole: number): number {
  return (part / whole) * 100
}
