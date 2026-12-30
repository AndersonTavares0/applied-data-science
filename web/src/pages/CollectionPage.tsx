import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, Info } from 'lucide-react'
import { collectionConfig } from '../content'
import type { CollectionSlug, Lang, Slug } from '../content/types'
import { formatNumber, formatPct, p01, p04, p05, p06, p07, p09 } from '../data'
import { useLang } from '../lib/useLang'
import { useSeo } from '../lib/useSeo'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { dataArtifactUrl, EvidenceBadge, studyProvenance } from '../components/ui/EvidenceBadge'

const quarterLabel = (iso: string): string => {
  const year = iso.slice(2, 4)
  const month = Number(iso.slice(5, 7))
  const q = Math.floor((month - 1) / 3) + 1
  return `’${year} Q${q}`
}

const originLabels: Record<string, Record<Lang, string>> = {
  jan: { en: 'Jan', pt: 'Jan' },
  apr: { en: 'Apr', pt: 'Abr' },
  jul: { en: 'Jul', pt: 'Jul' },
  oct: { en: 'Oct', pt: 'Out' },
}

const sequenceSteps: {
  slug: Slug
  step: string
  role: Record<Lang, string>
  takeaway: Record<Lang, string>
}[] = [
  {
    slug: 'retail-analytics',
    step: '01',
    role: { en: 'Measure', pt: 'Medir' },
    takeaway: {
      en: 'Pooled SP → RJ lane reads 14.2% late overall.',
      pt: 'A rota SP → RJ agregada marca 14,2% de atraso.',
    },
  },
  {
    slug: 'late-delivery',
    step: '02',
    role: { en: 'Predict', pt: 'Prever' },
    takeaway: {
      en: 'Temporal holdout finds lift too thin for operations.',
      pt: 'Holdout temporal mostra ganho insuficiente para operar.',
    },
  },
  {
    slug: 'voice-of-customer',
    step: '03',
    role: { en: 'Text', pt: 'Texto' },
    takeaway: {
      en: 'On-time orders supply 70.3% of complaints; 68.9% of those are about the product.',
      pt: 'Pedidos no prazo respondem por 70,3% das reclamações; 68,9% delas são sobre produto.',
    },
  },
  {
    slug: 'route-or-period',
    step: '04',
    role: { en: 'Check', pt: 'Checar' },
    takeaway: {
      en: 'Calendar split reveals two-quarter spike (post hoc).',
      pt: 'Recorte no calendário revela pico em 2 trimestres (post hoc).',
    },
  },
]

