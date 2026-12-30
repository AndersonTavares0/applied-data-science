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
import { formatNumber, formatPct, p09 } from '../../data'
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
              width={48}
              tickFormatter={(v: number) => formatNumber(v, lang, 2)}
              label={{
                value: ui.slmQualityAxis,
                angle: -90,
                position: 'insideLeft',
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
      ? `Y-axis is zoomed to $0–$200/mo so all budget cloud break-even crossings and the Monte Carlo P10–P90 band ($33–$153) remain legible. GPT-5.4-mini crosses Local Edge 4h at 62.3M tokens/mo and climbs to $698/mo at 500M.`
      : `O eixo Y é focado em $0–$200/mês para manter legíveis os cruzamentos de equilíbrio das APIs econômicas e a faixa Monte Carlo P10–P90 ($33–$153). O GPT-5.4-mini cruza a Borda Local 4h em 62,3M tokens/mês e chega a $698/mês em 500M.`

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
          <ComposedChart data={data} margin={{ top: 18, right: 20, bottom: 26, left: 10 }}>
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
              width={50}
              tickFormatter={(v: number) => `$${formatNumber(v, lang, 0)}`}
              label={{
                value: ui.slmCostAxis,
                angle: -90,
                position: 'insideLeft',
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
    en: 'Air-gap / LGPD zero-egress ban: cloud APIs are disallowed. Gemma-4:E2B (1,510 MiB + 394.2 MiB q95 margin) fits cleanly inside 3,840 MiB with strict JSON Schema + cap ≥ 512.',
    pt: 'Restrição de air-gap / LGPD sem saída de dados: APIs em nuvem são proibidas. Gemma-4:E2B (1.510 MiB + 394,2 MiB de margem q95) cabe com folga em 3.840 MiB com JSON Schema estrito + teto ≥ 512.',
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
    en: 'Cloud economics dominate: once CapEx ($7.50/mo), idle power ($5.47/mo) and ops labor ($17.50/h) are priced, budget ZDR cloud APIs via n8n are far cheaper with zero GPU ops.',
    pt: 'A economia da nuvem domina: somando CapEx ($7,50/mês), energia ociosa ($5,47/mês) e operação ($17,50/h), APIs econômicas ZDR via n8n são muito mais baratas e sem manutenção de GPU.',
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
                {formatNumber(input.volumeMTokens, lang, input.volumeMTokens % 1 === 0 ? 0 : 2)}M
              </span>
            </div>
            <input
              id="slm-vol"
              type="range"
              min={5}
              max={500}
              step={1}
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
                </dt>
                <dd className="mt-0.5 font-mono text-base font-semibold text-ink">
                  {usd(result.localMonthlyUsd, lang)}/m
                </dd>
                <span className="text-[10px] text-muted">
                  {isPt ? '0h ops:' : '0h ops:'} {usd(result.localZeroOpsUsd, lang)}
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
                  {isPt ? 'Utilização 1 GPU (720h)' : '1-GPU util (720h)'}
                </dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold text-ink">
                  {formatPct(result.daemonUtilizationPct, lang, 1)}
                </dd>
                <span className="text-[10px] text-muted">
                  {isPt ? `Teto 70%: ${formatNumber(SLM_CONSTANTS.daemonCeilingMTokens, lang, 1)}M` : `70% cap: ${formatNumber(SLM_CONSTANTS.daemonCeilingMTokens, lang, 1)}M`}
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
              return (
                <tr key={arch.architecture_id} className="border-b border-rule align-top last:border-0">
                  <th scope="row" className="py-3 pr-3 text-left font-semibold text-ink">
                    {arch.name}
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
                    {arch.vram_residency_status}
                  </td>
                  <td className="py-3 pr-3 text-xs leading-relaxed text-ink-soft">
                    {arch.owasp_lgpd_posture}
                  </td>
                  <td className="py-3 text-xs leading-relaxed text-ink-soft">
                    <div className="mb-1">
                      <VerdictBadge verdict={verdict} lang={lang} />
                    </div>
                    {arch.verdict_summary}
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
            {p09.scenarios.map((row) => (
              <tr key={row.scenario_id} className="border-b border-rule align-top last:border-0">
                <th scope="row" className="py-3 pr-3 text-left text-xs font-semibold leading-snug text-ink">
                  {row.title}
                </th>
                <td className="whitespace-nowrap py-3 pr-3">
                  <VerdictBadge verdict={normalizeVerdict(row.verdict)} lang={lang} />
                </td>
                <td className="py-3 pr-3 font-mono text-[11px] leading-relaxed text-ink-soft">
                  {row.target_stack}
                </td>
                <td className="py-3 pr-3 text-xs leading-relaxed text-ink-soft">
                  {row.recommended_alternative ?? '—'}
                </td>
                <td className="py-3 text-xs leading-relaxed text-ink-soft">{row.rationale}</td>
              </tr>
            ))}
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
