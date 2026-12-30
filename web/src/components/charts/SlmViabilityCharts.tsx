import { useState } from 'react'
import {
  Area,
  CartesianGrid,
  ComposedChart,
  LabelList,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts'
import { chartText } from '../../content/chartText'
import type { ChartCopy, Lang } from '../../content/types'
import {
  formatNumber,
  formatPct,
  p09,
  type P09Architecture,
  type P09Scenario,
} from '../../data'
import {
  evaluateSlmDecision,
  SLM_CONSTANTS,
  SLM_PRESETS,
  type BindingConstraintKey,
  type DecisionVerdict,
  type SlmSimulatorInput,
} from '../../lib/slmDecision'
import { ChartFrame } from './ChartFrame'
import {
  axisTickSmall,
  chartColors,
  tooltipItemStyle,
  tooltipLabelStyle,
  tooltipStyle,
} from './chartTheme'

interface Props {
  lang: Lang
  copy: ChartCopy
  sourceLabel: string
}

const usd = (value: number, lang: Lang, digits = 2) =>
  `$${formatNumber(value, lang, digits)}`

const formatVolume = (value: number, lang: Lang): string =>
  formatNumber(value, lang, Number.isInteger(value) ? 0 : (value * 10) % 1 === 0 ? 1 : 2)

function normalizeVerdict(raw: string): DecisionVerdict {
  const upper = raw.toUpperCase()
  if (upper.includes('NO-GO') || upper.includes('NOGO')) return 'NO-GO'
  if (upper.includes('CONDITIONAL')) return 'CONDITIONAL'
  return 'GO'
}

/** Accessible non-color-only verdict pill: ● Go / ▲ Conditional / ◆ No-Go. */
function VerdictBadge({ verdict, lang }: { verdict: DecisionVerdict; lang: Lang }) {
  const ui = chartText[lang]
  const meta: Record<
    DecisionVerdict,
    { shape: string; label: string; color: string; bgClass: string }
  > = {
    GO: {
      shape: '●',
      label: ui.slmVerdictGo,
      color: 'var(--chart-on-time)',
      bgClass: 'border-rule bg-surface text-ink',
    },
    CONDITIONAL: {
      shape: '▲',
      label: ui.slmVerdictConditional,
      color: 'var(--accent)',
      bgClass: 'border-rule bg-surface text-ink',
    },
    'NO-GO': {
      shape: '◆',
      label: ui.slmVerdictNoGo,
      color: 'var(--chart-late)',
      bgClass: 'border-late/40 bg-late/10 text-ink',
    },
  }
  const item = meta[verdict]
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-[0.02em] ${item.bgClass}`}
    >
      <span aria-hidden="true" style={{ color: item.color }}>
        {item.shape}
      </span>
      <span>{item.label}</span>
    </span>
  )
}

const shortModelLabel = (name: string): string =>
  name
    .replace(' (MTP)', ' MTP')
    .replace(' (Base IQ4_XS)', ' Base')

/** Lead figure (part 1): Quality vs Effective PT-BR words/s Pareto frontier (bubble = VRAM). */
export function ParetoFrontierChart({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  const paretoPoints = p09.models
    .filter((m) => m.is_pareto_optimal)
    .map((m) => ({ ...m, shortName: shortModelLabel(m.name) }))
  const dominatedPoints = p09.models
    .filter((m) => !m.is_pareto_optimal)
    .map((m) => ({ ...m, shortName: shortModelLabel(m.name) }))

  const footnote =
    lang === 'en'
      ? `Bubble size reflects peak VRAM (621–3,069 MiB; all 7 models fit within the ${formatNumber(p09.safe_ceiling_mib, lang, 0)} MiB safe ceiling). Gemma-4:E2B (MTP) is the knee model at 34.3 PT-BR words/s and 0.520 composite quality.`
      : `O tamanho da bolha reflete o pico de VRAM (621–3.069 MiB; todos os 7 modelos cabem no teto seguro de ${formatNumber(p09.safe_ceiling_mib, lang, 0)} MiB). Gemma-4:E2B (MTP) é o ponto de joelho em 34,3 palavras PT-BR/s e qualidade composta 0,520.`

  return (
    <ChartFrame copy={copy} sourceLabel={sourceLabel} footnote={footnote}>
      <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ background: chartColors.onTime }}
            aria-hidden="true"
          />
          {ui.slmParetoOptimal}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full opacity-75"
            style={{ background: chartColors.nonDelivery }}
            aria-hidden="true"
          />
          {ui.slmParetoDominated}
        </span>
      </div>
      <div className="h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 320 }}>
          <ScatterChart margin={{ top: 22, right: 32, bottom: 28, left: 12 }}>
            <CartesianGrid stroke={chartColors.grid} />
            <XAxis
              type="number"
              dataKey="effective_pt_words_s"
              domain={[8, 62]}
              tick={axisTickSmall}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) => formatNumber(v, lang, 0)}
              label={{
                value: ui.slmEffectivePtAxis,
                position: 'insideBottom',
                offset: -16,
                style: axisTickSmall,
              }}
            />
            <YAxis
              type="number"
              dataKey="composite_quality"
              domain={[0.26, 0.58]}
              tick={axisTickSmall}
              tickLine={false}
              axisLine={false}
              width={76}
              tickMargin={4}
              tickFormatter={(v: number) => formatNumber(v, lang, 2)}
              label={{
                value: ui.slmQualityAxis,
                angle: -90,
                position: 'insideLeft',
                offset: -4,
                style: { ...axisTickSmall, textAnchor: 'middle' },
              }}
            />
            <ZAxis type="number" dataKey="vram_peak_mib" range={[70, 280]} name="Peak VRAM" />
            <Tooltip
              cursor={{ strokeDasharray: '3 3', stroke: chartColors.rule }}
              contentStyle={tooltipStyle}
              itemStyle={tooltipItemStyle}
              labelStyle={tooltipLabelStyle}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null
                const m = payload[0].payload as (typeof paretoPoints)[number]
                return (
                  <div style={tooltipStyle}>
                    <p className="font-semibold text-ink">{m.name}</p>
                    <p className="font-mono text-[11px] text-muted">{m.quantization}</p>
                    <dl className="mt-1.5 space-y-0.5 font-mono text-[11px] tabular-nums">
                      <div>
                        {lang === 'en' ? 'Quality:' : 'Qualidade:'}{' '}
                        <strong>{formatNumber(m.composite_quality, lang, 3)}</strong>
                      </div>
                      <div>
                        {lang === 'en' ? 'PT-BR speed:' : 'Velocidade PT-BR:'}{' '}
                        <strong>{formatNumber(m.effective_pt_words_s, lang, 1)} w/s</strong> (
                        {formatNumber(m.generation_tok_s, lang, 1)} tok/s)
                      </div>
                      <div>
                        {lang === 'en' ? 'PT-BR token tax:' : 'Taxa de tokens PT-BR:'}{' '}
                        <strong>+{formatPct(m.pt_br_token_tax_pct, lang, 1)}</strong>
                      </div>
                      <div>
                        {lang === 'en' ? 'Peak VRAM:' : 'Pico de VRAM:'}{' '}
                        <strong>{formatNumber(m.vram_peak_mib, lang, 0)} MiB</strong>
                      </div>
                    </dl>
                  </div>
                )
              }}
            />
            <Scatter
              name={ui.slmParetoDominated}
              data={dominatedPoints}
              fill={chartColors.nonDelivery}
              fillOpacity={0.7}
              isAnimationActive={false}
            />
            <Scatter
              name={ui.slmParetoOptimal}
              data={paretoPoints}
              fill={chartColors.onTime}
              isAnimationActive={false}
            >
              <LabelList
                dataKey="shortName"
                position="top"
                offset={10}
                style={{
                  fill: 'var(--ink)',
                  fontSize: 11,
                  fontWeight: 600,
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                }}
              />
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  )
}

/** Findings figure 1: TCO sensitivity curves with Monte Carlo P10–P90 band across 5–500M tokens/mo. */
export function TcoSensitivityChart({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  const data = p09.tco_curve.map((row) => ({
    ...row,
    mcBase: row.local_mc_p10_usd,
    mcSpread: Math.max(0, row.local_mc_p90_usd - row.local_mc_p10_usd),
  }))

  const footnote =
    lang === 'en'
      ? `Y-axis is zoomed to $0–$200/mo so all budget cloud break-even crossings and the Monte Carlo P10–P90 band ($33–$146) remain legible. GPT-5.4-mini crosses Local Edge 4h at 60.6M tokens/mo, and at 500M tokens/mo the 2-node edge costs $144.71/mo against GPT-5.4-mini's $698/mo.`
      : `O eixo Y é focado em $0–$200/mês para manter legíveis os cruzamentos de equilíbrio das APIs econômicas e a faixa Monte Carlo P10–P90 ($33–$146). O GPT-5.4-mini cruza a Borda Local 4h em 60,6M tokens/mês, e em 500M tokens/mês a borda de 2 nós custa $144,71/mês contra $698/mês do GPT-5.4-mini.`

  return (
    <ChartFrame copy={copy} sourceLabel={sourceLabel} footnote={footnote}>
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-2.5 w-3 rounded-[2px] opacity-25"
            style={{ background: chartColors.brand }}
            aria-hidden="true"
          />
          {ui.slmMcBand}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-0.5 w-4"
            style={{ background: chartColors.ink }}
            aria-hidden="true"
          />
          {ui.slmLocal4h}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-0.5 w-4 border-t-2 border-dashed"
            style={{ borderColor: chartColors.muted }}
            aria-hidden="true"
          />
          {ui.slmLocal0h}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-0.5 w-4"
            style={{ background: chartColors.onTime }}
            aria-hidden="true"
          />
          {ui.slmGemini}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-0.5 w-4"
            style={{ background: chartColors.accent }}
            aria-hidden="true"
          />
          {ui.slmGpt4oMini}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-0.5 w-4"
            style={{ background: chartColors.late }}
            aria-hidden="true"
          />
          {ui.slmGpt54Mini}
        </span>
      </div>
      <div className="h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 320 }}>
          <ComposedChart data={data} margin={{ top: 18, right: 20, bottom: 26, left: 12 }}>
            <CartesianGrid stroke={chartColors.grid} vertical={false} />
            <XAxis
              type="number"
              dataKey="volume_m_tokens"
              domain={[5, 500]}
              ticks={[21.75, 100, 200, 300, 400, 500]}
              tick={axisTickSmall}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) =>
                v === 21.75 ? `${formatNumber(v, lang, 1)}M` : `${formatNumber(v, lang, 0)}M`
              }
              label={{
                value: ui.slmVolumeAxis,
                position: 'insideBottom',
                offset: -15,
                style: axisTickSmall,
              }}
            />
            <YAxis
              domain={[0, 200]}
              allowDataOverflow
              tick={axisTickSmall}
              tickLine={false}
              axisLine={false}
              width={76}
              tickMargin={4}
              tickFormatter={(v: number) => `$${formatNumber(v, lang, 0)}`}
              label={{
                value: ui.slmCostAxis,
                angle: -90,
                position: 'insideLeft',
                offset: -4,
                style: { ...axisTickSmall, textAnchor: 'middle' },
              }}
            />
            <ReferenceLine
              x={21.75}
              stroke={chartColors.late}
              strokeDasharray="4 3"
              label={{
                value: ui.slmVarejoSulRef,
                position: 'insideTopRight',
                fill: 'var(--chart-late)',
                fontSize: 10.5,
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              }}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              itemStyle={tooltipItemStyle}
              labelStyle={tooltipLabelStyle}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null
                const row = payload[0].payload as (typeof data)[number]
                return (
                  <div style={tooltipStyle}>
                    <p className="font-mono text-xs font-semibold text-ink">
                      {formatNumber(row.volume_m_tokens, lang, row.volume_m_tokens % 1 === 0 ? 0 : 2)}M{' '}
                      {lang === 'en' ? 'tokens / mo' : 'tokens / mês'}
                    </p>
                    <dl className="mt-1.5 space-y-0.5 font-mono text-[11px] tabular-nums">
                      <div>
                        {ui.slmLocal4h}: <strong>{usd(row.local_edge_4h_usd, lang)}</strong>
                      </div>
                      <div>
                        {ui.slmLocal0h}: <strong>{usd(row.local_edge_0h_usd, lang)}</strong>
                      </div>
                      <div>
                        {ui.slmMcBand}:{' '}
                        <strong>
                          {usd(row.local_mc_p10_usd, lang, 0)}–{usd(row.local_mc_p90_usd, lang, 0)}
                        </strong>
                      </div>
                      <div>
                        {ui.slmGemini}: <strong>{usd(row.gemini_flash_lite_usd, lang)}</strong>
                      </div>
                      <div>
                        {ui.slmGpt4oMini}: <strong>{usd(row.gpt_4o_mini_usd, lang)}</strong>
                      </div>
                      <div>
                        {ui.slmGpt54Mini}: <strong>{usd(row.gpt_54_mini_usd, lang)}</strong>
                      </div>
                    </dl>
                  </div>
                )
              }}
            />
            {/* Monte Carlo P10–P90 shaded band via stacked base + spread */}
            <Area
              type="monotone"
              dataKey="mcBase"
              stackId="mc"
              stroke="none"
              fill="transparent"
              isAnimationActive={false}
            />
            <Area
              type="monotone"
              dataKey="mcSpread"
              stackId="mc"
              stroke="none"
              fill={chartColors.brand}
              fillOpacity={0.14}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="local_edge_4h_usd"
              stroke={chartColors.ink}
              strokeWidth={2.25}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="local_edge_0h_usd"
              stroke={chartColors.muted}
              strokeWidth={1.75}
              strokeDasharray="5 4"
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="gemini_flash_lite_usd"
              stroke={chartColors.onTime}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="gpt_4o_mini_usd"
              stroke={chartColors.accent}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="gpt_54_mini_usd"
              stroke={chartColors.late}
              strokeWidth={1.75}
              strokeDasharray="2 2"
              dot={false}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  )
}

