import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock3, Database, FileWarning, GitBranch, Sigma } from 'lucide-react'
import { formatDecimal, formatNumber, p01, p02 } from '../data'
import type { Lang } from '../content/types'
import { useCountUp } from '../lib/useCountUp'
import { useLang } from '../lib/useLang'
import { useSeo } from '../lib/useSeo'
import { Button } from '../components/ui/button'

const icons = {
  pipeline: GitBranch,
  clock: Clock3,
  uncertainty: Sigma,
  limits: FileWarning,
} as const

function lanePct(lane: string): number {
  return p01.lanes.find((row) => row.lane === lane)?.late_pct ?? 0
}

function Kpi({
  label,
  value,
  note,
  tone = 'ink',
  delay,
  children,
}: {
  label: string
  value: string
  note: string
  tone?: 'ink' | 'late' | 'brand'
  delay: string
  children?: React.ReactNode
}) {
  const color = tone === 'late' ? 'text-late' : tone === 'brand' ? 'text-brand' : 'text-ink'
  return (
    <div
      className="lift anim-rise rounded-xl border border-rule bg-surface p-5"
      style={{ '--d': delay } as React.CSSProperties}
    >
      <p className="text-[13px] text-muted">{label}</p>
      <p className={`mt-2 font-sans text-[2.5rem] font-semibold leading-none tracking-[-0.03em] ${color}`}>
        {value}
      </p>
      {children}
      <p className="mt-3 text-[13px] leading-snug text-muted">{note}</p>
    </div>
  )
}