function OlistVisualSummary({ lang, project }: { lang: Lang; project: (slug: Slug) => string }) {
  const spRjLane = p01.lanes.find((l) => l.seller_state === 'SP' && l.customer_state === 'RJ')
  const pooledPct = spRjLane?.late_pct ?? 14.17
  const quarters = p04.quarterly.filter(
    (q) => q.customer_state === 'RJ' && q.purchase_quarter >= p04.reference_start,
  )
  const episodeSet = new Set(p04.episode)
  const nonEpisodeRates = quarters
    .filter((q) => !episodeSet.has(q.purchase_quarter))
    .map((q) => q.late_pct)
  const nonEpisodeMin = Math.min(...nonEpisodeRates)
  const nonEpisodeMax = Math.max(...nonEpisodeRates)
  const episodeRates = quarters
    .filter((q) => episodeSet.has(q.purchase_quarter))
    .map((q) => q.late_pct)

  // SVG dimensions for compact inline comparison
  const barMax = 36
  const chartW = 560
  const chartH = 152
  const padL = 36
  const padR = 16
  const padT = 18
  const padB = 34
  const plotW = chartW - padL - padR
  const plotH = chartH - padT - padB
  const yOf = (val: number) => padT + plotH - (val / barMax) * plotH
  const slotW = plotW / Math.max(quarters.length, 1)
  const barW = Math.min(38, slotW * 0.56)

  return (
    <section
      aria-labelledby="olist-sequence-heading"
      className="my-10 rounded-xl border border-rule bg-surface p-5 shadow-plate sm:p-7"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            {lang === 'en' ? 'Evidence sequence · 01 → 04' : 'Sequência de evidência · 01 → 04'}
          </p>
          <h2
            id="olist-sequence-heading"
            className="mt-1 font-display text-[1.45rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[1.65rem]"
          >
            {lang === 'en'
              ? 'How the calendar reframes the pooled route'
              : 'Como o calendário reinterpreta a rota agregada'}
          </h2>
        </div>
        <span className="font-mono text-[11px] text-muted">
          {lang === 'en' ? 'Post-hoc check' : 'Checagem post hoc'}
        </span>
      </div>

      {/* 4 connected steps */}
      <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {sequenceSteps.map((item, idx) => (
          <li
            key={item.slug}
            className="relative flex flex-col justify-between rounded-lg border border-rule bg-paper p-3.5 transition-colors hover:border-brand/50"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-ink tabular-nums">
                  {item.step} · {item.role[lang]}
                </span>
                {idx < sequenceSteps.length - 1 && (
                  <ArrowRight
                    className="hidden h-3.5 w-3.5 text-muted lg:block"
                    aria-hidden="true"
                  />
                )}
              </div>
              <div className="mt-2">
                <EvidenceBadge slug={item.slug} lang={lang} />
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-ink-soft">{item.takeaway[lang]}</p>
            </div>
            <Link
              to={project(item.slug)}
              className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-brand no-underline hover:underline"
            >
              {lang === 'en' ? 'Read study' : 'Ver estudo'}
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ol>

      {/* Inline comparison: p01 pooled SP->RJ vs p04 quarterly */}
      <div className="mt-6 grid gap-6 border-t border-rule pt-5 lg:grid-cols-[1fr_1.45fr] lg:items-center">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            {lang === 'en' ? 'SP → RJ late delivery rate' : 'Taxa de atraso SP → RJ'}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            {lang === 'en' ? (
              <>
                In Study 01, the pooled lane looks chronically late at{' '}
                <strong className="font-semibold text-ink tabular-nums">
                  {formatPct(pooledPct, lang, 2)}
                </strong>{' '}
                (n = {formatNumber(spRjLane?.delivered_orders ?? 8129, lang)}). Split by quarter in
                Study 04, lateness spikes in <strong className="text-ink">2017 Q4</strong> (
                <span className="tabular-nums">{formatPct(episodeRates[0] ?? 25.05, lang, 1)}</span>
                ) and <strong className="text-ink">2018 Q1</strong> (
                <span className="tabular-nums">{formatPct(episodeRates[1] ?? 31.68, lang, 1)}</span>
                ), while the other five quarters sit between{' '}
                <span className="tabular-nums">{formatPct(nonEpisodeMin, lang, 1)}</span> and{' '}
                <span className="tabular-nums">{formatPct(nonEpisodeMax, lang, 1)}</span>.
              </>
            ) : (
              <>
                No Estudo 01, a rota agregada parece cronicamente atrasada em{' '}
                <strong className="font-semibold text-ink tabular-nums">
                  {formatPct(pooledPct, lang, 2)}
                </strong>{' '}
                (n = {formatNumber(spRjLane?.delivered_orders ?? 8129, lang)}). Separada por
                trimestre no Estudo 04, o atraso dispara em{' '}
                <strong className="text-ink">2017 T4</strong> (
                <span className="tabular-nums">{formatPct(episodeRates[0] ?? 25.05, lang, 1)}</span>
                ) e <strong className="text-ink">2018 T1</strong> (
                <span className="tabular-nums">{formatPct(episodeRates[1] ?? 31.68, lang, 1)}</span>
                ), enquanto os outros cinco trimestres ficam entre{' '}
                <span className="tabular-nums">{formatPct(nonEpisodeMin, lang, 1)}</span> e{' '}
                <span className="tabular-nums">{formatPct(nonEpisodeMax, lang, 1)}</span>.
              </>
            )}
          </p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-[2px]"
                style={{ background: 'var(--chart-late)' }}
                aria-hidden="true"
              />
              {lang === 'en' ? '2017 Q4 – 2018 Q1 episode' : 'Episódio 2017 T4 – 2018 T1'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-[2px]"
                style={{ background: 'var(--chart-on-time)' }}
                aria-hidden="true"
              />
              {lang === 'en' ? 'Other quarters' : 'Demais trimestres'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-0.5 w-4 border-t border-dashed"
                style={{ borderColor: 'var(--chart-ref)' }}
                aria-hidden="true"
              />
              {lang === 'en'
                ? `Pooled ${formatPct(pooledPct, lang, 1)}`
                : `Agregado ${formatPct(pooledPct, lang, 1)}`}
            </span>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="h-auto w-full min-w-[300px]"
            role="img"
            aria-label={
              lang === 'en'
                ? `SP to RJ late delivery rate by quarter from 2017 Q1 to 2018 Q3, compared to the pooled average of ${formatPct(pooledPct, lang, 2)}. 2017 Q4 is 25.0% and 2018 Q1 is 31.7%; all other quarters are between 3.3% and 5.3%.`
                : `Taxa de atraso SP para RJ por trimestre de 2017 T1 a 2018 T3, comparada à média agregada de ${formatPct(pooledPct, lang, 2)}. 2017 T4 é 25,0% e 2018 T1 é 31,7%; demais trimestres entre 3,3% e 5,3%.`
            }
          >
            {/* Horizontal grid lines */}
            {[0, 10, 20, 30].map((tick) => {
              const y = yOf(tick)
              return (
                <g key={tick}>
                  <line
                    x1={padL}
                    x2={chartW - padR}
                    y1={y}
                    y2={y}
                    stroke="var(--grid)"
                    strokeWidth={1}
                  />
                  <text
                    x={padL - 6}
                    y={y + 3.5}
                    textAnchor="end"
                    fontSize={10}
                    fill="var(--muted)"
                    className="font-mono tabular-nums"
                  >
                    {tick}%
                  </text>
                </g>
              )
            })}

            {/* Pooled average reference line */}
            <line
              x1={padL}
              x2={chartW - padR}
              y1={yOf(pooledPct)}
              y2={yOf(pooledPct)}
              stroke="var(--chart-ref)"
              strokeWidth={1.25}
              strokeDasharray="4 3"
            />
            <text
              x={chartW - padR}
              y={yOf(pooledPct) - 4}
              textAnchor="end"
              fontSize={9.5}
              fill="var(--muted)"
              className="font-mono tabular-nums"
            >
              {lang === 'en' ? 'pooled' : 'agregado'} {formatPct(pooledPct, lang, 1)}
            </text>

            {/* Quarterly bars */}
            {quarters.map((q, i) => {
              const isEpisode = episodeSet.has(q.purchase_quarter)
              const x = padL + i * slotW + (slotW - barW) / 2
              const y = yOf(q.late_pct)
              const h = Math.max(2, yOf(0) - y)
              return (
                <g key={q.purchase_quarter}>
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    rx={3}
                    fill={isEpisode ? 'var(--chart-late)' : 'var(--chart-on-time)'}
                  />
                  <text
                    x={x + barW / 2}
                    y={y - 4}
                    textAnchor="middle"
                    fontSize={9.5}
                    fontWeight={isEpisode ? 600 : 400}
                    fill={isEpisode ? 'var(--ink)' : 'var(--muted)'}
                    className="font-mono tabular-nums"
                  >
                    {formatPct(q.late_pct, lang, 1)}
                  </text>
                  <text
                    x={x + barW / 2}
                    y={chartH - 12}
                    textAnchor="middle"
                    fontSize={9.5}
                    fill={isEpisode ? 'var(--ink)' : 'var(--muted)'}
                    fontWeight={isEpisode ? 600 : 400}
                    className="font-mono"
                  >
                    {quarterLabel(q.purchase_quarter)}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      </div>
    </section>
  )
}

function FocusMiniVisual({ lang }: { lang: Lang }) {
  const minVal = 0.4
  const maxVal = 1.15
  const w = 320
  const h = 112
  const padL = 36
  const padR = 14
  const xOf = (val: number) => padL + ((val - minVal) / (maxVal - minVal)) * (w - padL - padR)
  const parityX = xOf(1.0)
  const allVals = p05.origins.flatMap((o) => [o.rel_rmse_last12m, o.rel_rmse_prev_year])
  const relMin = Math.min(...allVals)
  const relMax = Math.max(...allVals)

  return (
    <div className="mt-4 rounded-lg border border-rule bg-paper p-3">
      <div className="flex items-center justify-between gap-2 text-[11px] text-muted">
        <span className="font-mono uppercase tracking-[0.06em]">
          {lang === 'en' ? 'Relative RMSE vs naive' : 'RMSE relativo vs ingênuo'}
        </span>
        <span className="font-mono tabular-nums text-ink">
          {formatNumber(relMin, lang, 2)}–{formatNumber(relMax, lang, 2)}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="mt-1.5 h-auto w-full"
        role="img"
        aria-label={
          lang === 'en'
            ? `Relative RMSE across four forecast origins ranges from ${formatNumber(relMin, lang, 2)} to ${formatNumber(relMax, lang, 2)} against the 1.0 parity line. No headline test cell survives Holm; one pre-specified sensitivity crosses at Holm 0.049.`
            : `RMSE relativo nas quatro origens varia de ${formatNumber(relMin, lang, 2)} a ${formatNumber(relMax, lang, 2)} em relação à linha de paridade 1,0. Nenhuma célula do resultado principal sobrevive à correção de Holm; uma sensibilidade pré-especificada cruza em Holm 0,049.`
        }
      >
        {/* Reference axis ticks */}
        {[0.5, 0.75, 1.0].map((tick) => {
          const x = xOf(tick)
          const isParity = tick === 1.0
          return (
            <g key={tick}>
              <line
                x1={x}
                x2={x}
                y1={10}
                y2={h - 22}
                stroke={isParity ? 'var(--chart-ref)' : 'var(--grid)'}
                strokeWidth={isParity ? 1.25 : 1}
                strokeDasharray={isParity ? '3 3' : undefined}
              />
              <text
                x={x}
                y={h - 8}
                textAnchor="middle"
                fontSize={9}
                fill={isParity ? 'var(--ink)' : 'var(--muted)'}
                className="font-mono tabular-nums"
              >
                {formatNumber(tick, lang, tick === 0.75 ? 2 : 1)}
              </text>
            </g>
          )
        })}
        <text
          x={parityX}
          y={7}
          textAnchor="middle"
          fontSize={8.5}
          fill="var(--muted)"
          className="font-mono"
        >
          {lang === 'en' ? 'parity' : 'paridade'}
        </text>

        {p05.origins.map((o, idx) => {
          const y = 22 + idx * 19
          const xPrev = xOf(o.rel_rmse_prev_year)
          const xLast = xOf(o.rel_rmse_last12m)
          const lo = Math.min(xPrev, xLast)
          const hi = Math.max(xPrev, xLast)
          return (
            <g key={o.origin}>
              <text
                x={padL - 8}
                y={y + 3}
                textAnchor="end"
                fontSize={9.5}
                fill="var(--ink-soft)"
                className="font-mono"
              >
                {originLabels[o.origin]?.[lang] ?? o.origin}
              </text>
              <line x1={lo} x2={hi} y1={y} y2={y} stroke="var(--chart-null)" strokeWidth={2} />
              <circle cx={xPrev} cy={y} r={3.5} fill="var(--surface)" stroke="var(--chart-null)" strokeWidth={1.75} />
              <circle cx={xLast} cy={y} r={3.5} fill="var(--chart-null)" />
            </g>
          )
        })}
      </svg>
      <p className="mt-1 text-[11px] leading-relaxed text-muted">
        {lang === 'en'
          ? 'n = 24 annual targets · headline: 0 of 8 test cells survive Holm (7 distinct; the two January rows coincide). Pre-specified sensitivity without 2015–2021: October vs previous year reaches Holm 0.049.'
          : 'n = 24 metas anuais · principal: 0 de 8 células sobrevivem a Holm (7 distintas; as duas linhas de janeiro coincidem). Sensibilidade pré-especificada sem 2015–2021: outubro contra o ano anterior chega a Holm 0,049.'}
      </p>
    </div>
  )
}

function CvmMiniVisual({ lang }: { lang: Lang }) {
  const headline = p06.scenarios.find((s) => s.name === 'headline') ?? p06.scenarios[0]
  const totalStart = p06.attrition.non_financial_with_filing
  const kept = p06.attrition.coverage_defined_both_years
  const left = totalStart - kept

  const minVal = -1.2
  const maxVal = 2.0
  const w = 320
  const h = 88
  const padL = 20
  const padR = 20
  const xOf = (val: number) => padL + ((val - minVal) / (maxVal - minVal)) * (w - padL - padR)
  const zeroX = xOf(0)
  const diffX = xOf(headline.difference)
  const ciLoX = xOf(headline.ci_low)
  const ciHiX = xOf(headline.ci_high)
  const y = 38

  return (
    <div className="mt-4 rounded-lg border border-rule bg-paper p-3">
      <div className="flex items-center justify-between gap-2 text-[11px] text-muted">
        <span className="font-mono uppercase tracking-[0.06em]">
          {lang === 'en' ? 'Headline Δ with 95% CI' : 'Δ principal com IC 95%'}
        </span>
        <span className="font-mono tabular-nums text-ink">
          +{formatNumber(headline.difference, lang, 2)} ({formatNumber(headline.ci_low, lang, 2)} {lang === 'en' ? 'to' : 'a'} +{formatNumber(headline.ci_high, lang, 2)})
        </span>
      </div>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="mt-1.5 h-auto w-full"
        role="img"
        aria-label={
          lang === 'en'
            ? `Headline difference is +${formatNumber(headline.difference, lang, 2)} with 95% confidence interval from ${formatNumber(headline.ci_low, lang, 2)} to +${formatNumber(headline.ci_high, lang, 2)}, crossing the zero null line.`
            : `Diferença principal é +${formatNumber(headline.difference, lang, 2)} com intervalo de confiança de 95% de ${formatNumber(headline.ci_low, lang, 2)} a +${formatNumber(headline.ci_high, lang, 2)}, cruzando o zero.`
        }
      >
        {[-1, 0, 1, 2].map((tick) => {
          const x = xOf(tick)
          const isZero = tick === 0
          return (
            <g key={tick}>
              <line
                x1={x}
                x2={x}
                y1={14}
                y2={h - 22}
                stroke={isZero ? 'var(--chart-ref)' : 'var(--grid)'}
                strokeWidth={isZero ? 1.25 : 1}
                strokeDasharray={isZero ? '3 3' : undefined}
              />
              <text
                x={x}
                y={h - 8}
                textAnchor="middle"
                fontSize={9}
                fill={isZero ? 'var(--ink)' : 'var(--muted)'}
                className="font-mono tabular-nums"
              >
                {tick > 0 ? `+${tick}` : tick}
              </text>
            </g>
          )
        })}
        <text
          x={zeroX}
          y={10}
          textAnchor="middle"
          fontSize={8.5}
          fill="var(--muted)"
          className="font-mono"
        >
          {lang === 'en' ? 'null (0)' : 'nulo (0)'}
        </text>

        {/* 95% CI whisker */}
        <line x1={ciLoX} x2={ciHiX} y1={y} y2={y} stroke="var(--chart-null)" strokeWidth={2.5} strokeLinecap="round" />
        <line x1={ciLoX} x2={ciLoX} y1={y - 5} y2={y + 5} stroke="var(--chart-null)" strokeWidth={1.75} />
        <line x1={ciHiX} x2={ciHiX} y1={y - 5} y2={y + 5} stroke="var(--chart-null)" strokeWidth={1.75} />
        <circle cx={diffX} cy={y} r={5} fill="var(--surface)" stroke="var(--chart-null)" strokeWidth={2.25} />
      </svg>
      <p className="mt-1 text-[11px] leading-relaxed text-muted">
        {lang === 'en'
          ? `Attrition: ${left} / ${totalStart} firms leave the panel · n = ${kept} analyzed.`
          : `Atrito: ${left} / ${totalStart} empresas deixam o painel · n = ${kept} analisadas.`}
      </p>
    </div>
  )
}

function ReliabilityMiniVisual({ lang }: { lang: Lang }) {
  const { rq1, rq2 } = p07
  const totalValid = rq2.reduce((sum, row) => sum + row.n_valid, 0)
  const totalDetected = rq2.reduce((sum, row) => sum + row.n_detected, 0)
  const totalRecovered = rq2.reduce((sum, row) => sum + row.n_recovered, 0)
  const shortHash = rq1.artifact_fingerprint.slice(0, 8)
  const rq1Ci = `${formatPct(rq1.ci_low * 100, lang, 1)}–100%`
  const rq2Sample = rq2[0]
  const rq2Ci = rq2Sample
    ? `${formatPct(rq2Sample.detection_ci_low * 100, lang, 1)}–100%`
    : '47.8%–100%'

  const signals = [
    {
      label: lang === 'en' ? 'Verification-pipeline rebuilds' : 'Reconstruções do pipeline de verificação',
      value: `${rq1.n_success}/${rq1.n_valid}`,
      note:
        lang === 'en'
          ? `95% Clopper–Pearson CI: ${rq1Ci}`
          : `IC 95% Clopper–Pearson: ${rq1Ci}`,
    },
    {
      label: lang === 'en' ? 'Median rebuild wall time' : 'Tempo mediano de reconstrução',
      value: `${formatNumber(rq1.rebuild_median_s, lang, 1)} s`,
      note:
        lang === 'en'
          ? `IQR ${formatNumber(rq1.rebuild_iqr_s, lang, 1)} s · range ${formatNumber(rq1.rebuild_min_s, lang, 1)}–${formatNumber(rq1.rebuild_max_s, lang, 1)} s`
          : `IIQ ${formatNumber(rq1.rebuild_iqr_s, lang, 1)} s · faixa ${formatNumber(rq1.rebuild_min_s, lang, 1)}–${formatNumber(rq1.rebuild_max_s, lang, 1)} s`,
    },
    {
      label: lang === 'en' ? 'Unique SHA-256 artifacts' : 'Artefatos SHA-256 únicos',
      value: String(rq1.fingerprint_unique_count),
      note:
        lang === 'en'
          ? `Hash ${shortHash}… identical across all ${rq1.n_valid} runs`
          : `Hash ${shortHash}… idêntico nas ${rq1.n_valid} execuções`,
    },
    {
      label: lang === 'en' ? 'Fault drills (RQ2)' : 'Drills de falha (RQ2)',
      value: `${totalDetected}/${totalValid}`,
      note:
        lang === 'en'
          ? `Detected & ${totalRecovered}/${totalValid} recovered (5/5 per drill · 95% CI ${rq2Ci})`
          : `Detectados e ${totalRecovered}/${totalValid} recuperados (5/5 por drill · IC 95% ${rq2Ci})`,
    },
  ]

  return (
    <div className="mt-4 rounded-lg border border-rule bg-paper p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
        <span className="font-mono uppercase tracking-[0.06em]">
          {lang === 'en' ? `CI Run #${p07.run_id}` : `Execução CI #${p07.run_id}`}
        </span>
        <span className="font-mono tabular-nums text-ink">{p07.commit_sha.slice(0, 7)}</span>
      </div>
      <dl className="mt-2.5 grid grid-cols-2 gap-2.5">
        {signals.map((item) => (
          <div key={item.label} className="rounded-md border border-rule bg-surface p-2.5">
            <dt className="font-mono text-[9.5px] uppercase tracking-[0.05em] text-muted">
              {item.label}
            </dt>
            <dd className="mt-1 font-display text-lg font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums">
              {item.value}
            </dd>
            <p className="mt-1 text-[10.5px] leading-snug text-muted">{item.note}</p>
          </div>
        ))}
      </dl>
    </div>
  )
}

function SlmMiniVisual({ lang }: { lang: Lang }) {
  const ops = p09.varejosul_ops
  const mc = p09.monte_carlo
  const knee = p09.models.find((m) => m.model_id === p09.knee_model_id) ?? p09.models[0]
  const ml = p09.predictive_ml

  const signals = [
    {
      label: lang === 'en' ? 'Cloud vs Local (21.75M)' : 'Nuvem vs Local (21,75M)',
      value: `$${formatNumber(ops.gemini_flash_lite_usd, lang, 2)} vs $${formatNumber(ops.local_edge_4h_usd, lang, 2)}`,
      note:
        lang === 'en'
          ? 'Gemini Flash-Lite vs 4h-ops 4 GB edge'
          : 'Gemini Flash-Lite vs borda 4 GB (4h ops)',
    },
    {
      label: lang === 'en' ? 'MC P(Edge wins)' : 'MC P(Borda vence)',
      value: formatPct(mc.p_edge_wins_21_75m_gemini * 100, lang, 1),
      note:
        lang === 'en'
          ? `${formatNumber(mc.n_simulations, lang, 0)} runs at VarejoSul volume`
          : `${formatNumber(mc.n_simulations, lang, 0)} simulações no volume VarejoSul`,
    },
    {
      label: lang === 'en' ? 'Knee model PT-BR' : 'Modelo joelho PT-BR',
      value: `${formatNumber(knee.effective_pt_words_s, lang, 1)} w/s`,
      note:
        lang === 'en'
          ? `${knee.name} · ${formatNumber(knee.vram_peak_mib, lang, 0)} MiB peak`
          : `${knee.name} · pico ${formatNumber(knee.vram_peak_mib, lang, 0)} MiB`,
    },
    {
      label: lang === 'en' ? 'OOM margin (conservative)' : 'Margem OOM (conservadora)',
      value: `${formatNumber(ml.vram_delta_oom_mib, lang, 1)} MiB`,
      note:
        lang === 'en'
          ? `LOO R² = ${formatNumber(ml.vram_r2, lang, 2)} · LOGO R² = ${formatNumber(ml.vram_logo_r2, lang, 2)} (n = ${ml.n_models})`
          : `R² LOO = ${formatNumber(ml.vram_r2, lang, 2)} · LOGO = ${formatNumber(ml.vram_logo_r2, lang, 2)} (n = ${ml.n_models})`,
    },
  ]

  return (
    <div className="mt-4 rounded-lg border border-rule bg-paper p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
        <span className="font-mono uppercase tracking-[0.06em]">
          {lang === 'en' ? 'GTX 1050 Ti · 4096 MiB' : 'GTX 1050 Ti · 4096 MiB'}
        </span>
        <span className="font-mono tabular-nums text-ink">
          {p09.provenance.upstream_commit.slice(0, 7)}
        </span>
      </div>
      <dl className="mt-2.5 grid grid-cols-2 gap-2.5">
        {signals.map((item) => (
          <div key={item.label} className="rounded-md border border-rule bg-surface p-2.5">
            <dt className="font-mono text-[9.5px] uppercase tracking-[0.05em] text-muted">
              {item.label}
            </dt>
            <dd className="mt-1 font-display text-lg font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums">
              {item.value}
            </dd>
            <p className="mt-1 text-[10.5px] leading-snug text-muted">{item.note}</p>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function CollectionPage({ slug }: { slug: CollectionSlug }) {
  const { lang, t, path, project } = useLang()
  const collection = t.collections[slug]
  const config = collectionConfig[slug]
  useSeo(collection.metaTitle, collection.metaDescription, lang)

  return (
    <div className="mx-auto max-w-site px-4 pb-8 pt-8 sm:px-6 sm:pt-10 lg:px-8">
      <Link
        to={path('/')}
        className="inline-flex items-center gap-2 text-xs font-semibold text-muted no-underline hover:text-brand"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        {t.common.backHome}
      </Link>

      {/* Header */}
      <section className="mt-7 border-b border-rule pb-12">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
              {collection.eyebrow}
            </p>
            <p className="mt-2 font-display text-base italic text-muted">{collection.subtitle}</p>
            <h1 className="mt-5 max-w-[20ch] font-display text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[3rem] lg:text-[3.4rem]">
              {collection.title}
            </h1>
            <p className="mt-6 max-w-prose text-lg leading-relaxed text-ink-soft">
              {collection.lead}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to={project(config.primary)}>
                  {collection.cta.primary}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <a href="#method">{collection.cta.secondary}</a>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            {slug === 'olist' || slug === 'reliability' ? (
              <div className="plate grid grid-cols-2 gap-x-5 gap-y-6 rounded-xl border border-rule border-t-2 border-t-brand bg-surface p-6 shadow-plate sm:p-7">
                {collection.stats.map((stat) => (
                  <div key={stat.label}>
                    <p className="font-display text-[2rem] font-semibold leading-none tracking-[-0.03em] text-ink tabular-nums">
                      {stat.value}
                    </p>
                    <p className="mt-2 text-xs font-semibold uppercase tracking-[0.06em] text-ink-soft">
                      {stat.label}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted">{stat.note}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="plate rounded-xl border border-rule border-t-2 border-t-[color:var(--chart-null)] bg-surface p-6 shadow-plate sm:p-7">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  {lang === 'en' ? 'Protocol & independence' : 'Protocolo e independência'}
                </p>
                <h2 className="mt-2 font-display text-[1.35rem] font-semibold leading-snug text-ink">
                  {lang === 'en'
                    ? 'Two separate tests — not pooled into a single KPI'
                    : 'Dois testes independentes — sem KPI combinado'}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                  {lang === 'en'
                    ? 'Studies 05 and 06 come from different domains, units, and samples (24 annual IPCA targets vs 235 listed companies). They are not pooled into a single KPI, and both ended in no evidence of a difference with low statistical power.'
                    : 'Os Estudos 05 e 06 vêm de domínios, unidades e amostras distintas (24 metas anuais do IPCA vs 235 companhias abertas). Eles não são agregados em um único KPI e ambos terminaram sem evidência de diferença, com baixo poder estatístico.'}
                </p>
                <dl className="mt-5 space-y-2.5 border-t border-rule pt-4 text-xs">
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="font-mono uppercase tracking-[0.06em] text-muted">
                      {lang === 'en' ? 'Study 05' : 'Estudo 05'}
                    </dt>
                    <dd className="text-right font-medium text-ink tabular-nums">
                      {lang === 'en' ? '24 IPCA target years' : '24 metas anuais IPCA'}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="font-mono uppercase tracking-[0.06em] text-muted">
                      {lang === 'en' ? 'Study 06' : 'Estudo 06'}
                    </dt>
                    <dd className="text-right font-medium text-ink tabular-nums">
                      {lang === 'en' ? '235 listed companies' : '235 companhias abertas'}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="font-mono uppercase tracking-[0.06em] text-muted">
                      {lang === 'en' ? 'Verdict' : 'Veredito'}
                    </dt>
                    <dd className="text-right font-medium text-ink">
                      {lang === 'en' ? 'No evidence of difference' : 'Sem evidência de diferença'}
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Visual summary for Olist between header and study cards */}
      {slug === 'olist' && <OlistVisualSummary lang={lang} project={project} />}

      {/* Studies */}
      <section className="my-10 rounded-xl border border-rule bg-surface p-6 shadow-plate sm:p-8 lg:p-10">
        <div className="max-w-prose">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display text-[2rem] font-semibold leading-tight tracking-[-0.02em] sm:text-[2.4rem]">
              {collection.studiesHeading}
            </h2>
            <Badge variant="outline">{collection.studiesRange}</Badge>
          </div>
          <p className="mt-3 text-[0.98rem] leading-relaxed text-ink-soft">
            {collection.studiesIntro}
          </p>
        </div>

        {slug === 'tested-claims' && (
          <div
            role="note"
            className="mt-7 flex items-start gap-3 rounded-lg border border-rule border-l-4 border-l-[color:var(--chart-null)] bg-paper px-4 py-3 text-sm leading-relaxed text-ink-soft"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
            <p>
              <strong className="font-semibold text-ink">
                {lang === 'en' ? 'No combined KPI:' : 'Sem KPI combinado:'}
              </strong>{' '}
              {lang === 'en'
                ? 'Each card below reports its own pre-specified endpoint, sample, and uncertainty interval. Do not average or pool the two verdicts.'
                : 'Cada cartão abaixo reporta seu próprio desfecho pré-especificado, amostra e intervalo de incerteza. Não agregue nem faça média entre os dois vereditos.'}
            </p>
          </div>
        )}

        <div
          className={
            config.studies.length === 1 && slug !== 'reliability'
              ? 'mt-8 grid max-w-2xl gap-8'
              : 'mt-8 grid gap-8 md:grid-cols-2 md:gap-7'
          }
        >
          {config.studies.map((studySlug) => {
            const study = t.home.projects.find((item) => item.slug === studySlug)
            if (!study) return null
            const provenance = studyProvenance[studySlug]
            const primaryAdr = provenance.decisions[0]
            const jsonName = provenance.dataFile.split('/').pop() ?? provenance.dataFile

            return (
              <article
                key={studySlug}
                className="group flex flex-col rounded-xl border border-rule bg-surface p-5 transition-colors hover:border-brand/50 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-muted tabular-nums">
                    {study.number}
                  </span>
                  <EvidenceBadge slug={studySlug} lang={lang} />
                </div>

                <p className="mt-4 text-[0.95rem] font-medium leading-snug text-ink">
                  {study.question}
                </p>

                <h3 className="mt-2 font-display text-[1.35rem] font-semibold leading-snug text-ink">
                  {study.title}
                </h3>

                <p className="mt-4 font-display text-[1.35rem] font-semibold leading-[1.2] tracking-[-0.01em] text-ink tabular-nums">
                  {study.headline}
                </p>
                {study.headlineNote && (
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">{study.headlineNote}</p>
                )}

                {slug === 'tested-claims' && studySlug === 'focus-vs-naive' && (
                  <FocusMiniVisual lang={lang} />
                )}
                {slug === 'tested-claims' && studySlug === 'cvm-leverage' && (
                  <CvmMiniVisual lang={lang} />
                )}
                {slug === 'reliability' && studySlug === 'pipeline-reliability' && (
                  <ReliabilityMiniVisual lang={lang} />
                )}
                {slug === 'reliability' && studySlug === 'slm-viability' && (
                  <SlmMiniVisual lang={lang} />
                )}

                <div className="mt-5 flex flex-1 flex-col justify-end gap-3 border-t border-rule pt-4">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-muted">
                    {primaryAdr && (
                      <a
                        href={primaryAdr.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-muted no-underline hover:text-brand hover:underline"
                      >
                        {primaryAdr.label}
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                    <a
                      href={dataArtifactUrl(studySlug)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 text-muted no-underline hover:text-brand hover:underline"
                    >
                      {jsonName}
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>

                  <Link
                    to={project(studySlug)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand no-underline hover:underline"
                  >
                    {study.cta}
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* Scope */}
      <section className="grid gap-8 py-12 lg:grid-cols-[0.8fr_2fr] lg:gap-14">
        <h2 className="font-display text-[1.9rem] font-semibold leading-tight tracking-[-0.02em]">
          {collection.scope.heading}
        </h2>
        <div className="prose-editorial max-w-prose">
          {collection.scope.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      {/* Method */}
      <section id="method" className="scroll-mt-24 border-t border-rule py-14">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_2fr] lg:gap-14">
          <div>
            <h2 className="font-display text-[1.9rem] font-semibold leading-tight tracking-[-0.02em]">
              {collection.method.heading}
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
              {collection.method.intro}
            </p>
          </div>
          <div>
            <ol className="divide-y divide-rule border-y border-rule">
              {collection.method.steps.map((step, index) => (
                <li key={step} className="grid gap-2 py-4 sm:grid-cols-[2.5rem_1fr] sm:gap-4">
                  <span className="font-mono text-[10px] tracking-[0.1em] text-muted tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <p className="text-sm leading-relaxed text-ink-soft">{step}</p>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-xs leading-relaxed text-muted">{collection.method.note}</p>
          </div>
        </div>
      </section>

      {/* Limitations */}
      <section className="border-t border-rule py-14">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_2fr] lg:gap-14">
          <h2 className="font-display text-[1.9rem] font-semibold leading-tight tracking-[-0.02em]">
            {collection.limitations.heading}
          </h2>
          <div>
            <p className="max-w-prose text-[0.98rem] leading-relaxed text-ink-soft">
              {collection.limitations.intro}
            </p>
            <ul className="mt-6 space-y-4">
              {collection.limitations.items.map((item) => (
                <li
                  key={item}
                  className="border-l-2 border-l-rule pl-4 text-sm leading-relaxed text-ink-soft"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Closing */}
      <section className="pt-4">
        <div className="grid gap-6 rounded-xl border border-rule bg-surface p-7 shadow-plate sm:p-10 lg:grid-cols-[1.6fr_1fr] lg:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              {collection.eyebrow}
            </p>
            <h2 className="mt-3 max-w-[24ch] font-display text-[1.8rem] font-semibold leading-tight tracking-[-0.02em] sm:text-[2.1rem]">
              {t.home.closing.heading}
            </h2>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Button asChild variant="outline">
              <Link to={path('/about')}>
                {t.nav.about}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