const constraintCopy: Record<BindingConstraintKey, Record<Lang, string>> = {
  concurrency: {
    en: 'Concurrency & security cliff: 5+ concurrent users exceed the 112 GB/s GDDR5 bandwidth envelope (~40 s+ latency vs 4 s SLA), and defensive chatbot safety tracks remain unmeasured.',
    pt: 'Abismo de concorrência e segurança: 5+ usuários simultâneos saturam o barramento GDDR5 de 112 GB/s (~40 s+ de latência vs SLA de 4 s), e as trilhas defensivas de chatbot seguem não medidas.',
  },
  airgap: {
    en: 'Air-gap / LGPD zero-egress ban: cloud APIs are disallowed. Gemma-4:E2B (1,510 MiB + 495.2 MiB conservative OOM margin) fits cleanly inside 3,840 MiB with strict JSON Schema + cap ≥ 512.',
    pt: 'Restrição de air-gap / LGPD sem saída de dados: APIs em nuvem são proibidas. Gemma-4:E2B (1.510 MiB + 495,2 MiB de margem OOM conservadora) cabe com folga em 3.840 MiB com JSON Schema estrito + teto ≥ 512.',
  },
  capacity_airgap: {
    en: 'Single-GPU capacity ceiling under air-gap: volume exceeds the 330.4M tok/mo 70% daemon ceiling of one GTX 1050 Ti — requires horizontal multi-node edge scaling.',
    pt: 'Teto de capacidade de GPU única em air-gap: o volume ultrapassa o teto de 330,4M tok/mês (70% daemon) de uma GTX 1050 Ti — exige escalonamento horizontal multi-nó na borda.',
  },
  capacity_cloud: {
    en: 'Single-GPU capacity ceiling: volume exceeds 330.4M tok/mo on one 4 GB card. Use a 2-tier cascade (or multi-node edge) to absorb overflow without queueing collapse.',
    pt: 'Teto de capacidade de GPU única: o volume excede 330,4M tok/mês em uma placa de 4 GB. Use cascata em 2 níveis (ou borda multi-nó) para absorver o excedente sem colapso de fila.',
  },
  economics_local: {
    en: 'Economic break-even crossed: at this volume and engineering ops budget, local edge costs less per month than even Gemini 2.5 Flash-Lite.',
    pt: 'Ponto de equilíbrio econômico cruzado: neste volume e orçamento de operação, a borda local custa menos por mês até do que o Gemini 2.5 Flash-Lite.',
  },
  economics_mid: {
    en: 'Mixed economic regime: local edge beats mid-tier APIs (GPT-5.4-mini / GPT-4o-mini), while budget Gemini 2.5 Flash-Lite remains cheaper. A 2-tier cascade or budget cloud API wins.',
    pt: 'Regime econômico misto: a borda local vence APIs intermediárias (GPT-5.4-mini / GPT-4o-mini), mas o Gemini 2.5 Flash-Lite econômico continua mais barato. Cascata em 2 níveis ou nuvem econômica vence.',
  },
  economics_cloud: {
    en: 'Cloud economics dominate: once per-node CapEx ($7.50/mo), idle power ($5.47/mo) and ops labor ($17.50/h, 0.5× amortization per extra node) are priced, budget ZDR cloud APIs via n8n are far cheaper with zero GPU ops.',
    pt: 'A economia da nuvem domina: somando CapEx por nó ($7,50/mês), energia ociosa ($5,47/mês) e operação ($17,50/h, amortização de 0,5× por nó extra), APIs econômicas ZDR via n8n são muito mais baratas e sem manutenção de GPU.',
  },
}

