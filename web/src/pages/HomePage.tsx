import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock3, Database, FileWarning, GitBranch, Sigma } from 'lucide-react'
import { formatDecimal, formatNumber, formatPp, p04 } from '../data'
import type { CollectionSlug, Lang } from '../content/types'
import { useLang } from '../lib/useLang'
import { useSeo } from '../lib/useSeo'
import { Button } from '../components/ui/button'
import { EvidenceBadge, studyProvenance } from '../components/ui/EvidenceBadge'

const icons = {
  pipeline: GitBranch,
  clock: Clock3,
  uncertainty: Sigma,
  limits: FileWarning,
} as const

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
      rjPct: rj?.late_pct ?? 0,
      rjLate: rj?.late_orders ?? 0,
      rjOrders: rj?.delivered_orders ?? 0,
      spPct: sp?.late_pct ?? 0,
      spLate: sp?.late_orders ?? 0,
      spOrders: sp?.delivered_orders ?? 0,
      isEpisode: episodeSet.has(key),
    }
  })
}

function SpotlightFigure({ lang }: { lang: Lang }) {
  const { project } = useLang()
  const isPt = lang === 'pt'
  const series = buildQuarterSeries(lang)

  const W = 720
  const H = 264
  const padL = 44
  const padR = 16
  const padT = 36
  const padB = 46
  const plotW = W - padL - padR
  const plotH = H - padT - padB
  const maxPct = 35
  const yTicks = [0, 10, 20, 30]
  const slotW = plotW / series.length
  const barW = Math.min(26, slotW * 0.28)
  const barGap = 4

  const yOf = (value: number) => padT + plotH - (value / maxPct) * plotH
  const epStartIdx = series.findIndex((d) => d.isEpisode)
  const epEndIdx = series.reduce((acc, d, i) => (d.isEpisode ? i : acc), -1)

  const copy = isPt
    ? {
        eyebrow: 'Destaque · Padrão e limite',
        title: 'A disparidade SP → RJ concentra-se em dois trimestres; fora deles, desaparece',
        subtitle:
          'Parcela de pedidos entregues que chegaram atrasados (%) por trimestre de compra · origem SP · 2017 T1 a 2018 T3 (2016 T4 omitido por n = 18 em RJ).',
        episodeTag: 'Episódio post hoc',
        legendRjEp: 'SP → RJ (episódio)',
        legendRjOut: 'SP → RJ (fora do episódio)',
        legendSp: 'SP → SP (referência)',
        ariaLabel:
          'Gráfico de barras comparando o percentual de entregas atrasadas de SP para RJ contra SP para SP entre 2017 T1 e 2018 T3, destacando o episódio post hoc em 2017 T4 (25,05%) e 2018 T1 (31,68%).',
        inEpisodeLabel: 'Dentro do episódio (2017 T4–2018 T1)',
        outsideLabel: 'Fora do episódio',
        sellersUnit: 'vendedores',
        ciLabel: 'IC 95%',
        limitLabel: 'Limite declarado',
        limitBody:
          'A janela 2017 T4–2018 T1 foi escolhida após inspecionar a série (post hoc). Os conjuntos de vendedores diferem entre os dois recortes, e o conjunto não contém identificador de transportadora — portanto o dado localiza o episódio, mas não isola rota de período nem identifica a causa.',
        source: 'Fonte: p04.json · ADR 0009',
        cta: 'Ler Estudo 04',
      }
    : {
        eyebrow: 'Spotlight · Pattern and limit',
        title: 'The SP → RJ lateness spike concentrates in two quarters; outside them, it disappears',
        subtitle:
          'Share of delivered orders arriving late (%) by purchase quarter · SP origin · 2017 Q1 to 2018 Q3 (2016 Q4 omitted for small n = 18 in RJ).',
        episodeTag: 'Post hoc episode',
        legendRjEp: 'SP → RJ (episode)',
        legendRjOut: 'SP → RJ (outside)',
        legendSp: 'SP → SP (baseline)',
        ariaLabel:
          'Grouped bar chart comparing late-delivery percentage on SP to RJ versus SP to SP from 2017 Q1 through 2018 Q3, highlighting the post hoc episode in 2017 Q4 (25.05%) and 2018 Q1 (31.68%).',
        inEpisodeLabel: 'Inside episode (2017 Q4–2018 Q1)',
        outsideLabel: 'Outside episode',
        sellersUnit: 'sellers',
        ciLabel: '95% CI',
        limitLabel: 'Stated limit',
        limitBody:
          'The 2017 Q4–2018 Q1 window was chosen after reading the series (post hoc). Seller sets differ between the two splits, and the dataset has no carrier identifier — so the data locate the episode but do not isolate route from period or name the cause.',
        source: 'Source: p04.json · ADR 0009',
        cta: 'Read Study 04',
      }

  const inEp = p04.in_episode
  const outEp = p04.outside_episode

  return (
    <figure
      aria-labelledby="spotlight-title"
      className="anim-rise mt-6 rounded-xl border border-rule bg-surface p-5 shadow-plate sm:p-7"
      style={{ '--d': '0.1s' } as React.CSSProperties}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-[68ch]">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
            {copy.eyebrow}
          </p>
          <h2
            id="spotlight-title"
            className="mt-2 font-display text-[1.45rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[1.75rem]"
          >
            {copy.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{copy.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs tabular-nums">
          <div className="rounded-lg border border-late/35 bg-late/10 px-3 py-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-late">
              {copy.inEpisodeLabel}
            </p>
            <p className="mt-0.5 font-mono text-base font-semibold text-late">
              {formatPp(inEp.gap_pp, lang, 1)}
            </p>
            <p className="font-mono text-[10px] text-ink-soft">
              {copy.ciLabel} {formatDecimal(inEp.ci_low_pp, lang, 1)}–{formatDecimal(inEp.ci_high_pp, lang, 1)} · {inEp.sellers} {copy.sellersUnit}
            </p>
          </div>
          <div className="rounded-lg border border-rule bg-surface-2/70 px-3 py-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
              {copy.outsideLabel}
            </p>
            <p className="mt-0.5 font-mono text-base font-semibold text-ink">
              {formatPp(outEp.gap_pp, lang, 1)}
            </p>
            <p className="font-mono text-[10px] text-muted">
              {copy.ciLabel} {formatDecimal(outEp.ci_low_pp, lang, 1)}–{formatDecimal(outEp.ci_high_pp, lang, 1)} · {outEp.sellers} {copy.sellersUnit}
            </p>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-[2px]"
            style={{ background: 'var(--chart-late)' }}
            aria-hidden="true"
          />
          {copy.legendRjEp}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-[2px]"
            style={{ background: 'var(--chart-on-time)' }}
            aria-hidden="true"
          />
          {copy.legendRjOut}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-[2px]"
            style={{ background: 'var(--chart-non-delivery)', opacity: 0.6 }}
            aria-hidden="true"
          />
          {copy.legendSp}
        </span>
      </div>

      {/* Accessible inline SVG grouped bar chart */}
      <div className="mt-3 w-full">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={copy.ariaLabel}
        >
          <title>{copy.title}</title>

          {/* Post hoc episode shaded band */}
          {epStartIdx >= 0 && epEndIdx >= epStartIdx ? (
            <g>
              <rect
                x={padL + epStartIdx * slotW + 4}
                y={padT - 18}
                width={(epEndIdx - epStartIdx + 1) * slotW - 8}
                height={plotH + 18}
                rx={6}
                fill="var(--chart-late)"
                fillOpacity={0.08}
                stroke="var(--chart-late)"
                strokeOpacity={0.35}
                strokeDasharray="4 3"
              />
              <text
                x={padL + ((epStartIdx + epEndIdx + 1) / 2) * slotW}
                y={padT - 5}
                textAnchor="middle"
                fill="var(--chart-late)"
                fontSize={10}
                fontWeight={600}
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                style={{ letterSpacing: '0.06em', textTransform: 'uppercase' }}
              >
                {copy.episodeTag}
              </text>
            </g>
          ) : null}

          {/* Horizontal grid lines + Y-axis labels */}
          {yTicks.map((tick) => {
            const y = yOf(tick)
            return (
              <g key={tick}>
                <line
                  x1={padL}
                  x2={W - padR}
                  y1={y}
                  y2={y}
                  stroke={tick === 0 ? 'var(--rule)' : 'var(--grid)'}
                  strokeWidth={1}
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="var(--muted)"
                  fontSize={11}
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {tick}%
                </text>
              </g>
            )
          })}

          {/* Quarter groups */}
          {series.map((d, idx) => {
            const cx = padL + idx * slotW + slotW / 2
            const spX = cx - barW - barGap / 2
            const rjX = cx + barGap / 2
            const spH = Math.max(2, (d.spPct / maxPct) * plotH)
            const rjH = Math.max(2, (d.rjPct / maxPct) * plotH)
            const spY = padT + plotH - spH
            const rjY = padT + plotH - rjH
            const rjFill = d.isEpisode ? 'var(--chart-late)' : 'var(--chart-on-time)'

            return (
              <g key={d.key}>
                {/* SP -> SP baseline bar */}
                <rect
                  x={spX}
                  y={spY}
                  width={barW}
                  height={spH}
                  rx={3}
                  fill="var(--chart-non-delivery)"
                  fillOpacity={0.58}
                >
                  <title>
                    {`${d.label} · SP → SP: ${formatDecimal(d.spPct, lang, 2)}% (${formatNumber(d.spLate, lang)}/${formatNumber(d.spOrders, lang)})`}
                  </title>
                </rect>
                <text
                  x={spX + barW / 2}
                  y={spY - 5}
                  textAnchor="middle"
                  fill="var(--muted)"
                  fontSize={9.5}
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {formatDecimal(d.spPct, lang, 1)}
                </text>

                {/* SP -> RJ bar */}
                <rect
                  x={rjX}
                  y={rjY}
                  width={barW}
                  height={rjH}
                  rx={3}
                  fill={rjFill}
                >
                  <title>
                    {`${d.label} · SP → RJ: ${formatDecimal(d.rjPct, lang, 2)}% (${formatNumber(d.rjLate, lang)}/${formatNumber(d.rjOrders, lang)})`}
                  </title>
                </rect>
                <text
                  x={rjX + barW / 2}
                  y={rjY - 5}
                  textAnchor="middle"
                  fill={d.isEpisode ? 'var(--chart-late)' : 'var(--ink)'}
                  fontSize={d.isEpisode ? 11 : 9.5}
                  fontWeight={d.isEpisode ? 700 : 500}
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {formatDecimal(d.rjPct, lang, 1)}
                </text>

                {/* X-axis quarter label */}
                <text
                  x={cx}
                  y={padT + plotH + 18}
                  textAnchor="middle"
                  fill={d.isEpisode ? 'var(--chart-late)' : 'var(--ink-soft)'}
                  fontSize={11}
                  fontWeight={d.isEpisode ? 600 : 400}
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {d.label}
                </text>
                <text
                  x={cx}
                  y={padT + plotH + 32}
                  textAnchor="middle"
                  fill="var(--muted)"
                  fontSize={9}
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  n={formatNumber(d.rjOrders, lang)}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Prominent Limit Callout inside the plate */}
      <div className="mt-4 rounded-lg border border-late/40 bg-late/10 px-4 py-3">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-late">
          {copy.limitLabel}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-ink-soft">{copy.limitBody}</p>
      </div>

      {/* Footer / provenance */}
      <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-3 text-xs text-muted">
        <span className="font-mono">{copy.source}</span>
        <Link
          to={project('route-or-period')}
          className="inline-flex items-center gap-1.5 font-medium text-brand no-underline hover:underline"
        >
          {copy.cta}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </figcaption>
    </figure>
  )
}

function ReadingPaths({ lang }: { lang: Lang }) {
  const { path } = useLang()
  const isPt = lang === 'pt'

  const paths = isPt
    ? {
        heading: 'Três percursos de leitura — não agregados',
        intro:
          'As três coleções usam domínios, unidades e amostras diferentes. Elas não compartilham população nem um KPI combinado.',
        olist: {
          eyebrow: 'Coleção 01 · Olist (Estudos 01–04)',
          title: 'Operações de E-commerce e Experiência do Cliente',
          lensLabel: 'Lente',
          lens: 'Rota × Calendário',
          scope: '99.441 pedidos (2016–2018) · 9 tabelas',
          body: 'Uma sequência encadeada sobre o mesmo marketplace: medir a lacuna (01), testar se o risco pode ser ordenado no checkout (02), ler as reclamações escritas (03) e verificar o padrão entre vendedores e um episódio post hoc (04).',
          cta: 'Explorar coleção Olist',
        },
        tested: {
          eyebrow: 'Coleção 02 · Afirmações testadas (Estudos 05–06)',
          title: 'Afirmações públicas sob regras pré-especificadas',
          lensLabel: 'Lente',
          lens: 'Afirmação · Referência · IC',
          scope: '2 bases públicas independentes (Focus/IPCA e CVM)',
          body: 'Regras, grupos e testes escritos antes do resultado. Ambos terminaram sem evidência de diferença, com baixo poder estatístico — e permanecem separados, nunca agregados em um único indicador.',
          cta: 'Explorar afirmações testadas',
        },
        reliability: {
          eyebrow: 'Coleção 03 · Confiabilidade e Sistemas ML (Estudos 07, 09)',
          title: 'Confiabilidade e Sistemas de ML',
          lensLabel: 'Lente',
          lens: 'CI limpo · Viabilidade de SLM na borda',
          scope: '25 execuções CI + 7 SLMs em 4 GB VRAM',
          body: 'Dois estudos de engenharia pré-especificados: reprodutibilidade e falhas controladas do pipeline em CI (07) e um estudo de decisão de viabilidade, TCO, multi-agente e chatbot para SLMs em borda de 4 GB (09).',
          cta: 'Explorar confiabilidade e ML',
        },
      }
    : {
        heading: 'Three reading paths — explicitly not pooled',
        intro:
          'The three collections differ in domain, unit and sample. They do not share a population or a combined KPI.',
        olist: {
          eyebrow: 'Collection 01 · Olist (Studies 01–04)',
          title: 'E-commerce Operations & Customer Experience',
          lensLabel: 'Lens',
          lens: 'Route × Calendar',
          scope: '99,441 orders (2016–2018) · 9 tables',
          body: 'A connected sequence on one marketplace: measure the gap (01), test whether checkout risk can be ranked (02), read the written complaints (03), and narrow the pattern across sellers and a post hoc episode (04).',
          cta: 'Explore Olist collection',
        },
        tested: {
          eyebrow: 'Collection 02 · Tested Claims (Studies 05–06)',
          title: 'Public claims under pre-specified rules',
          lensLabel: 'Lens',
          lens: 'Claim · Benchmark · CI',
          scope: '2 independent public datasets (Focus/IPCA & CVM)',
          body: 'Rules, groups and tests written before any result. Both ended in no evidence of a difference with low statistical power — and are kept separate, never pooled into a single metric.',
          cta: 'Explore tested claims',
        },
        reliability: {
          eyebrow: 'Collection 03 · Reliability & ML Systems (Studies 07, 09)',
          title: 'Reliability & ML Systems',
          lensLabel: 'Lens',
          lens: 'Clean CI · 4 GB Edge SLM TCO',
          scope: '25 fresh CI trials + 7 SLMs on 4 GB VRAM',
          body: 'Two pre-specified engineering studies: verification-pipeline reproducibility on the synthetic fixture and controlled fault drills (07), and an edge SLM viability, TCO, multi-agent and chatbot decision study on 4 GB VRAM (09).',
          cta: 'Explore reliability & ML systems',
        },
      }

  return (
    <section
      aria-labelledby="reading-paths-heading"
      className="anim-rise mt-10"
      style={{ '--d': '0.18s' } as React.CSSProperties}
    >
      <div className="mb-4">
        <h2
          id="reading-paths-heading"
          className="font-display text-[1.5rem] font-semibold tracking-[-0.02em] text-ink"
        >
          {paths.heading}
        </h2>
        <p className="mt-1 max-w-[68ch] text-sm text-muted">{paths.intro}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Link
          to={path('/collections/olist')}
          className="lift group flex flex-col rounded-xl border border-rule bg-surface p-6 text-ink no-underline"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-brand">
            {paths.olist.eyebrow}
          </p>
          <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-ink">
            {paths.olist.title}
          </h3>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-md border border-rule bg-surface-2 px-2 py-0.5 font-mono text-ink-soft">
              {paths.olist.lensLabel}: {paths.olist.lens}
            </span>
            <span className="font-mono text-muted tabular-nums">{paths.olist.scope}</span>
          </div>
          <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">{paths.olist.body}</p>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand group-hover:underline">
            {paths.olist.cta}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </Link>

        <Link
          to={path('/collections/tested-claims')}
          className="lift group flex flex-col rounded-xl border border-rule bg-surface p-6 text-ink no-underline"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-soft">
            {paths.tested.eyebrow}
          </p>
          <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-ink">
            {paths.tested.title}
          </h3>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-md border border-rule bg-surface-2 px-2 py-0.5 font-mono text-ink-soft">
              {paths.tested.lensLabel}: {paths.tested.lens}
            </span>
            <span className="font-mono text-muted tabular-nums">{paths.tested.scope}</span>
          </div>
          <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">{paths.tested.body}</p>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand group-hover:underline">
            {paths.tested.cta}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </Link>

        <Link
          to={path('/collections/reliability')}
          className="lift group flex flex-col rounded-xl border border-rule bg-surface p-6 text-ink no-underline"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-brand">
            {paths.reliability.eyebrow}
          </p>
          <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-ink">
            {paths.reliability.title}
          </h3>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-md border border-rule bg-surface-2 px-2 py-0.5 font-mono text-ink-soft">
              {paths.reliability.lensLabel}: {paths.reliability.lens}
            </span>
            <span className="font-mono text-muted tabular-nums">{paths.reliability.scope}</span>
          </div>
          <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">{paths.reliability.body}</p>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand group-hover:underline">
            {paths.reliability.cta}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </Link>
      </div>
    </section>
  )
}

function StudiesIndex({ lang }: { lang: Lang }) {
  const { t, project } = useLang()
  const d = t.home.dashboard
  const isPt = lang === 'pt'
  const [collection, setCollection] = useState<'all' | CollectionSlug>('all')
  const [query, setQuery] = useState('')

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
    { key: 'all', label: d.studies.all },
    { key: 'olist', label: 'Olist (01–04)' },
    { key: 'tested-claims', label: isPt ? 'Afirmações (05–06)' : 'Tested Claims (05–06)' },
    { key: 'reliability', label: isPt ? 'Confiabilidade e ML (07, 09)' : 'Reliability & ML (07, 09)' },
  ]

  const labels = isPt
    ? {
        heading: 'Estudos por pergunta',
        colQuestion: 'Pergunta e estudo',
        colEvidence: 'Evidência',
        colVerdict: 'Veredito / resultado',
      }
    : {
        heading: 'Studies by question',
        colQuestion: 'Question & study',
        colEvidence: 'Evidence',
        colVerdict: 'Verdict / result',
      }

  return (
    <section
      id="projects"
      aria-labelledby="studies-heading"
      className="anim-rise mt-10 overflow-hidden rounded-xl border border-rule bg-surface"
      style={{ '--d': '0.24s' } as React.CSSProperties}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-5 py-4 sm:px-6">
        <h2
          id="studies-heading"
          className="font-display text-xl font-semibold tracking-[-0.01em] text-ink"
        >
          {labels.heading}
        </h2>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <input
            type="search"
            name="study-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={d.studies.search}
            aria-label={d.studies.search}
            className="h-9 w-full rounded-lg border border-rule bg-paper px-3 text-sm text-ink placeholder:text-muted focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 sm:w-52"
          />
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={labels.heading}>
            {filters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                aria-pressed={collection === filter.key}
                onClick={() => setCollection(filter.key)}
                className={`min-h-9 rounded-lg border px-3 text-xs font-medium transition-colors sm:text-sm ${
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
      </div>

      {/* Desktop column header */}
      <div className="hidden grid-cols-[minmax(0,2.2fr)_14.5rem_minmax(0,1.6fr)_1.5rem] gap-4 px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.1em] text-muted md:grid">
        <span>{labels.colQuestion}</span>
        <span>{labels.colEvidence}</span>
        <span>{labels.colVerdict}</span>
        <span className="sr-only">{t.common.readCase}</span>
      </div>

      {rows.length === 0 ? (
        <p className="border-t border-rule px-6 py-10 text-center text-sm text-muted">
          {d.studies.empty}
        </p>
      ) : (
        <div className="divide-y divide-rule border-t border-rule">
          {rows.map((item) => (
            <Link
              key={item.slug}
              to={project(item.slug)}
              className="group block px-5 py-4 text-ink no-underline transition-colors hover:bg-surface-2 md:grid md:grid-cols-[minmax(0,2.2fr)_14.5rem_minmax(0,1.6fr)_1.5rem] md:items-center md:gap-4 md:px-6"
            >
              {/* Primary scannable line: Question + number + title */}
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

              {/* Evidence status badge */}
              <div className="mt-2.5 md:mt-0">
                <EvidenceBadge slug={item.slug} lang={lang} />
              </div>

              {/* Headline / verdict */}
              <p className="mt-2 text-sm leading-snug text-ink-soft md:mt-0">{item.headline}</p>

              {/* Affordance arrow */}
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
    </section>
  )
}

function AtlasHome({ lang }: { lang: Lang }) {
  const { t, path } = useLang()
  const d = t.home.dashboard

  return (
    <div className="mx-auto max-w-site px-4 pb-10 pt-8 sm:px-6 lg:px-8 lg:pt-12">
      {/* 1. Top Hero */}
      <header className="anim-rise">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
          {t.home.eyebrow}
        </p>
        <h1 className="mt-3 max-w-[24ch] font-display text-[2.2rem] font-semibold leading-[1.06] tracking-[-0.03em] text-ink sm:text-[3rem]">
          {d.heading}
        </h1>
        <p className="mt-4 max-w-[64ch] text-lg leading-relaxed text-ink-soft">{d.lead}</p>
      </header>

      {/* Compact author bar */}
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
            {t.about.lookingFor} <span className="text-muted">SQL · dbt · Python · Docker · GitHub Actions · Terraform</span>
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

      {/* 2. Spotlight Figure (Pattern AND Limit) — no 4-KPI Olist strip */}
      <SpotlightFigure lang={lang} />

      {/* 3. Three Reading Paths (explicitly NOT pooled) */}
      <ReadingPaths lang={lang} />

      {/* 4. Studies by Question */}
      <StudiesIndex lang={lang} />

      {/* 5. Execution Proof AFTER the narrative */}
      <section
        aria-labelledby="engineering-heading"
        className="anim-rise mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 rounded-xl border border-rule bg-surface p-6"
        style={{ '--d': '0.3s' } as React.CSSProperties}
      >
        <div className="min-w-0 flex-1 basis-80">
          <h2
            id="engineering-heading"
            className="font-display text-xl font-semibold tracking-[-0.01em] text-ink"
          >
            {d.engineering.title}
          </h2>
          <p className="mt-1.5 max-w-[70ch] text-sm leading-relaxed text-muted">
            {d.engineering.body}
          </p>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-xs" aria-hidden="true">
          {d.pipeline.steps.map((step, index) => (
            <div key={step} className="contents">
              <span
                className={`rounded-md border px-2.5 py-1 ${
                  index === d.pipeline.steps.length - 1
                    ? 'border-ink bg-ink text-paper'
                    : 'border-rule text-ink-soft'
                }`}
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
    </div>
  )
}

export function HomePage() {
  const { lang, t, path } = useLang()
  const home = t.home
  useSeo(home.metaTitle, home.metaDescription, lang)

  return (
    <>
      <AtlasHome lang={lang} />

      <section className="mx-auto max-w-site px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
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

      <section className="mx-auto max-w-site px-4 pb-6 pt-6 sm:px-6 lg:px-8">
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