function Dashboard({ lang }: { lang: Lang }) {
  const { t, project, path } = useLang()
  const d = t.home.dashboard
  const [kind, setKind] = useState<string>('all')

  const lateRj = lanePct('SP -> RJ')
  const lateSp = lanePct('SP -> SP')
  const lateRjRj = lanePct('RJ -> RJ')
  const model = p02.models[p02.selected_model.kind as 'logistic' | 'boosting']
  const top = model.metrics.top_decile

  const orders = useCountUp(p01.totals.orders)
  const late = useCountUp(lateRj)
  const recall = useCountUp(top.recall * 100)
  const studies = useCountUp(t.home.projects.filter((item) => !item.placeholder).length, 900)

  const kinds = [...new Set(t.home.projects.map((item) => item.kind))]
  const [query, setQuery] = useState('')
  const needle = query.trim().toLowerCase()
  const rows = t.home.projects.filter(
    (item) =>
      (kind === 'all' || item.kind === kind) &&
      (!needle || JSON.stringify(item).toLowerCase().includes(needle)),
  )
  const lanes = [
    { label: 'SP → SP', value: lateSp, hot: false },
    { label: 'RJ → RJ', value: lateRjRj, hot: false },
    { label: 'SP → RJ', value: lateRj, hot: true },
  ]
  const maxLane = Math.max(...lanes.map((lane) => lane.value))

  return (
    <div className="mx-auto max-w-site px-4 pb-14 pt-8 sm:px-6 lg:px-8 lg:pt-12">
      <div className="anim-rise">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{t.home.eyebrow}</p>
        <h1 className="mt-3 max-w-[22ch] font-sans text-[2.2rem] font-semibold leading-[1.06] tracking-[-0.03em] text-ink sm:text-[2.9rem]">
          {d.heading}
        </h1>
        <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-ink-soft">{d.lead}</p>
      </div>

      <div className="anim-rise mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-rule bg-surface px-5 py-4">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-2 font-mono text-sm font-semibold text-brand"
          aria-hidden="true"
        >
          AT
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-ink">{t.about.title}</p>
          <p className="text-sm text-ink-soft">
            {t.about.lookingFor} <span className="text-muted">SQL · dbt · Python</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {t.about.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex h-9 items-center rounded-lg border border-rule px-3 text-sm text-ink-soft no-underline transition-colors hover:border-brand hover:text-brand"
            >
              {link.label}
            </a>
          ))}
          <Link
            to={path('/about')}
            className="inline-flex h-9 items-center rounded-lg bg-ink px-3 text-sm font-medium text-paper no-underline"
          >
            {t.nav.about}
          </Link>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label={d.kpis.studies.label}
          value={formatNumber(Math.round(studies), lang)}
          note={d.kpis.studies.note}
          delay="0.05s"
        />
        <Kpi
          label={d.kpis.orders.label}
          value={formatNumber(Math.round(orders), lang)}
          note={d.kpis.orders.note}
          delay="0.1s"
        >
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
            <div className="anim-bar h-1.5 rounded-full bg-brand" style={{ '--d': '0.4s' } as React.CSSProperties} />
          </div>
        </Kpi>
        <Kpi
          label={d.kpis.lane.label}
          value={`${formatDecimal(late, lang, 2)}%`}
          note={d.kpis.lane.note.replace('{value}', formatDecimal(lateSp, lang, 2))}
          tone="late"
          delay="0.15s"
        >
          <p className="mt-3 text-[13px] leading-snug text-late">{d.kpis.lane.window}</p>
        </Kpi>
        <Kpi
          label={d.kpis.recall.label}
          value={`${formatDecimal(recall, lang, 1)}%`}
          note={d.kpis.recall.note.replace('{value}', formatDecimal(top.lift, lang, 2))}
          tone="brand"
          delay="0.2s"
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <section
          className="anim-rise rounded-xl border border-rule bg-surface p-6"
          style={{ '--d': '0.25s' } as React.CSSProperties}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-sans text-xl font-semibold tracking-[-0.01em] text-ink">{d.chart.title}</h2>
            <span className="font-mono text-[11px] text-muted">{d.chart.source}</span>
          </div>
          <p className="mb-6 mt-1.5 text-sm text-muted">{d.chart.subtitle}</p>
          <div className="grid grid-cols-[4.5rem_minmax(0,1fr)_3.6rem] items-center gap-x-3 gap-y-4 text-sm">
            {lanes.map((lane, index) => (
              <div key={lane.label} className="contents">
                <span className={lane.hot ? 'font-semibold text-late' : 'text-ink-soft'}>{lane.label}</span>
                <div className="h-3 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                  <div
                    className={`anim-bar h-3 rounded-full ${lane.hot ? 'bg-late' : 'bg-brand'}`}
                    style={{ width: `${(lane.value / maxLane) * 100}%`, '--d': `${0.4 + index * 0.1}s` } as React.CSSProperties}
                  />
                </div>
                <span className={`text-right font-mono ${lane.hot ? 'text-late' : 'text-ink'}`}>
                  {formatDecimal(lane.value, lang, 2)}%
                </span>
              </div>
            ))}
          </div>
          <p className="mt-5 text-sm leading-relaxed text-ink-soft">{d.kpis.lane.window}</p>
          <p className="mt-4 border-t border-rule pt-4 text-sm leading-relaxed text-muted">{d.chart.question}</p>
        </section>

        <section
          className="anim-rise flex flex-col gap-4 rounded-xl border border-rule bg-surface p-6"
          style={{ '--d': '0.3s' } as React.CSSProperties}
        >
          <h2 className="font-sans text-xl font-semibold tracking-[-0.01em] text-ink">{d.pipeline.title}</h2>
          <div className="flex items-center gap-1.5 font-mono text-xs" aria-hidden="true">
            {d.pipeline.steps.map((step, index) => (
              <div key={step} className="contents">
                <span
                  className={`rounded-md border px-2 py-1 ${index === d.pipeline.steps.length - 1 ? 'border-ink bg-ink text-paper' : 'border-rule text-ink-soft'}`}
                >
                  {step}
                </span>
                {index < d.pipeline.steps.length - 1 ? (
                  <span className="wire">
                    <i style={{ '--d': `${index * 0.6}s` } as React.CSSProperties} />
                  </span>
                ) : null}
              </div>
            ))}
          </div>
          <p className="text-sm leading-relaxed text-muted">{d.pipeline.body}</p>
          <div className="mt-auto rounded-lg border border-late/40 bg-late/10 p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-late">{d.limitation.label}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{d.limitation.body}</p>
          </div>
        </section>
      </div>

      <section
        className="anim-rise mt-4 flex flex-wrap items-center gap-x-8 gap-y-4 rounded-xl border border-rule bg-surface p-6"
        style={{ '--d': '0.32s' } as React.CSSProperties}
      >
        <div className="min-w-0 flex-1 basis-80">
          <h2 className="font-sans text-xl font-semibold tracking-[-0.01em] text-ink">{d.engineering.title}</h2>
          <p className="mt-1.5 max-w-[70ch] text-sm leading-relaxed text-muted">{d.engineering.body}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
          {d.engineering.steps.map((step, index) => (
            <div key={step} className="contents">
              <span className="rounded-md border border-rule px-2 py-1 text-ink-soft">{step}</span>
              {index < d.engineering.steps.length - 1 ? <span className="text-muted" aria-hidden="true">→</span> : null}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="https://AndersonTavares0.github.io/applied-data-science/dbt-docs/"
            className="inline-flex h-9 items-center rounded-lg border border-rule px-3 text-sm text-ink-soft no-underline transition-colors hover:border-brand hover:text-brand"
          >
            {d.engineering.docs}
          </a>
          <a
            href="https://github.com/AndersonTavares0/applied-data-science"
            className="inline-flex h-9 items-center rounded-lg border border-rule px-3 text-sm text-ink-soft no-underline transition-colors hover:border-brand hover:text-brand"
          >
            {d.engineering.repo}
          </a>
        </div>
      </section>

      <section
        id="projects"
        className="anim-rise mt-4 overflow-hidden rounded-xl border border-rule bg-surface"
        style={{ '--d': '0.35s' } as React.CSSProperties}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-6 py-4">
          <h2 className="font-sans text-xl font-semibold tracking-[-0.01em] text-ink">{d.studies.title}</h2>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={d.studies.search}
            aria-label={d.studies.search}
            className="h-9 w-full rounded-lg border border-rule bg-paper px-3 text-sm text-ink outline-none placeholder:text-muted focus:border-brand sm:w-56"
          />
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={d.studies.title}>
            {['all', ...kinds].map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={kind === key}
                onClick={() => setKind(key)}
                className={`min-h-9 rounded-lg border px-3.5 text-sm transition-colors ${
                  kind === key
                    ? 'border-rule bg-surface-2 text-ink'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                {key === 'all' ? d.studies.all : key}
              </button>
            ))}
          </div>
        </div>
        <div className="table-scroll">
          <div className="min-w-[44rem]">
            <div className="grid grid-cols-[minmax(0,2.4fr)_minmax(0,1.3fr)_minmax(0,2fr)_7rem] gap-4 px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
              <span>{d.studies.columns.study}</span>
              <span>{d.studies.columns.method}</span>
              <span>{d.studies.columns.result}</span>
              <span>{d.studies.columns.status}</span>
            </div>
            {rows.length === 0 ? <p className="border-t border-rule px-6 py-8 text-center text-sm text-muted">{d.studies.empty}</p> : null}
            {rows.map((item) => (
              <Link
                key={item.slug}
                to={project(item.slug)}
                className="grid grid-cols-[minmax(0,2.4fr)_minmax(0,1.3fr)_minmax(0,2fr)_7rem] items-center gap-4 border-t border-rule px-6 py-4 text-ink no-underline transition-colors hover:bg-surface-2"
              >
                <span>
                  <span className="font-mono text-xs text-brand">
                    {item.number} · {item.kind}
                  </span>
                  <span className="mt-1 block text-[1.05rem] font-medium leading-snug">{item.title}</span>
                </span>
                <span className="text-sm text-muted">{item.method}</span>
                <span className="text-sm leading-snug text-ink-soft">{item.headline}</span>
                <span className="font-mono text-xs text-ink-soft">
                  ● {item.placeholder ? d.studies.awaiting : t.common.published}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export function HomePage() {
  const { lang, t, path } = useLang()
  const home = t.home
  useSeo(home.metaTitle, home.metaDescription, lang)

  return (
    <>
      <Dashboard lang={lang} />

      <section className="mx-auto max-w-site px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_2fr] lg:gap-14">
          <div>
            <h2 className="font-display text-[1.9rem] font-semibold leading-tight tracking-[-0.02em]">
              {home.work.heading}
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">{home.work.intro}</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {home.work.items.map((item) => {
              const Icon = icons[item.icon as keyof typeof icons] ?? Database
              return (
                <div key={item.title} className="border-t border-rule pt-4">
                  <Icon className="h-4 w-4 text-brand" aria-hidden="true" />
                  <h3 className="mt-3 text-base font-semibold text-ink">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{item.body}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-site px-4 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 rounded-xl border border-rule bg-surface p-7 shadow-plate sm:p-10 lg:grid-cols-[1.6fr_1fr] lg:items-end">
          <div>
            <h2 className="max-w-[24ch] font-display text-[1.9rem] font-semibold leading-tight tracking-[-0.02em] sm:text-[2.2rem]">
              {home.closing.heading}
            </h2>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink-soft">
              {home.closing.body}
            </p>
          </div>
          <div className="lg:text-right">
            <Button asChild variant="outline">
              <Link to={path('/about')}>
                {home.closing.cta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