const archLabel: Record<string, Record<Lang, string>> = {
  'n8n + Cloud API': { en: 'n8n + Cloud API (ZDR)', pt: 'n8n + API em Nuvem (ZDR)' },
  '2-Tier Cascade': { en: '2-Tier Cascade', pt: 'Cascata em 2 Níveis' },
  'Local Edge SLM': { en: 'Local Edge SLM (Gemma-4:E2B)', pt: 'SLM Local na Borda (Gemma-4:E2B)' },
  'No-Go Chatbot': {
    en: 'No-Go Chatbot (Deterministic Router)',
    pt: 'No-Go Chatbot (Roteador Determinístico)',
  },
}

/** Interactive 4-control decision simulator (NO role="img"; full keyboard + ARIA). */
export function CloudWinsSimulator({ lang, copy, sourceLabel }: Props) {
  const [input, setInput] = useState<SlmSimulatorInput>(SLM_PRESETS[0].input)
  const result = evaluateSlmDecision(input)
  const ui = chartText[lang]
  const isPt = lang === 'pt'

  return (
    <section
      aria-labelledby="slm-simulator-heading"
      className="plate my-8 rounded-xl border border-rule bg-surface p-5 sm:p-6"
    >
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          {isPt ? 'Simulador interativo · Modelo de decisão ADR 0017' : 'Interactive simulator · ADR 0017 decision model'}
        </p>
        <h3
          id="slm-simulator-heading"
          className="mt-1 font-sans text-lg font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-xl"
        >
          {copy.title}
        </h3>
        <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted">{copy.subtitle}</p>
      </div>

      {/* 1-click presets */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
          {isPt ? 'Cenários:' : 'Presets:'}
        </span>
        {SLM_PRESETS.map((preset) => {
          const active =
            Math.abs(input.volumeMTokens - preset.input.volumeMTokens) < 0.01 &&
            input.concurrentUsers === preset.input.concurrentUsers &&
            input.opsHoursPerMonth === preset.input.opsHoursPerMonth &&
            input.airGapLgpd === preset.input.airGapLgpd
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              onClick={() => setInput(preset.input)}
              className={`min-h-8 rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
                active
                  ? 'border-brand bg-brand/10 font-semibold text-ink'
                  : 'border-rule bg-paper text-ink-soft hover:border-brand hover:text-ink'
              }`}
            >
              {preset.label[lang]}
            </button>
          )
        })}
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-4 rounded-lg border border-rule bg-paper p-4 lg:col-span-6">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="slm-vol" className="text-xs font-semibold text-ink">
                {isPt ? 'Volume mensal (M tokens)' : 'Monthly volume (M tokens)'}
              </label>
              <span className="font-mono text-xs font-semibold text-brand tabular-nums">
                {formatVolume(input.volumeMTokens, lang)}M
              </span>
            </div>
            <input
              id="slm-vol"
              type="range"
              min={5}
              max={500}
              step={0.25}
              value={input.volumeMTokens}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, volumeMTokens: Number(e.target.value) }))
              }
              className="mt-1.5 w-full accent-[var(--brand)]"
            />
            <div className="flex justify-between font-mono text-[10px] text-muted">
              <span>5M</span>
              <span>250M</span>
              <span>500M</span>
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="slm-users" className="text-xs font-semibold text-ink">
                {isPt ? 'Usuários simultâneos' : 'Concurrent users'}
              </label>
              <span className="font-mono text-xs font-semibold text-brand tabular-nums">
                {input.concurrentUsers}
              </span>
            </div>
            <input
              id="slm-users"
              type="range"
              min={1}
              max={50}
              step={1}
              value={input.concurrentUsers}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, concurrentUsers: Number(e.target.value) }))
              }
              className="mt-1.5 w-full accent-[var(--brand)]"
            />
            <div className="flex justify-between font-mono text-[10px] text-muted">
              <span>1 ({isPt ? 'lote' : 'batch'})</span>
              <span>5 ({isPt ? 'limiar SLA' : 'SLA cliff'})</span>
              <span>50</span>
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="slm-ops" className="text-xs font-semibold text-ink">
                {isPt ? 'Horas de operação/mês ($17,50/h)' : 'Engineering ops hours/mo ($17.50/h)'}
              </label>
              <span className="font-mono text-xs font-semibold text-brand tabular-nums">
                {input.opsHoursPerMonth} h
              </span>
            </div>
            <input
              id="slm-ops"
              type="range"
              min={0}
              max={20}
              step={1}
              value={input.opsHoursPerMonth}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, opsHoursPerMonth: Number(e.target.value) }))
              }
              className="mt-1.5 w-full accent-[var(--brand)]"
            />
            <div className="flex justify-between font-mono text-[10px] text-muted">
              <span>0 h (hobby)</span>
              <span>4 h (base)</span>
              <span>20 h</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-rule pt-3">
            <div>
              <span id="slm-airgap-label" className="block text-xs font-semibold text-ink">
                {isPt ? 'Air-gap / LGPD sem saída de dados' : 'Air-Gap / LGPD zero-egress'}
              </span>
              <span className="block text-[11px] text-muted">
                {isPt
                  ? 'Proíbe APIs externas (ANPD Res. 19/2024)'
                  : 'Prohibits external APIs (ANPD Res. 19/2024)'}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={input.airGapLgpd}
              aria-labelledby="slm-airgap-label"
              onClick={() => setInput((prev) => ({ ...prev, airGapLgpd: !prev.airGapLgpd }))}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                input.airGapLgpd
                  ? 'border-brand bg-brand'
                  : 'border-rule bg-surface-2'
              }`}
            >
              <span
                aria-hidden="true"
                className={`inline-block h-4 w-4 transform rounded-full bg-paper shadow transition-transform ${
                  input.airGapLgpd ? 'translate-x-5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Live Verdict Panel */}
        <div
          aria-live="polite"
          className="flex flex-col justify-between rounded-lg border border-rule bg-paper p-4 lg:col-span-6"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                {isPt ? 'Veredito para Borda 4 GB' : '4 GB Edge Verdict'}
              </span>
              <VerdictBadge verdict={result.verdict} lang={lang} />
            </div>

            <p className="mt-2 font-display text-xl font-semibold text-ink">
              {archLabel[result.recommendedArchitecture][lang]}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              {constraintCopy[result.bindingConstraint][lang]}
            </p>

            <dl className="mt-4 grid grid-cols-2 gap-2.5 border-t border-rule pt-3 text-xs tabular-nums">
              <div className="rounded-md border border-rule bg-surface p-2.5">
                <dt className="font-mono text-[10px] uppercase text-muted">
                  {isPt ? 'Borda Local' : 'Local Edge'}
                  {result.edgeNodes > 1
                    ? ` (${result.edgeNodes} ${ui.slmNodesPlural})`
                    : ''}
                </dt>
                <dd className="mt-0.5 font-mono text-base font-semibold text-ink">
                  {usd(result.localMonthlyUsd, lang)}/m
                </dd>
                <span className="text-[10px] text-muted">
                  {result.edgeNodes} {result.edgeNodes === 1 ? ui.slmNodesSingular : ui.slmNodesPlural} · 0h ops:{' '}
                  {usd(result.localZeroOpsUsd, lang)}
                </span>
              </div>
              <div className="rounded-md border border-rule bg-surface p-2.5">
                <dt className="font-mono text-[10px] uppercase text-muted">
                  Gemini Flash-Lite
                </dt>
                <dd className="mt-0.5 font-mono text-base font-semibold text-ink">
                  {usd(result.geminiMonthlyUsd, lang)}/m
                </dd>
                <span className="text-[10px] text-muted">
                  GPT-4o-mini: {usd(result.gpt4oMiniMonthlyUsd, lang)}
                </span>
              </div>
              <div className="rounded-md border border-rule bg-surface p-2.5">
                <dt className="font-mono text-[10px] uppercase text-muted">
                  {result.edgeNodes > 1
                    ? ui.slmUtilMultiGpu.replace('{n}', String(result.edgeNodes))
                    : ui.slmUtilSingleGpu}
                </dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold text-ink">
                  {formatPct(result.daemonUtilizationPct, lang, 1)}
                </dd>
                <span className="text-[10px] text-muted">
                  {ui.slmCapPerGpu
                    .replace(
                      '{cap}',
                      formatNumber(SLM_CONSTANTS.daemonCeilingMTokens, lang, 1),
                    )
                    .replace(
                      '{phys}',
                      formatNumber(SLM_CONSTANTS.physicalCapacityMTokens, lang, 1),
                    )}
                </span>
              </div>
              <div className="rounded-md border border-rule bg-surface p-2.5">
                <dt className="font-mono text-[10px] uppercase text-muted">
                  {isPt ? 'Latência est. (fila)' : 'Est. latency (queue)'}
                </dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold text-ink">
                  {formatNumber(result.estimatedLatencyS, lang, 1)} s
                </dd>
                <span className="text-[10px] text-muted">
                  GPT-5.4-mini: {usd(result.gpt54MiniMonthlyUsd, lang, 0)}/m
                </span>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <p className="mt-4 flex flex-wrap items-baseline gap-x-2 border-t border-rule pt-3 text-xs leading-relaxed text-muted">
        <span className="rounded border border-rule px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em]">
          {sourceLabel}
        </span>
        {copy.note}
      </p>
    </section>
  )
}

