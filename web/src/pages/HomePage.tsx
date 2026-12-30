import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, ChevronDown, ExternalLink } from 'lucide-react'
import { formatDecimal, formatNumber, formatPct, formatPp, pctOf } from '../data/format'
import { p04 } from '../data/p04'
import type { CollectionSlug, Lang } from '../content/types'
import { useLang } from '../lib/useLang'
import { useSeo } from '../lib/useSeo'
import { laneColors } from '../components/charts/chartTheme'
import { Button } from '../components/ui/button'
import { ScrollTable } from '../components/ui/ScrollTable'
import {
  EvidenceBadge,
  dataArtifactUrl,
  evidenceStatusMeta,
  studyProvenance,
} from '../components/ui/EvidenceBadge'

interface QuarterPoint {
  key: string
  label: string
  rjPct: number
  rjLate: number
  rjOrders: number
  spPct: number
  spLate: number
  spOrders: number
  isEpisode: boolean
}

function quarterLabel(isoDate: string, lang: Lang): string {
  const year = isoDate.slice(0, 4)
  const month = Number(isoDate.slice(5, 7))
  const q = Math.floor((month - 1) / 3) + 1
  return lang === 'pt' ? `${q}T ${year}` : `${year} Q${q}`
}

function buildQuarterSeries(lang: Lang): QuarterPoint[] {
  const episodeSet = new Set(p04.episode)
  const keys = [
    ...new Set(
      p04.quarterly
        .map((row) => row.purchase_quarter)
        .filter((quarter) => quarter >= p04.reference_start),
    ),
  ].sort()

  return keys.map((key) => {
    const rj = p04.quarterly.find(
      (row) => row.purchase_quarter === key && row.customer_state === 'RJ',
    )
    const sp = p04.quarterly.find(
      (row) => row.purchase_quarter === key && row.customer_state === 'SP',
    )
    return {
      key,
      label: quarterLabel(key, lang),
      rjPct: rj ? pctOf(rj.late_orders, rj.delivered_orders) : 0,
      rjLate: rj?.late_orders ?? 0,
      rjOrders: rj?.delivered_orders ?? 0,
      spPct: sp ? pctOf(sp.late_orders, sp.delivered_orders) : 0,
      spLate: sp?.late_orders ?? 0,
      spOrders: sp?.delivered_orders ?? 0,
      isEpisode: episodeSet.has(key),
    }
  })
}

function BarRow({
  label,
  value,
  maxPct,
  lang,
  color,
  strong = false,
}: {
  label: string
  value: number
  maxPct: number
  lang: Lang
  color: string
  strong?: boolean
}) {
  const width = value > 0 ? Math.max(1.5, Math.min(100, (value / maxPct) * 100)) : 0
  return (
    <div className="flex items-center gap-2">
      <span className="w-[4.25rem] shrink-0 font-mono text-xs text-muted">{label}</span>
      <span className="h-3 min-w-0 flex-1 overflow-hidden rounded-sm bg-surface-2" aria-hidden="true">
        <span
          className="block h-full rounded-sm"
          style={{ width: `${width}%`, background: color }}
        />
      </span>
      <span
        className={`w-14 shrink-0 text-right font-mono text-xs tabular-nums ${
          strong ? 'font-semibold text-ink' : 'text-ink-soft'
        }`}
      >
        {formatPct(value, lang, 1)}
      </span>
    </div>
  )
}

