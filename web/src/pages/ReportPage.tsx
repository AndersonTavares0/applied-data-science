import { Suspense, lazy, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ExternalLink, ListTree } from 'lucide-react'
import { storyOrder } from '../content'
import { getCachedReportCopy, loadReportCopy } from '../content/reports'
import type { ChartCopy, Lang, SectionId, SiteContent, Slug } from '../content/types'
import { useLang } from '../lib/useLang'
import { useSeo } from '../lib/useSeo'
import {
  EvidenceBadge,
  dataArtifactUrl,
  studyProvenance,
} from '../components/ui/EvidenceBadge'
import { names } from '../story/names'
import { NotFoundPage } from './NotFoundPage'

const order: SectionId[] = [
  'question',
  'why',
  'data',
  'method',
  'findings',
  'implications',
  'limitations',
  'reproduction',
]

const reportLabels: Record<
  Lang,
  Record<
    | 'back'
    | 'report'
    | 'archiveNote'
    | 'question'
    | 'verdict'
    | 'caveat'
    | 'leadFigure'
    | 'provenance'
    | 'decisions'
    | 'dataFile'
    | 'others',
    string
  >
> = {
  en: {
    back: 'Back to the explanation',
    report: 'Technical report',
    archiveNote:
      'Archival technical reference — full methodology, figures, and caveats alongside the step-by-step story.',
    question: 'Question',
    verdict: 'Verdict',
    caveat: 'Main caveat',
    leadFigure: 'Lead figure',
    provenance: 'Provenance',
    decisions: 'Decision records',
    dataFile: 'Committed data artifact',
    others: 'Other reports',
  },
  pt: {
    back: 'Voltar para a explicação',
    report: 'Relatório técnico',
    archiveNote:
      'Referência técnica de arquivo — metodologia completa, figuras e ressalvas ao lado da explicação passo a passo.',
    question: 'Pergunta',
    verdict: 'Veredito',
    caveat: 'Principal ressalva',
    leadFigure: 'Figura principal',
    provenance: 'Proveniência',
    decisions: 'Registros de decisão',
    dataFile: 'Artefato de dados versionado',
    others: 'Outros relatórios',
  },
}