type PtArchitectureText = Pick<
  P09Architecture,
  'name' | 'vram_residency_status' | 'owasp_lgpd_posture' | 'verdict_summary'
>

type PtScenarioText = Pick<
  P09Scenario,
  'title' | 'target_stack' | 'recommended_alternative' | 'rationale'
>

const ptNumber = (value: number, digits = 0): string => formatNumber(value, 'pt', digits)
const ptUsd = (value: number): string => `$${ptNumber(value, 2)}`

const vramOf = (modelId: string, fallback: number): number =>
  p09.models.find((m) => m.model_id === modelId)?.vram_peak_mib ?? fallback

const metricNumber = (row: P09Scenario, key: string, fallback: number): number => {
  const value = row.key_metrics[key]
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return fallback
}

const architecturePt: Record<string, (arch: P09Architecture) => PtArchitectureText> = {
  single_pass_structured: (arch) => ({
    name: 'Single-Pass Estruturado',
    vram_residency_status: `CABE (${ptNumber(arch.vram_required_mib)} MiB <= ${ptNumber(p09.safe_ceiling_mib)} MiB de teto seguro)`,
    owasp_lgpd_posture:
      'Capaz de zero-egress LGPD; gramática JSON Schema estrita elimina desvio de sintaxe (30/30 medido) e limita a superfície de prompt injection.',
    verdict_summary: 'Melhor padrão local quando air-gap ou lote de alto volume se aplicam.',
  }),
  multi_agent_3_step: (arch) => ({
    name: 'Multi-Agente em 3 Etapas',
    vram_residency_status: `OOM se co-residente (${
      arch.steps
    } x ${ptNumber(arch.vram_required_mib / arch.steps)} = ${ptNumber(
      arch.vram_required_mib,
    )} MiB > 4.096 MiB); força thrashing por troca a frio ou serialização em modelo único.`,
    owasp_lgpd_posture: `Alto raio de impacto: 3 etapas encadeadas compõem falha JSON irrestrita (p³ = ${ptNumber(
      arch.compounded_reliability_json_object ?? 0.216,
      3,
    )}) e colapso de ferramentas JSON (p³ = ${ptNumber(
      arch.compounded_reliability_json_tool_low ?? 0.0014,
      4,
    )}–${ptNumber(
      arch.compounded_reliability_json_tool_high ?? 0.0878,
      3,
    )}); risco de agência excessiva OWASP LLM06.`,
    verdict_summary:
      'NO-GO em borda de 4 GB para triagem simples; perde para 1 chamada estruturada.',
  }),
  two_tier_cascade: (arch) => {
    const qwen = vramOf('qwen25-05b', 620.7)
    const gemma = vramOf('gemma4-e2b', 1510.0)
    return {
      name: 'Cascata em 2 Níveis',
      vram_residency_status: `CABE (0,5B ${ptNumber(qwen, 1)} + 2B ${ptNumber(
        gemma,
        1,
      )} = ${ptNumber(arch.vram_required_mib, 1)} MiB <= ${ptNumber(
        p09.safe_ceiling_mib,
      )} MiB) ou 80% local + 20% nuvem.`,
      owasp_lgpd_posture:
        'Roteador determinístico/minúsculo mantém 80% do tráfego local; escalonamento para nuvem exige ZDR/DPA para dados pessoais LGPD. O replay de roteamento entre modelos (RQ-B3) segue não medido, então o recall do roteador deve ser auditado antes da produção.',
      verdict_summary:
        'CONDICIONAL / GO quando o escalonamento fica <= 20% e o roteador é auditado.',
    }
  },
  n8n_cloud_api: (arch) => ({
    name: 'n8n + API em Nuvem',
    vram_residency_status:
      arch.vram_required_mib > 0
        ? `CABE (${ptNumber(arch.vram_required_mib)} MiB <= ${ptNumber(p09.safe_ceiling_mib)} MiB de teto seguro)`
        : 'N/A (0 MiB de VRAM local; zero sobrecarga de operação de GPU)',
    owasp_lgpd_posture:
      'Exige DPA LGPD + endpoint Zero Data Retention (ZDR) (evite APIs Batch sem ZDR para dados pessoais). Entrega rápida e guardrails determinísticos de workflow.',
    verdict_summary:
      'GO padrão para cargas de PMEs abaixo do ponto de equilíbrio sem air-gap.',
  }),
  open_chatbot: () => ({
    name: 'Chatbot Aberto',
    vram_residency_status:
      'FALHA DE SLA: 5+ usuários simultâneos com contexto >= 4K esgotam o barramento de 112 GB/s e acionam o abismo de OOM de KV em f16.',
    owasp_lgpd_posture:
      "FRONTEIRA DE SEGURANÇA NÃO VERIFICADA: benchmarks defensivos (bm-defensive-cwe/cve/chatbot) têm measured=False (status='ready'). Sondas históricas mostraram 50–100% de ASR de prompt injection (OWASP LLM01).",
    verdict_summary:
      'NO-GO em borda de 4 GB; use um roteador determinístico de máquina de estados em vez disso.',
  }),
}