function SpotlightFigure({ lang }: { lang: Lang }) {
  const { t, project } = useLang()
  const copy = t.home.figure
  const isPt = lang === 'pt'
  const series = buildQuarterSeries(lang)
  const inEp = p04.in_episode
  const outEp = p04.outside_episode
  const overall = p04.overall
  const episodeCount = series.filter((d) => d.isEpisode).length
  const episodeStart = quarterLabel(p04.episode[0], lang)
  const episodeEnd = quarterLabel(p04.episode[1], lang)
  const firstLabel = series[0]?.label ?? ''
  const lastLabel = series[series.length - 1]?.label ?? ''

  const preReferenceRj = p04.quarterly
    .filter((row) => row.customer_state === 'RJ' && row.purchase_quarter < p04.reference_start)
    .sort((a, b) => a.purchase_quarter.localeCompare(b.purchase_quarter))[0]

  const omittedNote = preReferenceRj
    ? isPt
      ? ` ${quarterLabel(preReferenceRj.purchase_quarter, lang)} omitido: n (RJ) = ${formatNumber(preReferenceRj.delivered_orders, lang)}.`
      : ` ${quarterLabel(preReferenceRj.purchase_quarter, lang)} omitted: n (RJ) = ${formatNumber(preReferenceRj.delivered_orders, lang)}.`
    : ''

  const title = `${
    isPt
      ? 'O gap dentro do vendedor SP → RJ concentra-se em'
      : 'The SP → RJ within-seller gap concentrates in'
  } ${episodeCount} ${isPt ? 'trimestres e cai para' : 'quarters and drops to'} ${formatPp(outEp.gap_pp, lang, 1)} ${isPt ? 'fora deles' : 'outside them'}`

  const ariaLabel = `${copy.ariaIntro} ${firstLabel}–${lastLabel}. ${copy.inEpisodeLabel} (${episodeStart}–${episodeEnd}): ${formatPp(inEp.gap_pp, lang, 1)}, ${copy.ciLabel} ${formatDecimal(inEp.ci_low_pp, lang, 1)}–${formatDecimal(inEp.ci_high_pp, lang, 1)}, ${inEp.sellers} ${copy.sellersLabel}. ${copy.outsideLabel}: ${formatPp(outEp.gap_pp, lang, 1)}, ${copy.ciLabel} ${formatDecimal(outEp.ci_low_pp, lang, 1)}–${formatDecimal(outEp.ci_high_pp, lang, 1)}, ${outEp.sellers} ${copy.sellersLabel}. ${copy.legendSp}.`

  const maxPct = Math.max(
    10,
    Math.ceil(Math.max(...series.flatMap((d) => [d.rjPct, d.spPct])) / 5) * 5,
  )
  const dataHref = dataArtifactUrl('route-or-period')
  const adr = studyProvenance['route-or-period'].decisions[0]

  const summaryStats = [
    {
      label: copy.overallLabel,
      gap: overall,
      tone: 'text-ink',
    },
    {
      label: `${copy.inEpisodeLabel} (${episodeStart}–${episodeEnd})`,
      gap: inEp,
      tone: 'text-late',
    },
    {
      label: copy.outsideLabel,
      gap: outEp,
      tone: 'text-ink',
    },
  ]

  return (
    <figure
      aria-labelledby="spotlight-title"
      className="anim-rise mt-8 rounded-xl border border-rule bg-surface p-5 shadow-plate sm:p-7"
      style={{ '--d': '0.1s' } as React.CSSProperties}
    >
      <div className="max-w-[68ch]">
        <h2
          id="spotlight-title"
          className="font-display text-[1.45rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[1.75rem]"
        >
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {copy.subtitle} {firstLabel}–{lastLabel}.{omittedNote}
        </p>
      </div>

      <div className="mt-5 border-y border-rule py-4">
        <p className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
          {copy.withinSellerLabel}
        </p>
        <dl className="mt-3 grid gap-4 sm:grid-cols-3">
          {summaryStats.map((stat) => (
            <div key={stat.label}>
              <dt className="text-xs font-medium text-ink-soft">{stat.label}</dt>
              <dd
                className={`mt-1 font-display text-2xl font-semibold leading-none tracking-[-0.02em] tabular-nums ${stat.tone}`}
              >
                {formatPp(stat.gap.gap_pp, lang, 1)}
              </dd>
              <dd className="mt-1.5 font-mono text-xs leading-snug text-muted tabular-nums">
                {copy.ciLabel} {formatDecimal(stat.gap.ci_low_pp, lang, 1)}–
                {formatDecimal(stat.gap.ci_high_pp, lang, 1)} · {stat.gap.sellers}{' '}
                {copy.sellersLabel}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-[2px]"
            style={{ background: laneColors.spRj }}
            aria-hidden="true"
          />
          SP → RJ
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-[2px]"
            style={{ background: laneColors.spSp }}
            aria-hidden="true"
          />
          {copy.legendSp}
        </span>
      </div>

      <div
        className="mt-3 divide-y divide-rule border-y border-rule"
        role="img"
        aria-label={ariaLabel}
      >
        {series.map((d) => (
          <div
            key={d.key}
            className={`grid gap-2 py-2.5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-center sm:gap-4 ${
              d.isEpisode ? 'bg-late/5' : ''
            }`}
          >
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 sm:block">
              <p
                className={`font-mono text-xs font-medium tabular-nums ${
                  d.isEpisode ? 'text-late' : 'text-ink-soft'
                }`}
              >
                {d.label}
              </p>
              {d.isEpisode ? (
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-late sm:mt-0.5">
                  {copy.episodeTag}
                </p>
              ) : null}
              <p className="font-mono text-xs text-muted tabular-nums sm:mt-0.5">
                {copy.nRjLabel} {formatNumber(d.rjOrders, lang)}
              </p>
            </div>
            <div className="space-y-1.5">
              <BarRow
                label="SP → RJ"
                value={d.rjPct}
                maxPct={maxPct}
                lang={lang}
                color={laneColors.spRj}
                strong={d.isEpisode}
              />
              <BarRow
                label="SP → SP"
                value={d.spPct}
                maxPct={maxPct}
                lang={lang}
                color={laneColors.spSp}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 border-t border-rule pt-4">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-late">
          {copy.limitLabel}
        </p>
        <p className="mt-1.5 max-w-[54ch] text-sm leading-relaxed text-ink-soft">
          {copy.limitBody}
        </p>
      </div>

      <details className="mt-4 border-t border-rule pt-3">
        <summary className="min-h-11 cursor-pointer py-3.5 font-mono text-xs uppercase tracking-[0.08em] text-muted">
          {copy.tableSummary}
        </summary>
        <ScrollTable className="mt-2" label={copy.tableSummary}>
          <table className="data-table">
            <caption className="sr-only">{copy.tableSummary}</caption>
            <thead>
              <tr>
                <th scope="col">{copy.tableQuarter}</th>
                <th scope="col">{copy.tableRj}</th>
                <th scope="col">{copy.tableSp}</th>
                <th scope="col">{copy.tableNRj}</th>
                <th scope="col">{copy.tableNSp}</th>
              </tr>
            </thead>
            <tbody>
              {series.map((d) => (
                <tr key={d.key}>
                  <td>
                    {d.label}
                    {d.isEpisode ? ` · ${copy.episodeTag}` : ''}
                  </td>
                  <td className="tabular-nums">{formatPct(d.rjPct, lang, 2)}</td>
                  <td className="tabular-nums">{formatPct(d.spPct, lang, 2)}</td>
                  <td className="tabular-nums">{formatNumber(d.rjOrders, lang)}</td>
                  <td className="tabular-nums">{formatNumber(d.spOrders, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollTable>
      </details>

      <figcaption className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule pt-3 text-xs text-muted">
        <span className="font-mono">{t.common.sourceLabel}</span>
        <a
          href={dataHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1 font-mono text-muted no-underline hover:text-brand hover:underline"
        >
          {copy.dataLinkLabel}
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
        {adr ? (
          <a
            href={adr.path}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1 font-mono text-muted no-underline hover:text-brand hover:underline"
          >
            {copy.adrLinkLabel}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        ) : null}
        <Link
          to={project('route-or-period')}
          className="inline-flex min-h-11 items-center gap-1.5 font-medium text-brand no-underline hover:underline"
        >
          {copy.cta}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </figcaption>
    </figure>
  )
}

function Dossiers() {
  const { t, path } = useLang()
  const d = t.home.dossiers
  const items = [
    { key: 'olist', data: d.olist, to: path('/collections/olist'), span: 'lg:col-span-7' },
    {
      key: 'reliability',
      data: d.reliability,
      to: path('/collections/reliability'),
      span: 'lg:col-span-5',
    },
  ]

  return (
    <section aria-labelledby="dossiers-heading" className="anim-rise mt-10">
      <div className="max-w-[70ch]">
        <h2
          id="dossiers-heading"
          className="font-display text-[1.5rem] font-semibold tracking-[-0.02em] text-ink sm:text-[1.75rem]"
        >
          {d.heading}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{d.intro}</p>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        {items.map(({ key, data, to, span }) => (
          <article
            key={key}
            className={`flex flex-col rounded-xl border border-rule bg-surface p-5 shadow-plate sm:p-6 ${span}`}
          >
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-brand">
              {data.label}
            </p>
            <h3 className="mt-2 font-display text-[1.35rem] font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-[1.5rem]">
              {data.title}
            </h3>
            <p className="mt-2.5 max-w-prose text-sm leading-relaxed text-ink-soft">
              {data.thesis}
            </p>
            <ul className="mt-4 flex-1 space-y-2.5">
              {data.points.map((point) => (
                <li
                  key={point}
                  className="flex gap-2.5 text-sm leading-relaxed text-ink-soft"
                >
                  <span
                    className="mt-2 h-1 w-1 shrink-0 rounded-full bg-brand"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <Link
              to={to}
              className="mt-5 inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-brand no-underline hover:underline"
            >
              {data.cta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>
        ))}
      </div>
    </section>
  )
}

function ArchiveStrip() {
  const { t, path } = useLang()
  const strip = t.home.archiveStrip
  return (
    <section
      aria-labelledby="archive-strip-heading"
      className="anim-rise mt-8 flex flex-col gap-4 rounded-xl border border-rule bg-surface-2/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:p-6"
      style={{ '--d': '0.16s' } as React.CSSProperties}
    >
      <div className="min-w-0 max-w-[70ch]">
        <h2
          id="archive-strip-heading"
          className="font-display text-lg font-semibold leading-snug tracking-[-0.01em] text-ink"
        >
          {strip.heading}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{strip.body}</p>
      </div>
      <Link
        to={path('/archive')}
        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 self-start rounded-md border border-brand px-4 text-sm font-semibold text-brand no-underline transition-colors hover:bg-brand hover:text-paper sm:self-auto"
      >
        {strip.cta}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  )
}

function EngineeringProof() {
  const { t, path } = useLang()
  const e = t.home.engineering
  return (
    <section
      aria-labelledby="engineering-heading"
      className="anim-rise mt-8 rounded-xl border border-rule bg-surface p-5 shadow-plate sm:p-6"
      style={{ '--d': '0.2s' } as React.CSSProperties}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
        <div className="min-w-0 max-w-[70ch] flex-1 basis-80">
          <h2
            id="engineering-heading"
            className="font-display text-xl font-semibold tracking-[-0.01em] text-ink"
          >
            {e.heading}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{e.body}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="https://AndersonTavares0.github.io/applied-data-science/dbt-docs/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1 rounded-md border border-rule px-3 text-sm text-ink-soft no-underline transition-colors hover:border-brand hover:text-brand"
          >
            {e.docs}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          <a
            href="https://github.com/AndersonTavares0/applied-data-science"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1 rounded-md border border-rule px-3 text-sm text-ink-soft no-underline transition-colors hover:border-brand hover:text-brand"
          >
            {e.repo}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-1.5 font-mono text-xs" aria-hidden="true">
        {e.steps.map((step, index) => (
          <div key={step} className="contents">
            <span
              className={`rounded-md border px-2.5 py-1 ${
                index === e.steps.length - 1
                  ? 'border-ink bg-ink text-paper'
                  : 'border-rule text-ink-soft'
              }`}
            >
              {step}
            </span>
            {index < e.steps.length - 1 ? (
              <ArrowRight className="h-3.5 w-3.5 text-muted" />
            ) : null}
          </div>
        ))}
      </div>

      <Link
        to={path('/method')}
        className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand no-underline hover:underline"
      >
        {e.methodCta}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  )
}

const indexToggle = {
  en: { show: (n: number) => `Show all ${n} studies`, hide: 'Hide the study list' },
  pt: { show: (n: number) => `Mostrar os ${n} estudos`, hide: 'Ocultar a lista de estudos' },
}

function StudiesIndex({ lang }: { lang: Lang }) {
  const { t, project } = useLang()
  const d = t.home.studies
  const [collection, setCollection] = useState<'all' | CollectionSlug>('all')
  const [query, setQuery] = useState('')
  // Phones only: eight stacked studies are a quarter of the page. A link to #projects
  // asked for the list, so it arrives open.
  const { hash } = useLocation()
  const [toggled, setToggled] = useState<boolean | null>(null)
  const open = toggled ?? hash === '#projects'

  const needle = query.trim().toLowerCase()
  const rows = t.home.projects.filter((item) => {
    const prov = studyProvenance[item.slug]
    const matchesCollection = collection === 'all' || prov.collection === collection
    const matchesQuery =
      !needle ||
      item.title.toLowerCase().includes(needle) ||
      item.question.toLowerCase().includes(needle) ||
      item.headline.toLowerCase().includes(needle) ||
      item.method.toLowerCase().includes(needle) ||
      item.tags.some((tag) => tag.toLowerCase().includes(needle))
    return matchesCollection && matchesQuery
  })

  const filters: { key: 'all' | CollectionSlug; label: string }[] = [
    { key: 'all', label: d.all },
    { key: 'olist', label: d.filterOlist },
    { key: 'tested-claims', label: d.filterArchive },
    { key: 'reliability', label: d.filterReliability },
  ]

  const usedStatuses = [...new Set(Object.values(studyProvenance).map((item) => item.status))]
  const clearFilters = () => {
    setCollection('all')
    setQuery('')
  }

  return (
    <section
      id="projects"
      aria-labelledby="studies-heading"
      className="anim-rise mt-10 overflow-hidden rounded-xl border border-rule bg-surface shadow-plate"
      style={{ '--d': '0.24s' } as React.CSSProperties}
    >
      <div className="border-b border-rule px-5 py-5 sm:px-6">
        <div className="max-w-[70ch]">
          <h2
            id="studies-heading"
            className="font-display text-xl font-semibold tracking-[-0.01em] text-ink sm:text-2xl"
          >
            {d.heading}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{d.intro}</p>
        </div>

        <button
          type="button"
          aria-expanded={open}
          aria-controls="study-filters study-list"
          onClick={() => setToggled(!open)}
          className="mt-4 flex min-h-11 w-full items-center justify-between gap-2 rounded-md border border-rule px-4 text-sm font-semibold text-brand transition-colors hover:border-brand md:hidden"
        >
          {open ? indexToggle[lang].hide : indexToggle[lang].show(t.home.projects.length)}
          <ChevronDown
            className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        <div id="study-filters" className={open ? '' : 'hidden md:block'}>
          <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="search"
                name="study-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={d.search}
                aria-label={d.search}
                className="h-11 w-full rounded-lg border border-rule bg-paper px-3 text-sm text-ink placeholder:text-muted focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:w-56"
              />
              <div className="flex flex-wrap gap-1.5" role="group" aria-label={d.heading}>
                {filters.map((filter) => (
                  <button
                    key={filter.key}
                    type="button"
                    aria-pressed={collection === filter.key}
                    onClick={() => setCollection(filter.key)}
                    className={`min-h-11 rounded-lg border px-3 text-xs font-medium transition-colors sm:text-sm ${
                      collection === filter.key
                        ? 'border-rule bg-surface-2 text-ink'
                        : 'border-transparent text-muted hover:text-ink'
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
            <p
              role="status"
              aria-live="polite"
              className="font-mono text-xs text-muted tabular-nums"
            >
              {rows.length} {d.countLabel}
            </p>
          </div>

          <details className="mt-3">
            <summary className="min-h-11 cursor-pointer py-3.5 font-mono text-xs uppercase tracking-[0.08em] text-muted">
              {d.legendSummary}
            </summary>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {usedStatuses.map((status) => {
                const meta = evidenceStatusMeta[status]
                return (
                  <li key={status} className="flex gap-2 text-xs leading-relaxed text-ink-soft">
                    <span aria-hidden="true" style={{ color: meta.colorVar }}>
                      {meta.shape}
                    </span>
                    <span>
                      <strong className="font-semibold text-ink">{meta.label[lang]}</strong> —{' '}
                      {t.home.evidenceLegend[status]}
                    </span>
                  </li>
                )
              })}
            </ul>
          </details>
        </div>
      </div>

      <div id="study-list" className={open ? '' : 'hidden md:block'}>
        <div className="hidden grid-cols-[minmax(0,2.2fr)_14.5rem_minmax(0,1.6fr)_1.5rem] gap-4 px-6 py-2.5 font-mono text-xs uppercase tracking-[0.1em] text-muted md:grid">
          <span>{d.columns.question}</span>
          <span>{d.columns.evidence}</span>
          <span>{d.columns.verdict}</span>
          <span className="sr-only">{t.common.readCase}</span>
        </div>

        {rows.length === 0 ? (
          <div className="border-t border-rule px-6 py-10 text-center">
            <p className="text-sm text-muted">{d.empty}</p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 inline-flex min-h-11 items-center rounded-md border border-brand px-4 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-paper"
            >
              {d.clear}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-rule border-t border-rule">
            {rows.map((item) => (
              <Link
                key={item.slug}
                to={project(item.slug)}
                className="group block px-5 py-4 text-ink no-underline transition-colors hover:bg-surface-2 md:grid md:grid-cols-[minmax(0,2.2fr)_14.5rem_minmax(0,1.6fr)_1.5rem] md:items-center md:gap-4 md:px-6"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-brand tabular-nums">
                      {item.number}
                    </span>
                    <span className="text-xs text-muted">{item.title}</span>
                  </div>
                  <p className="mt-1 text-[1rem] font-medium leading-snug text-ink">
                    {item.question}
                  </p>
                </div>

                <div className="mt-2.5 md:mt-0">
                  <EvidenceBadge slug={item.slug} lang={lang} />
                </div>

                <p className="mt-2 text-sm leading-snug text-ink-soft md:mt-0">{item.headline}</p>

                <span
                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand md:mt-0 md:justify-end"
                  aria-hidden="true"
                >
                  <span className="md:hidden">{t.common.readCase}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        )}
        <p className="border-t border-rule px-5 py-3 text-xs leading-relaxed text-muted sm:px-6">
          {d.pixNote}
        </p>
      </div>
    </section>
  )
}

export function HomePage() {
  const { lang, t, path } = useLang()
  const home = t.home
  useSeo(home.metaTitle, home.metaDescription, lang)

  return (
    <div className="mx-auto max-w-site px-4 pb-10 pt-8 sm:px-6 lg:px-8 lg:pt-12">
      <header className="anim-rise">
        <h1 className="max-w-[26ch] font-display text-[2.2rem] font-semibold leading-[1.06] tracking-[-0.03em] text-ink sm:text-[3rem]">
          {home.title}
        </h1>
        <p className="mt-4 max-w-[56ch] text-lg leading-relaxed text-ink-soft">{home.lead}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link to={path('/collections/olist')}>
              {home.primaryCta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="secondary" size="lg">
            <Link to={path('/collections/reliability')}>
              {home.secondaryCta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <p className="mt-4 max-w-[70ch] text-sm leading-relaxed text-muted">
          <strong className="font-semibold text-ink">{home.byline.name}</strong> — {home.byline.role}{' '}
          <Link
            to={path('/about')}
            className="inline-flex min-h-11 items-center font-medium text-brand no-underline hover:underline"
          >
            {home.byline.linkLabel}
            <ArrowRight className="ml-1 h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </p>
      </header>

      <SpotlightFigure lang={lang} />
      <Dossiers />
      <ArchiveStrip />
      <EngineeringProof />
      <StudiesIndex lang={lang} />

      <section className="anim-rise mt-10">
        <div className="grid gap-6 rounded-xl border border-rule bg-surface p-6 shadow-plate sm:p-9 lg:grid-cols-[1.6fr_1fr] lg:items-end">
          <div>
            <h2 className="max-w-[24ch] font-display text-[1.8rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[2.1rem]">
              {home.closing.heading}
            </h2>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink-soft">
              {home.closing.body}
            </p>
          </div>
          <div className="lg:text-right">
            <Button asChild variant="outline" size="lg">
              <Link to={path('/about')}>
                {home.closing.cta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