function Section({
  id,
  title,
  children,
}: {
  id: SectionId
  title: string
  children: ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24 border-t border-rule pt-9 first:border-t-0 first:pt-0">
      <h2
        id={`${id}-heading`}
        className="text-[22px] font-semibold leading-tight tracking-[-0.015em] text-ink"
      >
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function Paragraphs({ items }: { items: string[] }) {
  return (
    <div className="prose-editorial">
      {items.map((item) => (
        <p key={item}>{item}</p>
      ))}
    </div>
  )
}

// The page itself is text and ships with the site, so it paints at once and the footer
// never jumps. Recharts and each study's data load per study, when that study is opened.
const bundles = {
  'retail-analytics': lazy(() => import('../components/charts/bundles/RetailBundle')),
  'late-delivery': lazy(() => import('../components/charts/bundles/ModelBundle')),
  'voice-of-customer': lazy(() => import('../components/charts/bundles/VoiceBundle')),
  'route-or-period': lazy(() => import('../components/charts/bundles/RouteBundle')),
  'focus-vs-naive': lazy(() => import('../components/charts/bundles/FocusBundle')),
  'cvm-leverage': lazy(() => import('../components/charts/bundles/CvmBundle')),
  'pipeline-reliability': lazy(() => import('../components/charts/bundles/ReliabilityBundle')),
  'slm-viability': lazy(() => import('../components/charts/bundles/SlmViabilityBundle')),
} satisfies Record<Slug, unknown>

/**
 * Space held while the charts load, in px, as [phone, desktop] for each part. Rendered
 * heights at 390 and 1280 px, rounded: being near is enough, since it only has to keep
 * what follows from moving into view and back out.
 */
const chartHeights: Record<Slug, Record<1 | 2, [number, number]>> = {
  'retail-analytics': { 1: [2200, 2100], 2: [3800, 3700] },
  'late-delivery': { 1: [1450, 1350], 2: [1550, 1450] },
  'voice-of-customer': { 1: [1650, 1400], 2: [1200, 1100] },
  'route-or-period': { 1: [1350, 1100], 2: [750, 650] },
  'focus-vs-naive': { 1: [1850, 1150], 2: [1100, 650] },
  'cvm-leverage': { 1: [1900, 1450], 2: [950, 850] },
  'pipeline-reliability': { 1: [1450, 1200], 2: [750, 650] },
  'slm-viability': { 1: [900, 700], 2: [5600, 4700] },
}

function ChartSkeleton({ phone, desktop }: { phone: number; desktop: number }) {
  return (
    <div
      aria-busy="true"
      className="grid min-h-[var(--phone)] content-start gap-6 lg:min-h-[var(--desktop)]"
      style={{ '--phone': `${phone}px`, '--desktop': `${desktop}px` } as CSSProperties}
    >
      <div className="rounded-lg border border-rule bg-surface p-5 motion-safe:animate-pulse">
        <div className="h-4 w-48 rounded bg-surface-2" />
        <div className="mt-2 h-3 w-72 max-w-full rounded bg-surface-2" />
        <div className="mt-5 h-64 rounded bg-surface-2" />
      </div>
      <div className="rounded-lg border border-rule bg-surface p-5 motion-safe:animate-pulse">
        <div className="h-4 w-40 rounded bg-surface-2" />
        <div className="mt-2 h-3 w-64 max-w-full rounded bg-surface-2" />
        <div className="mt-5 h-56 rounded bg-surface-2" />
      </div>
    </div>
  )
}

function ReportSkeleton() {
  return (
    <div className="s-page min-h-screen" aria-busy="true">
      <div className="h-4 w-36 rounded bg-surface-2 motion-safe:animate-pulse" />
      <div className="mt-6 border-b border-rule pb-7">
        <div className="h-4 w-48 rounded bg-surface-2 motion-safe:animate-pulse" />
        <div className="mt-3 h-8 w-2/3 rounded bg-surface-2 motion-safe:animate-pulse" />
        <div className="mt-4 h-4 w-3/4 rounded bg-surface-2 motion-safe:animate-pulse" />
        <div className="mt-6 grid gap-5 border-t border-rule pt-5 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded border border-rule bg-surface p-4 motion-safe:animate-pulse">
              <div className="h-3 w-24 rounded bg-surface-2" />
              <div className="mt-2 h-6 w-20 rounded bg-surface-2" />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-8 rounded-lg border border-rule bg-surface p-5 motion-safe:animate-pulse">
        <div className="h-64 rounded bg-surface-2" />
      </div>
    </div>
  )
}

function ChartGrid({
  slug,
  lang,
  copy,
  sourceLabel,
  part,
}: {
  slug: Slug
  lang: Lang
  copy: Record<string, ChartCopy>
  sourceLabel: string
  part: 1 | 2
}) {
  const Bundle = bundles[slug]
  const [phone, desktop] = chartHeights[slug][part]
  return (
    <Suspense fallback={<ChartSkeleton phone={phone} desktop={desktop} />}>
      <div data-charts={part}>
        <Bundle lang={lang} copy={copy} sourceLabel={sourceLabel} part={part} />
      </div>
    </Suspense>
  )
}

export function ReportPage() {
  const { slug } = useParams<{ slug: string }>()
  if (!slug || !storyOrder.includes(slug as Slug)) {
    return <NotFoundPage />
  }
  return <ReportView key={slug} slug={slug as Slug} />
}

function ReportView({ slug: key }: { slug: Slug }) {
  const { lang, path, project } = useLang()
  const { search } = useLocation()
  const [t, setT] = useState<SiteContent | null>(() => getCachedReportCopy(lang) ?? null)
  const report = (slug: Slug) => path(`/projects/${slug}/report`)
  const labels = reportLabels[lang]
  const provenance = studyProvenance[key]
  useSeo(`report:${key}`, lang)

  useEffect(() => {
    const cached = getCachedReportCopy(lang)
    if (cached) {
      setT(cached)
      return
    }
    let cancelled = false
    setT(null)
    loadReportCopy(lang).then((loaded) => {
      if (!cancelled) setT(loaded)
    })
    return () => {
      cancelled = true
    }
  }, [lang])

  const [activeId, setActiveId] = useState<SectionId>(order[0])

  useEffect(() => {
    if (!t) return
    const sections = order
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)
    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible.length > 0) {
          setActiveId(visible[0].target.id as SectionId)
        }
      },
      { rootMargin: '-96px 0px -65% 0px', threshold: 0 },
    )

    for (const section of sections) {
      observer.observe(section)
    }

    return () => observer.disconnect()
  }, [key, t])

  if (!t) {
    return <ReportSkeleton />
  }

  const data = t.projects[key]
  const summary = t.summaries[key]

  const index = storyOrder.indexOf(key)
  const previous = index > 0 ? storyOrder[index - 1] : null
  const next = index < storyOrder.length - 1 ? storyOrder[index + 1] : null

  return (
    <div className="s-page">
      <Link
        to={`${project(key)}${search}`}
        className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-muted no-underline hover:text-brand"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        {labels.back}
      </Link>

      <header className="mt-4 border-b border-rule pb-7">
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10 xl:gap-14">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-[14px] text-muted">
                {labels.report} · {names[key][lang]}
              </p>
              <EvidenceBadge slug={key} lang={lang} />
            </div>
            <h1 className="mt-3 max-w-[40ch] text-[22px] font-semibold leading-tight tracking-[-0.02em] text-ink lg:text-[32px]">
              {data.title}
            </h1>
            <p className="mt-4 max-w-[58ch] text-lg leading-relaxed text-ink-soft">{data.deck}</p>
            <p className="mt-3 text-xs text-muted">{labels.archiveNote}</p>
            <p className="mt-1.5 text-xs text-muted">{t.nav.sourceNote}</p>
          </div>

          {summary ? (
            <dl className="grid gap-4 rounded border border-rule bg-surface p-4 sm:grid-cols-2 sm:p-5">
              <div>
                <dt className="text-[14px] text-muted">{labels.question}</dt>
                <dd className="mt-1 max-w-[58ch] text-sm leading-relaxed text-ink-soft">{summary.question}</dd>
              </div>
              <div>
                <dt className="text-[14px] text-muted">{labels.verdict}</dt>
                <dd className="mt-1 max-w-[58ch] text-sm font-medium leading-relaxed text-ink">
                  {summary.headline}
                </dd>
              </div>
              <div className="border-t border-rule pt-3 sm:col-span-2">
                <dt className="text-[14px] text-muted">{labels.caveat}</dt>
                <dd className="mt-1 max-w-[58ch] text-sm leading-relaxed text-ink-soft">{summary.headlineNote}</dd>
              </div>
            </dl>
          ) : null}
        </div>

        <dl className="mt-6 grid gap-5 border-t border-rule pt-5 sm:grid-cols-3 sm:gap-6">
          {data.heroStats.map((stat) => (
            <div key={stat.label}>
              <dt className="text-[14px]  text-muted">
                {stat.label}
              </dt>
              <dd className="mt-1.5 font-display text-[22px] font-semibold leading-tight tracking-[-0.01em] text-ink tabular-nums">
                {stat.value}
              </dd>
              <dd className="mt-2 max-w-[58ch] text-xs leading-relaxed text-muted">{stat.note}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section aria-labelledby="lead-figure-heading" className="mt-8 border-b border-rule pb-8">
        <p
          id="lead-figure-heading"
          className="mb-4 text-[14px]  text-muted"
        >
          {labels.leadFigure}
        </p>
        <ChartGrid slug={key} lang={lang} copy={data.charts} sourceLabel={t.common.sourceLabel} part={1} />
      </section>

      <details className="mt-7 rounded-lg border border-rule bg-surface px-4 py-3 lg:hidden">
        <summary className="cursor-pointer text-[14px]  text-muted">
          {data.tocTitle}
        </summary>
        <nav aria-label={data.tocTitle} className="mt-3 grid gap-1.5 sm:grid-cols-2">
          {order.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={activeId === id ? 'location' : undefined}
              className={
                activeId === id
                  ? 'inline-flex min-h-6 items-center py-0.5 text-[13px] font-medium text-ink no-underline hover:text-brand hover:underline'
                  : 'inline-flex min-h-6 items-center py-0.5 text-[13px] text-ink-soft no-underline hover:text-brand hover:underline'
              }
            >
              {data.sectionLabels[id]}
            </a>
          ))}
        </nav>
      </details>

      <div className="mt-8 grid gap-10 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14">
        <aside className="hidden lg:block" aria-label={data.tocTitle}>
          <div className="sticky top-24">
            <p className="flex items-center gap-2 text-[14px]  text-muted">
              <ListTree className="h-3.5 w-3.5" aria-hidden="true" />
              {data.tocTitle}
            </p>
            <nav className="mt-3 border-l border-rule">
              <ul className="space-y-1">
                {order.map((id) => {
                  const isActive = activeId === id
                  return (
                    <li key={id}>
                      <a
                        href={`#${id}`}
                        aria-current={isActive ? 'location' : undefined}
                        className={
                          isActive
                            ? 'block border-l-2 border-brand py-1 pl-3 text-[13px] font-medium leading-snug text-ink no-underline transition-colors'
                            : 'block border-l-2 border-transparent py-1 pl-3 text-[13px] leading-snug text-muted no-underline transition-colors hover:border-brand hover:text-ink'
                        }
                      >
                        {data.sectionLabels[id]}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>

            <div className="mt-8 space-y-5 border-t border-rule pt-4">
              <p className="text-[14px]  text-muted">
                {labels.others}
              </p>
              <ul className="space-y-1.5">
                {storyOrder.map((item) => (
                  <li key={item}>
                    <Link
                      to={report(item)}
                      aria-current={item === key ? 'page' : undefined}
                      className={
                        item === key
                          ? 'flex min-h-6 items-center py-0.5 text-[13px] font-semibold text-ink no-underline'
                          : 'flex min-h-6 items-center py-0.5 text-[13px] text-muted no-underline hover:text-ink hover:underline'
                      }
                    >
                      {names[item][lang]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>

        <article className="min-w-0 space-y-10">
          <div className="r-overview grid gap-8 xl:grid-cols-3">
            <Section id="question" title={data.sectionLabels.question}>
              <Paragraphs items={data.question} />
            </Section>

            <Section id="why" title={data.sectionLabels.why}>
              <Paragraphs items={data.why} />
            </Section>

            <Section id="data" title={data.sectionLabels.data}>
              <Paragraphs items={data.data} />
            </Section>
          </div>

          <Section id="method" title={data.sectionLabels.method}>
            <div className="prose-editorial">
              {data.method.intro.map((item) => (
                <p key={item}>{item}</p>
              ))}
              <ol>
                {data.method.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          </Section>

          <Section id="findings" title={data.sectionLabels.findings}>
            <div className="prose-editorial">
              {data.findings.intro.map((item) => (
                <p key={item}>{item}</p>
              ))}
              <ul>
                {data.findings.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
              {data.findings.outro.map((item) => (
                <p key={item}>{item}</p>
              ))}
            </div>
            <ChartGrid slug={key} lang={lang} copy={data.charts} sourceLabel={t.common.sourceLabel} part={2} />
          </Section>

          <Section id="implications" title={data.sectionLabels.implications}>
            <Paragraphs items={data.implications.intro} />
            <div className="mt-6 space-y-6">
              {data.implications.items.map((item, itemIndex) => (
                <div key={item.title} className="border-l-2 border-brand pl-5">
                  <p className="text-[14px]  text-muted">
                    {String(itemIndex + 1).padStart(2, '0')}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-ink">{item.title}</h3>
                  <p className="mt-1.5 text-[0.98rem] leading-relaxed text-ink-soft">{item.body}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section id="limitations" title={data.sectionLabels.limitations}>
            <div className="rounded border border-rule bg-surface-2 p-5 sm:p-6">
              <p className="mb-3 text-[14px]  text-muted">
                {t.common.limitationLabel}
              </p>
              <ul className="space-y-2.5">
                {data.limitations.map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted" />
                    <span className="min-w-0 [overflow-wrap:anywhere]">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Section>

          <Section id="reproduction" title={data.sectionLabels.reproduction}>
            <p className="prose-editorial">{data.reproduction.intro}</p>
            <pre
              className="mt-5 overflow-x-auto rounded border border-rule bg-surface-2 p-4 font-mono text-[13px] leading-relaxed text-ink"
              tabIndex={0}
              role="group"
              aria-label={data.sectionLabels.reproduction}
            >
              <code>{data.reproduction.commands.join('\n')}</code>
            </pre>
            <p className="mt-3 text-xs leading-relaxed text-muted">{data.reproduction.note}</p>

            <div className="mt-6 rounded border border-rule bg-surface p-5 sm:p-6">
              <p className="text-[14px]  text-muted">
                {labels.provenance}
              </p>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-[14px]  text-muted">
                    {labels.decisions}
                  </dt>
                  <dd className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1.5">
                    {provenance.decisions.map((decision) => (
                      <a
                        key={decision.id}
                        href={decision.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-6 items-center gap-1 text-[14px] text-ink no-underline hover:text-brand hover:underline"
                      >
                        {decision.label}
                        <ExternalLink className="h-3 w-3 text-muted" aria-hidden="true" />
                      </a>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt className="text-[14px]  text-muted">
                    {labels.dataFile}
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href={dataArtifactUrl(key)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-6 items-center gap-1 text-[14px] text-ink no-underline hover:text-brand hover:underline"
                    >
                      {provenance.dataFile}
                      <ExternalLink className="h-3 w-3 text-muted" aria-hidden="true" />
                    </a>
                  </dd>
                </div>
              </dl>
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-rule pt-4">
                <a
                  href="https://github.com/AndersonTavares0/applied-data-science"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-rule bg-surface px-3 font-sans text-xs font-semibold text-ink no-underline transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-[3px] focus-visible:ring-offset-paper"
                >
                  {t.common.openSource}
                </a>
                <span className="inline-flex min-h-6 items-center gap-1.5 rounded-full border border-transparent bg-surface-2 px-2.5 py-1 font-mono text-xs font-medium uppercase leading-4 tracking-[0.08em] text-muted">
                  {key === 'slm-viability'
                    ? lang === 'en'
                      ? 'Code MIT · Hardware data MIT (llm-research-bench)'
                      : 'Código MIT · Dados de hardware MIT (llm-research-bench)'
                    : provenance.collection === 'olist'
                      ? t.footer.licence
                      : provenance.collection === 'tested-claims'
                        ? lang === 'en'
                          ? 'Code MIT · Public data (BCB ODbL / CVM)'
                          : 'Código MIT · Dados públicos (BCB ODbL / CVM)'
                        : lang === 'en'
                          ? 'Code MIT · Synthetic CI fixtures'
                          : 'Código MIT · Fixtures sintéticos de CI'}
                </span>
              </div>
            </div>
          </Section>

          <nav
            aria-label={t.nav.projectNav}
            className="grid gap-3 border-t border-rule pt-6 sm:grid-cols-2"
          >
            {previous ? (
              <Link
                to={report(previous)}
                className="group rounded-lg border border-rule bg-surface p-4 no-underline transition-colors hover:border-brand"
              >
                <span className="flex items-center gap-1.5 text-[14px]  text-muted">
                  <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                  {t.nav.previousProject}
                </span>
                <span className="mt-1 block text-sm font-semibold text-ink">
                  {names[previous][lang]}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                to={report(next)}
                className="group rounded-lg border border-rule bg-surface p-4 text-right no-underline transition-colors hover:border-brand"
              >
                <span className="flex items-center justify-end gap-1.5 text-[14px]  text-muted">
                  {t.nav.nextProject}
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </span>
                <span className="mt-1 block text-sm font-semibold text-ink">
                  {names[next][lang]}
                </span>
              </Link>
            ) : null}
          </nav>
        </article>
      </div>
    </div>
  )
}