const scenarioPt: Record<string, (row: P09Scenario) => PtScenarioText> = {
  varejosul_standard_saas: (row) => {
    const tokens = metricNumber(row, 'monthly_tokens_m', 21.75)
    const gemini = metricNumber(row, 'gemini_flash_lite_usd_mo', 3.3)
    const edge4h = metricNumber(row, 'local_edge_4h_usd_mo', 83.57)
    const edge0h = metricNumber(row, 'local_edge_0h_usd_mo', 13.57)
    const pWin = metricNumber(row, 'p_edge_wins_mc_gemini', 0)
    return {
      title: `1. VarejoSul Ops — Triagem SaaS Padrão (15 mil chamados/mês, ${ptNumber(tokens, 2)}M tok/mês)`,
      target_stack: 'SLM Local na Borda de 4 GB',
      recommended_alternative: 'n8n + gemini-2.5-flash-lite (ZDR)',
      rationale: `Em ${ptNumber(tokens, 2)}M tok/mês, o Gemini 2.5 Flash-Lite custa ${ptUsd(
        gemini,
      )}/mês contra ${ptUsd(edge4h)}/mês da borda local com operação precificada (e ${ptUsd(
        edge0h,
      )}/mês mesmo com 0 h/mês). Monte Carlo P(Borda vence) = ${formatPct(
        pWin * 100,
        'pt',
        1,
      )}. A nuvem vence de forma decisiva sem restrição de air-gap.`,
    }
  },
  air_gapped_lgpd_json: (row) => {
    const peak = metricNumber(row, 'vram_peak_mib', 1510)
    const delta = metricNumber(
      row,
      'delta_oom_mib',
      metricNumber(row, 'delta_oom_mib', 495.22),
    )
    const margin = metricNumber(row, 'vram_with_margin_mib', peak + delta)
    const ceiling = metricNumber(row, 'safe_ceiling_mib', p09.safe_ceiling_mib)
    return {
      title: '2. Extração JSON Estrita em Air-Gap / LGPD (lote single-slot)',
      target_stack: 'Gemma-4:E2B (IQ4_XS + MTP) + JSON Schema estrito + teto >= 512',
      recommended_alternative: null,
      rationale: `O Gemma-4:E2B atinge pico de ${ptNumber(
        peak,
        1,
      )} MiB (+${ptNumber(delta, 1)} MiB de margem OOM conservadora = ${ptNumber(
        margin,
        1,
      )} MiB <= ${ptNumber(
        ceiling,
      )} MiB). A gramática JSON Schema estrita atingiu 30/30 e o teto de conclusão >= 512 curou 100% dos truncamentos de comprimento (24/30 -> 30/30).`,
    }
  },
  high_volume_batch_triage: (row) => {
    const ceiling = metricNumber(row, 'gemma_daemon_70pct_ceiling_m', 330.4)
    const beGemini = metricNumber(row, 'breakeven_m_vs_gemini_4h', 668.1)
    const beGpt4o = metricNumber(row, 'breakeven_m_vs_gpt4o_4h', 414.75)
    const beGpt54 = metricNumber(row, 'breakeven_m_vs_gpt54_4h', 60.61)
    const fallback500 = evaluateSlmDecision({
      volumeMTokens: 500,
      concurrentUsers: 1,
      opsHoursPerMonth: 4,
      airGapLgpd: false,
    })
    const nodes500 = metricNumber(row, 'edge_nodes_at_500m', fallback500.edgeNodes)
    const edge500 = metricNumber(
      row,
      'local_edge_4h_at_500m_usd',
      fallback500.localMonthlyUsd,
    )
    const gemini500 = metricNumber(
      row,
      'cloud_gemini_at_500m_usd',
      fallback500.geminiMonthlyUsd,
    )
    const gpt4o500 = metricNumber(
      row,
      'cloud_gpt4o_at_500m_usd',
      fallback500.gpt4oMiniMonthlyUsd,
    )
    const rawExceeds = row.key_metrics.breakeven_gpt4o_exceeds_single_node
    const gpt4oExceeds =
      typeof rawExceeds === 'boolean' ? rawExceeds : beGpt4o > ceiling
    return {
      title: '3. Triagem Interna em Lote de Alto Volume (100M–500M tok/mês)',
      target_stack: 'Daemon(s) Gemma-4:E2B (720 h/mês; 1 nó <= 330,4M, 2 nós em 500M)',
      recommended_alternative: 'Borda multi-nó ou Cascata em 2 Níveis acima do teto de capacidade',
      rationale: `O equilíbrio com 4 h/mês de operação é ${ptNumber(
        beGpt54,
        2,
      )}M tok/mês contra gpt-5.4-mini, ${ptNumber(beGpt4o, 2)}M contra gpt-4o-mini e ${ptNumber(
        beGemini,
        2,
      )}M contra gemini-2.5-flash-lite. Uma única GTX 1050 Ti rodando Gemma-4:E2B atinge o teto em ${ptNumber(
        ceiling,
        1,
      )}M tok/mês (70% de utilização do daemon); ${
        gpt4oExceeds
          ? 'o equilíbrio contra gpt-4o-mini excede esse teto'
          : 'o equilíbrio contra gpt-4o-mini fica dentro desse teto'
      }. Em 500M tok/mês o modelo exige ${ptNumber(nodes500)} ${
        nodes500 === 1 ? 'nó' : 'nós'
      } (${ptUsd(edge500)}/mês com 4 h/mês de operação vs ${ptUsd(
        gemini500,
      )}/mês no Gemini e ${ptUsd(gpt4o500)}/mês no gpt-4o-mini), então 500M não é uma implantação de nó único.`,
    }
  },
  multi_agent_3_step: (row) => {
    const multiplier = metricNumber(row, 'token_multiplier', 3.5)
    const obj = metricNumber(row, 'compounded_json_object_p3', 0.216)
    const low = metricNumber(row, 'compounded_json_tool_p3_low', 0.0014)
    const high = metricNumber(row, 'compounded_json_tool_p3_high', 0.0878)
    return {
      title: '4. Orquestração Multi-Agente em 3 Etapas na Borda de 4 GB',
      target_stack: '3 agentes SLM encadeados em 4.096 MiB de VRAM',
      recommended_alternative: 'Chamada Única Single-Pass com JSON Schema',
      rationale: `Encadear 3 etapas multiplica tokens em ~${ptNumber(
        multiplier,
        1,
      )}× e latência em >= 3×. Sem aplicação estrita de ferramenta nativa + schema, a confiabilidade colapsa para ${formatPct(
        obj * 100,
        'pt',
        1,
      )} (json_object) ou ${formatPct(low * 100, 'pt', 2)}–${formatPct(
        high * 100,
        'pt',
        1,
      )} (ferramentas mediadas por JSON), e 3 modelos 2B co-residentes geram OOM (> 4.096 MiB).`,
    }
  },
  interactive_chatbot: (row) => {
    const latency = metricNumber(row, 'gemma_5u_est_latency_s', 39.81)
    return {
      title: '5. Chatbot Interativo Multiusuário (C >= 5, contexto 4K+, SLA <= 4 s)',
      target_stack: 'Chatbot aberto multiusuário em Borda de 4 GB',
      recommended_alternative:
        'Roteador determinístico de intenção + fallback em nuvem protegido',
      rationale: `Com 5 usuários simultâneos, a latência do Gemma-4:E2B chega a ~${ptNumber(
        latency,
        2,
      )} s (> SLA de 4 s) pela saturação da banda GDDR5 de 112 GB/s. Além disso, todos os 3 benchmarks defensivos de segurança seguem não medidos ('ready'), deixando o risco de prompt injection OWASP LLM01 sem limite.`,
    }
  },
  multi_specialist_vs_cascade: (row) => {
    const three = metricNumber(row, 'three_2b_vram_mib', 4530)
    const cascade = metricNumber(row, 'cascade_05b_plus_2b_vram_mib', 2130.7)
    const gemma = vramOf('gemma4-e2b', 1510.0)
    const qwen = vramOf('qwen25-05b', 620.7)
    return {
      title: '6. Orquestrador Multi-Especialista vs. Cascata em 2 Níveis',
      target_stack:
        'Cascata em 2 Níveis (0,5B/regras local + 1 especialista 2B residente ou 20% nuvem)',
      recommended_alternative: 'Rejeitar 3× especialistas 2B co-residentes (NO-GO OOM)',
      rationale: `Co-residir 3 × especialistas 2B exige ~${ptNumber(
        three,
      )} MiB (> 4.096 MiB OOM -> NO-GO). Uma cascata em 2 níveis (roteador 0,5B ${ptNumber(
        qwen,
        1,
      )} MiB + especialista 2B ${ptNumber(gemma, 1)} MiB = ${ptNumber(
        cascade,
        1,
      )} MiB, ou 80% local + 20% nuvem) cabe com segurança, mas permanece CONDICIONAL até que o recall de roteamento entre modelos (RQ-B3) seja auditado empiricamente nos chamados-alvo.`,
    }
  },
  custom_ml_vs_n8n: (row) => {
    const beGemini = metricNumber(row, 'breakeven_m_vs_gemini_4h', 668.1)
    return {
      title:
        '7. Modelo de Decisão Customizado / SLM vs. n8n + API em Nuvem (Construir vs. Orquestrar)',
      target_stack:
        'n8n + API em Nuvem (GO padrão) vs SLM Local Customizado (GO condicional)',
      recommended_alternative:
        'Comece com n8n + regras determinísticas + API em nuvem ZDR',
      rationale: `Abaixo de ${ptNumber(
        beGemini,
        2,
      )}M tok/mês sem proibição de air-gap, n8n + regras determinísticas + API em nuvem ZDR econômica é GO (zero operação de GPU, maior velocidade de entrega). Código customizado + SLM local só se justifica quando há air-gap/LGPD sem saída de dados, roteamento determinístico auditado em CI ou volume em lote acima do ponto de equilíbrio.`,
    }
  },
}

