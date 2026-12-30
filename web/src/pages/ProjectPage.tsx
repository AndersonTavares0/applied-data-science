import { Suspense, lazy, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ExternalLink, ListTree } from 'lucide-react'
import { collectionConfig, projectOrder } from '../content'
import type { ChartCopy, CollectionSlug, Lang, SectionId, Slug } from '../content/types'
import { useLang } from '../lib/useLang'
import { useSeo } from '../lib/useSeo'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import {
  EvidenceBadge,
  dataArtifactUrl,
  studyProvenance,
} from '../components/ui/EvidenceBadge'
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

const collectionOrder: CollectionSlug[] = ['olist', 'tested-claims', 'reliability']

const projectLabels: Record<
  Lang,
  {
    backToCollection: Record<CollectionSlug, string>
    collectionHeading: Record<CollectionSlug, string>
    questionLabel: string
    verdictLabel: string
    caveatLabel: string
    leadFigure: string
    provenanceTitle: string
    decisionsLabel: string
    dataArtifactLabel: string
  }
> = {
  en: {
    backToCollection: {
      olist: 'Back to Case 1 · Olist',
      'tested-claims': 'Back to the archive',
      reliability: 'Back to Case 2 · Reliability & ML',
    },
    collectionHeading: {
      olist: 'Case 1 · Olist (01–04)',
      'tested-claims': 'Archive (05–06)',
      reliability: 'Case 2 · Reliability & ML (07, 09)',
    },
    questionLabel: 'Question',
    verdictLabel: 'Verdict',
    caveatLabel: 'Main caveat',
    leadFigure: 'Lead figure',
    provenanceTitle: 'Provenance',
    decisionsLabel: 'Decision records',
    dataArtifactLabel: 'Committed data artifact',
  },
  pt: {
    backToCollection: {
      olist: 'Voltar para o Caso 1 · Olist',
      'tested-claims': 'Voltar para o arquivo',
      reliability: 'Voltar para o Caso 2 · Confiabilidade e ML',
    },
    collectionHeading: {
      olist: 'Caso 1 · Olist (01–04)',
      'tested-claims': 'Arquivo (05–06)',
      reliability: 'Caso 2 · Confiabilidade e ML (07, 09)',
    },
    questionLabel: 'Pergunta',
    verdictLabel: 'Veredito',
    caveatLabel: 'Ressalva principal',
    leadFigure: 'Figura principal',
    provenanceTitle: 'Proveniência',
    decisionsLabel: 'Registros de decisão',
    dataArtifactLabel: 'Artefato de dados versionado',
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
        className="font-display text-[1.75rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[2rem]"
      >
        {title}
      </h2>
      <div className="mt-5">{children}</div>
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

function ChartGrid({
  slug,
  lang,
  sourceLabel,
  part,
}: {
  slug: Slug
  lang: Lang
  sourceLabel: string
  part: 1 | 2
}) {
  const { t } = useLang()
  const copy: Record<string, ChartCopy> = t.projects[slug].charts
  const Bundle = bundles[slug]
  const [phone, desktop] = chartHeights[slug][part]
  return (
    <Suspense
      fallback={
        <div
          aria-busy="true"
          className="min-h-[var(--phone)] lg:min-h-[var(--desktop)]"
          style={{ '--phone': `${phone}px`, '--desktop': `${desktop}px` } as CSSProperties}
        />
      }
    >
      <div data-charts={part}>
        <Bundle lang={lang} copy={copy} sourceLabel={sourceLabel} part={part} />
      </div>
    </Suspense>
  )
}

export function ProjectPage() {
  const { slug } = useParams<{ slug: string }>()
  if (!slug || !projectOrder.includes(slug as Slug)) {
    return <NotFoundPage />
  }
  return <ProjectView key={slug} slug={slug as Slug} />
}

function ProjectView({ slug: key }: { slug: Slug }) {
  const { lang, t, path, project } = useLang()
  const data = t.projects[key]
  const labels = projectLabels[lang]
  const provenance = studyProvenance[key]
  const summary = t.home.projects.find((p) => p.slug === key)
  useSeo(data.metaTitle, data.metaDescription, lang)

  const [activeId, setActiveId] = useState<SectionId>(order[0])

  useEffect(() => {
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
  }, [key])

  const index = projectOrder.indexOf(key)
  const previous = index > 0 ? projectOrder[index - 1] : null
  const next = index < projectOrder.length - 1 ? projectOrder[index + 1] : null
  const collectionHref = path(`/collections/${provenance.collection}`)

  return (
    <div className="mx-auto max-w-site px-4 pb-10 pt-8 sm:px-6 sm:pt-10 lg:px-8">
      <Link
        to={collectionHref}
        className="inline-flex items-center gap-2 text-xs font-semibold text-muted no-underline hover:text-brand"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        {labels.backToCollection[provenance.collection]}
      </Link>

      <header className="mt-6 border-b border-rule pb-9">
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
            {data.kicker}
          </p>
          <EvidenceBadge slug={key} lang={lang} />
        </div>
        <h1 className="mt-4 max-w-[22ch] font-display text-[2.4rem] font-semibold leading-[1.06] tracking-[-0.03em] text-ink sm:text-[3rem] lg:text-[3.35rem]">
          {data.title}
        </h1>
        <p className="mt-5 max-w-prose text-lg leading-relaxed text-ink-soft">{data.deck}</p>
        <p className="mt-4 text-xs text-muted">{t.nav.sourceNote}</p>

        {summary ? (
          <div className="mt-7 rounded-xl border border-rule bg-surface p-5 sm:p-6">
            <div className="grid gap-5 md:grid-cols-2 md:gap-8">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.1em] text-muted">
                  {labels.questionLabel}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{summary.question}</p>
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.1em] text-muted">
                  {labels.verdictLabel}
                </p>
                <p className="mt-2 text-sm font-medium leading-relaxed text-ink">
                  {summary.headline}
                </p>
              </div>
            </div>
            <div className="mt-5 border-l-2 border-accent pl-4">
              <p className="font-mono text-xs uppercase tracking-[0.1em] text-muted">
                {labels.caveatLabel}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">{summary.headlineNote}</p>
            </div>
          </div>
        ) : null}

        <dl className="mt-8 grid gap-5 border-t border-rule pt-6 sm:grid-cols-3 sm:gap-6">
          {data.heroStats.map((stat) => (
            <div key={stat.label}>
              <dt className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
                {stat.label}
              </dt>
              <dd className="mt-1.5 font-display text-[2rem] font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums">
                {stat.value}
              </dd>
              <dd className="mt-2 text-xs leading-relaxed text-muted">{stat.note}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section aria-labelledby="lead-figure-heading" className="mt-8 border-b border-rule pb-8">
        <p
          id="lead-figure-heading"
          className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-muted"
        >
          {labels.leadFigure}
        </p>
        <ChartGrid slug={key} lang={lang} sourceLabel={t.common.sourceLabel} part={1} />
      </section>

      <details className="mt-7 rounded-lg border border-rule bg-surface px-4 py-3 lg:hidden">
        <summary className="cursor-pointer font-mono text-xs uppercase tracking-[0.1em] text-muted">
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
                  ? 'text-[13px] font-medium text-ink no-underline hover:text-brand hover:underline'
                  : 'text-[13px] text-ink-soft no-underline hover:text-brand hover:underline'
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
            <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.1em] text-muted">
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
              <p className="font-mono text-xs uppercase tracking-[0.1em] text-muted">
                {t.nav.projectNav}
              </p>
              {collectionOrder.map((collectionSlug) => (
                <div key={collectionSlug}>
                  <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
                    {labels.collectionHeading[collectionSlug]}
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {collectionConfig[collectionSlug].studies.map((item) => (
                      <li key={item}>
                        <Link
                          to={project(item)}
                          aria-current={item === key ? 'page' : undefined}
                          className={
                            item === key
                              ? 'block text-[13px] font-semibold text-ink no-underline'
                              : 'block text-[13px] text-muted no-underline hover:text-brand hover:underline'
                          }
                        >
                          {t.projects[item].title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <article className="min-w-0 space-y-10">
          <Section id="question" title={data.sectionLabels.question}>
            <Paragraphs items={data.question} />
          </Section>

          <Section id="why" title={data.sectionLabels.why}>
            <Paragraphs items={data.why} />
          </Section>

          <Section id="data" title={data.sectionLabels.data}>
            <Paragraphs items={data.data} />
          </Section>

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
            <Paragraphs items={data.findings.intro} />
            <div className="prose-editorial">
              <ul>
                {data.findings.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
              {data.findings.outro.map((item) => (
                <p key={item}>{item}</p>
              ))}
            </div>
            <ChartGrid slug={key} lang={lang} sourceLabel={t.common.sourceLabel} part={2} />
          </Section>

          <Section id="implications" title={data.sectionLabels.implications}>
            <Paragraphs items={data.implications.intro} />
            <div className="mt-6 space-y-6">
              {data.implications.items.map((item, itemIndex) => (
                <div key={item.title} className="border-l-2 border-brand pl-5">
                  <p className="font-mono text-xs uppercase tracking-[0.1em] text-muted">
                    {String(itemIndex + 1).padStart(2, '0')}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-ink">{item.title}</h3>
                  <p className="mt-1.5 text-[0.98rem] leading-relaxed text-ink-soft">{item.body}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section id="limitations" title={data.sectionLabels.limitations}>
            <div className="rounded-xl border border-rule bg-surface-2 p-5 sm:p-6">
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.1em] text-muted">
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
              className="mt-5 overflow-x-auto rounded-xl border border-rule bg-surface-2 p-4 font-mono text-[13px] leading-relaxed text-ink"
              tabIndex={0}
              role="group"
              aria-label={data.sectionLabels.reproduction}
            >
              <code>{data.reproduction.commands.join('\n')}</code>
            </pre>
            <p className="mt-3 text-xs leading-relaxed text-muted">{data.reproduction.note}</p>

            <div className="mt-6 rounded-xl border border-rule bg-surface p-5 sm:p-6">
              <p className="font-mono text-xs uppercase tracking-[0.1em] text-muted">
                {labels.provenanceTitle}
              </p>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
                    {labels.decisionsLabel}
                  </dt>
                  <dd className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1.5">
                    {provenance.decisions.map((decision) => (
                      <a
                        key={decision.id}
                        href={decision.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs text-ink no-underline hover:text-brand hover:underline"
                      >
                        {decision.label}
                        <ExternalLink className="h-3 w-3 text-muted" aria-hidden="true" />
                      </a>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
                    {labels.dataArtifactLabel}
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href={dataArtifactUrl(key)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs text-ink no-underline hover:text-brand hover:underline"
                    >
                      {provenance.dataFile}
                      <ExternalLink className="h-3 w-3 text-muted" aria-hidden="true" />
                    </a>
                  </dd>
                </div>
              </dl>
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-rule pt-4">
                <Button asChild variant="secondary" size="sm">
                  <a
                    href="https://github.com/AndersonTavares0/applied-data-science"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t.common.openSource}
                  </a>
                </Button>
                <Badge variant="muted">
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
                </Badge>
              </div>
            </div>
          </Section>

          <nav
            aria-label={t.nav.projectNav}
            className="grid gap-3 border-t border-rule pt-6 sm:grid-cols-2"
          >
            {previous ? (
              <Link
                to={project(previous)}
                className="group rounded-lg border border-rule bg-surface p-4 no-underline transition-colors hover:border-brand"
              >
                <span className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.08em] text-muted">
                  <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                  {t.nav.previousProject}
                </span>
                <span className="mt-1 block text-sm font-semibold text-ink">
                  {t.projects[previous].title}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                to={project(next)}
                className="group rounded-lg border border-rule bg-surface p-4 text-right no-underline transition-colors hover:border-brand"
              >
                <span className="flex items-center justify-end gap-1.5 font-mono text-xs uppercase tracking-[0.08em] text-muted">
                  {t.nav.nextProject}
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </span>
                <span className="mt-1 block text-sm font-semibold text-ink">
                  {t.projects[next].title}
                </span>
              </Link>
            ) : null}
          </nav>
        </article>
      </div>
    </div>
  )
}