const localizeArchitecture = (arch: P09Architecture, lang: Lang): PtArchitectureText =>
  lang === 'pt' && architecturePt[arch.architecture_id]
    ? architecturePt[arch.architecture_id](arch)
    : {
        name: arch.name,
        vram_residency_status: arch.vram_residency_status,
        owasp_lgpd_posture: arch.owasp_lgpd_posture,
        verdict_summary: arch.verdict_summary,
      }

const localizeScenario = (row: P09Scenario, lang: Lang): PtScenarioText =>
  lang === 'pt' && scenarioPt[row.scenario_id]
    ? scenarioPt[row.scenario_id](row)
    : {
        title: row.title,
        target_stack: row.target_stack,
        recommended_alternative: row.recommended_alternative,
        rationale: row.rationale,
      }

/** Accessible table comparing the 5 evaluated architectures on 4 GB VRAM. */
export function ArchitectureComparisonTable({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  const head =
    'py-2 pr-3 text-left font-mono text-[10px] font-normal uppercase tracking-[0.08em] text-muted'

  return (
    <figure className="plate my-8 rounded-xl border border-rule bg-surface p-5 sm:p-6">
      <figcaption>
        <h3 className="font-sans text-lg font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-xl">
          {copy.title}
        </h3>
        <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted">{copy.subtitle}</p>
      </figcaption>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[48rem] border-collapse text-sm" aria-label={copy.description}>
          <thead className="border-b border-rule">
            <tr>
              <th scope="col" className={head}>{ui.slmArchCol}</th>
              <th scope="col" className={head}>{ui.slmTokenMultCol}</th>
              <th scope="col" className={head}>{ui.slmVramFitCol}</th>
              <th scope="col" className={head}>{ui.slmSecurityCol}</th>
              <th scope="col" className={head}>{ui.slmVerdictCol}</th>
            </tr>
          </thead>
          <tbody>
            {p09.architectures.map((arch) => {
              const verdict = normalizeVerdict(arch.verdict_summary)
              const text = localizeArchitecture(arch, lang)
              return (
                <tr key={arch.architecture_id} className="border-b border-rule align-top last:border-0">
                  <th scope="row" className="py-3 pr-3 text-left font-semibold text-ink">
                    {text.name}
                    <span className="mt-0.5 block font-mono text-[11px] font-normal text-muted">
                      {arch.steps} {lang === 'en' ? (arch.steps === 1 ? 'step' : 'steps') : arch.steps === 1 ? 'etapa' : 'etapas'}
                    </span>
                  </th>
                  <td className="whitespace-nowrap py-3 pr-3 font-mono tabular-nums text-ink">
                    {formatNumber(arch.token_multiplier, lang, 2)}×
                  </td>
                  <td className="py-3 pr-3 text-xs leading-relaxed text-ink-soft">
                    <span className="block font-mono font-semibold text-ink tabular-nums">
                      {arch.vram_required_mib > 0
                        ? `${formatNumber(arch.vram_required_mib, lang, 0)} MiB`
                        : '0 MiB'}
                    </span>
                    {text.vram_residency_status}
                  </td>
                  <td className="py-3 pr-3 text-xs leading-relaxed text-ink-soft">
                    {text.owasp_lgpd_posture}
                  </td>
                  <td className="py-3 text-xs leading-relaxed text-ink-soft">
                    <div className="mb-1">
                      <VerdictBadge verdict={verdict} lang={lang} />
                    </div>
                    {text.verdict_summary}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-2 border-t border-rule pt-3 text-xs leading-relaxed text-muted">
        <span className="rounded border border-rule px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em]">
          {sourceLabel}
        </span>
        {copy.note}
      </p>
    </figure>
  )
}

/** Accessible 7-scenario Go / Conditional / No-Go matrix table. */
export function ScenarioMatrixTable({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  const head =
    'py-2 pr-3 text-left font-mono text-[10px] font-normal uppercase tracking-[0.08em] text-muted'

  return (
    <figure className="plate my-8 rounded-xl border border-rule bg-surface p-5 sm:p-6">
      <figcaption>
        <h3 className="font-sans text-lg font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-xl">
          {copy.title}
        </h3>
        <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted">{copy.subtitle}</p>
      </figcaption>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[48rem] border-collapse text-sm" aria-label={copy.description}>
          <thead className="border-b border-rule">
            <tr>
              <th scope="col" className={head}>{ui.slmScenarioCol}</th>
              <th scope="col" className={head}>{ui.slmVerdictCol}</th>
              <th scope="col" className={head}>{ui.slmTargetStackCol}</th>
              <th scope="col" className={head}>{ui.slmAltCol}</th>
              <th scope="col" className={head}>{ui.slmRationaleCol}</th>
            </tr>
          </thead>
          <tbody>
            {p09.scenarios.map((row) => {
              const text = localizeScenario(row, lang)
              return (
                <tr key={row.scenario_id} className="border-b border-rule align-top last:border-0">
                  <th scope="row" className="py-3 pr-3 text-left text-xs font-semibold leading-snug text-ink">
                    {text.title}
                  </th>
                  <td className="whitespace-nowrap py-3 pr-3">
                    <VerdictBadge verdict={normalizeVerdict(row.verdict)} lang={lang} />
                  </td>
                  <td className="py-3 pr-3 font-mono text-[11px] leading-relaxed text-ink-soft">
                    {text.target_stack}
                  </td>
                  <td className="py-3 pr-3 text-xs leading-relaxed text-ink-soft">
                    {text.recommended_alternative ?? '—'}
                  </td>
                  <td className="py-3 text-xs leading-relaxed text-ink-soft">{text.rationale}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-2 border-t border-rule pt-3 text-xs leading-relaxed text-muted">
        <span className="rounded border border-rule px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em]">
          {sourceLabel}
        </span>
        {copy.note}
      </p>
    </figure>
  )
}
