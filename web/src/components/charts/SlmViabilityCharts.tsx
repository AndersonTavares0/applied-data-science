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
  type P09Data,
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

interface ExtendedArchitecture extends P09Architecture {
  verdict?: DecisionVerdict
  compounded_reliability_best_ci95?: [number, number]
  compounded_reliability_unconstrained_ci95?: [number, number]
  compounded_reliability_json_object?: number
  compounded_reliability_json_object_ci95?: [number, number]
  compounded_reliability_json_tool_low?: number
  compounded_reliability_json_tool_high?: number
  step_reliability_best_ci95?: [number, number]
  step_reliability_best_n?: number
}

interface ExtendedScenario extends P09Scenario {
  gate_checks?: Record<string, boolean>
}

interface P09Extended {
  evidence_inventory?: {
    benchmarks?: { benchmark_id: string; evidence_status: string; sample_size: number }[]
  }
  reliability?: {
    benchmarks?: Record<string, Record<string, unknown>>
  }
  simulator_assumptions?: {
    cascade_local_share: number
    cascade_cloud_model: string
  }
  cascade_oracle_exploratory?: {
    host?: string
    status?: string
    n_per_dataset?: Record<string, number>
  }
  study?: { corrections_adr?: string }
}

const data = p09 as unknown as P09Data & P09Extended
const architectures = data.architectures as ExtendedArchitecture[]
const scenarios = data.scenarios as ExtendedScenario[]

const usd = (value: number, lang: Lang, digits = 2) =>
  `$${formatNumber(value, lang, digits)}`

const signedUsd = (value: number, lang: Lang, digits = 2) =>
  `${value > 0 ? '+' : value < 0 ? '-' : ''}$${formatNumber(Math.abs(value), lang, digits)}`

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
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold tracking-[0.02em] ${item.bgClass}`}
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

  const vramMin = Math.min(...p09.models.map((m) => m.vram_peak_mib))
  const vramMax = Math.max(...p09.models.map((m) => m.vram_peak_mib))
  const knee = p09.models.find((m) => m.model_id === p09.knee_model_id) ?? p09.models[0]
  const footnote =
    lang === 'en'
      ? `Bubble size reflects peak VRAM (${formatNumber(vramMin, lang, 0)}–${formatNumber(vramMax, lang, 0)} MiB; all ${p09.models.length} models fit within the ${formatNumber(p09.safe_ceiling_mib, lang, 0)} MiB safe ceiling). ${knee.name} is the knee model at ${formatNumber(knee.effective_pt_words_s, lang, 1)} PT-BR words/s and ${formatNumber(knee.composite_quality, lang, 3)} composite quality.`
      : `O tamanho da bolha reflete o pico de VRAM (${formatNumber(vramMin, lang, 0)}–${formatNumber(vramMax, lang, 0)} MiB; todos os ${p09.models.length} modelos cabem no teto seguro de ${formatNumber(p09.safe_ceiling_mib, lang, 0)} MiB). ${knee.name} é o ponto de joelho em ${formatNumber(knee.effective_pt_words_s, lang, 1)} palavras PT-BR/s e qualidade composta ${formatNumber(knee.composite_quality, lang, 3)}.`

  return (
    <ChartFrame copy={copy} sourceLabel={sourceLabel} footnote={footnote} markAsImage={false}>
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
      <div
        className="h-[320px] w-full"
        role="img"
        aria-label={copy.description}
      >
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
                    <p className="font-mono text-xs text-muted">{m.quantization}</p>
                    <div className="mt-1.5 space-y-0.5 font-mono text-xs tabular-nums">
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
                    </div>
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
      <details className="mt-3 text-xs text-ink-soft">
        <summary className="cursor-pointer font-semibold text-ink">
          {lang === 'en' ? 'Data table alternative' : 'Tabela alternativa de dados'}
        </summary>
        <div
          className="mt-2 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label={lang === 'en' ? 'Data table alternative' : 'Tabela alternativa de dados'}
        >
          <table className="w-full min-w-[36rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-rule">
                <th scope="col" className="py-1 pr-2">
                  {lang === 'en' ? 'Model' : 'Modelo'}
                </th>
                <th scope="col" className="py-1 pr-2">
                  {lang === 'en' ? 'PT-BR words/s' : 'Palavras PT-BR/s'}
                </th>
                <th scope="col" className="py-1 pr-2">
                  {lang === 'en' ? 'Quality' : 'Qualidade'}
                </th>
                <th scope="col" className="py-1 pr-2">
                  VRAM (MiB)
                </th>
                <th scope="col" className="py-1">
                  {lang === 'en' ? 'Pareto' : 'Pareto'}
                </th>
              </tr>
            </thead>
            <tbody>
              {p09.models.map((m) => (
                <tr key={m.model_id} className="border-b border-rule/60">
                  <th scope="row" className="py-1 pr-2 font-normal text-ink">
                    {m.name}
                  </th>
                  <td className="py-1 pr-2 font-mono tabular-nums">
                    {formatNumber(m.effective_pt_words_s, lang, 1)}
                  </td>
                  <td className="py-1 pr-2 font-mono tabular-nums">
                    {formatNumber(m.composite_quality, lang, 3)}
                  </td>
                  <td className="py-1 pr-2 font-mono tabular-nums">
                    {formatNumber(m.vram_peak_mib, lang, 1)}
                  </td>
                  <td className="py-1">
                    {m.is_pareto_optimal
                      ? lang === 'en'
                        ? 'Optimal'
                        : 'Ótimo'
                      : lang === 'en'
                        ? 'Dominated'
                        : 'Dominado'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </ChartFrame>
  )
}

/** Findings figure 1: TCO sensitivity curves with Monte Carlo P10–P90 band across 5–500M tokens/mo. */
export function TcoSensitivityChart({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  const isPt = lang === 'pt'
  type TcoCurveRow = (typeof p09.tco_curve)[number] & {
    edge_nodes?: number
    cascade_nodes?: number
    edge_utilization?: number
    cascade_2tier_0h_usd?: number
  }
  const curve = p09.tco_curve as TcoCurveRow[]
  const dataPoints = curve.map((row) => ({
    ...row,
    mcBase: row.local_mc_p10_usd,
    mcSpread: Math.max(0, row.local_mc_p90_usd - row.local_mc_p10_usd),
  }))
  const peakValue = Math.max(
    ...curve.flatMap((row) => [
      row.local_edge_4h_usd,
      row.local_edge_0h_usd,
      row.local_mc_p90_usd,
      row.gemini_flash_lite_usd,
      row.gpt_4o_mini_usd,
      row.gpt_54_mini_usd,
      row.cascade_2tier_4h_usd,
    ]),
  )
  const yMax = Math.max(100, Math.ceil(peakValue / 100) * 100)
  const yTicks = [0.5, 1, 3, 10, 30, 100, 300, 1000].filter((v) => v < yMax)
  yTicks.push(yMax)
  const lastPoint = curve[curve.length - 1]
  const basePoint = curve.find((r) => r.volume_m_tokens === 21.75) ?? curve[0]

  const footnote = isPt
    ? `Eixo Y em escala logarítmica ($0,50–$${formatNumber(yMax, lang, 0)}/mês) para que todas as curvas — incluindo GPT-5.4-mini (${usd(lastPoint.gpt_54_mini_usd, lang)} em ${formatNumber(lastPoint.volume_m_tokens, lang, 0)}M) e a faixa Monte Carlo P10–P90 (${usd(basePoint.local_mc_p10_usd, lang)}–${usd(basePoint.local_mc_p90_usd, lang)} no volume-base) — permaneçam visíveis sem corte. A linha vertical em ${formatNumber(SLM_CONSTANTS.daemonCeilingMTokens, lang, 1)}M marca a dobra para 2 nós. Claude Haiku 5.5 e a cascata em 2 níveis (4h) são exibidos.`
    : `Log Y-axis ($0.50–$${formatNumber(yMax, lang, 0)}/mo) so every curve — including GPT-5.4-mini (${usd(lastPoint.gpt_54_mini_usd, lang)} at ${formatNumber(lastPoint.volume_m_tokens, lang, 0)}M) and the Monte Carlo P10–P90 band (${usd(basePoint.local_mc_p10_usd, lang)}–${usd(basePoint.local_mc_p90_usd, lang)} at the base volume) — stays visible without clipping. The vertical line at ${formatNumber(SLM_CONSTANTS.daemonCeilingMTokens, lang, 1)}M marks the 2-node doubling. Claude Haiku 5.5 and the 2-tier cascade (4h) are shown explicitly.`

  const legend = [
    { key: 'mc', label: ui.slmMcBand, swatch: <span className="inline-block h-2.5 w-3 rounded-[2px] opacity-25" style={{ background: chartColors.brand }} aria-hidden="true" /> },
    { key: 'local4', label: ui.slmLocal4h, swatch: <span className="inline-block h-0.5 w-4" style={{ background: chartColors.ink }} aria-hidden="true" /> },
    { key: 'local0', label: ui.slmLocal0h, swatch: <span className="inline-block h-0.5 w-4 border-t-2 border-dashed" style={{ borderColor: chartColors.muted }} aria-hidden="true" /> },
    { key: 'cascade', label: isPt ? 'Cascata 2 níveis (4h)' : '2-Tier Cascade (4h)', swatch: <span className="inline-block h-0.5 w-4 border-t-2 border-dotted" style={{ borderColor: chartColors.nonDelivery }} aria-hidden="true" /> },
    { key: 'gemini', label: ui.slmGemini, swatch: <span className="inline-block h-0.5 w-4" style={{ background: chartColors.onTime }} aria-hidden="true" /> },
    { key: 'claude', label: 'Claude Haiku 5.5', swatch: <span className="inline-block h-0.5 w-4" style={{ background: chartColors.alt }} aria-hidden="true" /> },
    { key: 'gpt4o', label: ui.slmGpt4oMini, swatch: <span className="inline-block h-0.5 w-4" style={{ background: chartColors.accent }} aria-hidden="true" /> },
    { key: 'gpt54', label: ui.slmGpt54Mini, swatch: <span className="inline-block h-0.5 w-4 border-t-2 border-dashed" style={{ borderColor: chartColors.late }} aria-hidden="true" /> },
  ]

  return (
    <ChartFrame copy={copy} sourceLabel={sourceLabel} footnote={footnote} markAsImage={false}>
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-soft">
        {legend.map((item) => (
          <span key={item.key} className="inline-flex items-center gap-1.5">
            {item.swatch}
            {item.label}
          </span>
        ))}
      </div>
      <div className="h-[340px] w-full" role="img" aria-label={copy.description}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 340 }}>
          <ComposedChart data={dataPoints} margin={{ top: 22, right: 28, bottom: 26, left: 14 }}>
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
                v === 21.75 ? `${formatNumber(v, lang, 2)}M` : `${formatNumber(v, lang, 0)}M`
              }
              label={{
                value: ui.slmVolumeAxis,
                position: 'insideBottom',
                offset: -15,
                style: axisTickSmall,
              }}
            />
            <YAxis
              scale="log"
              domain={[0.5, yMax]}
              ticks={yTicks}
              allowDataOverflow
              tick={axisTickSmall}
              tickLine={false}
              axisLine={false}
              width={78}
              tickMargin={4}
              tickFormatter={(v: number) => (v < 1 ? `$${formatNumber(v, lang, 2)}` : `$${formatNumber(v, lang, 0)}`)}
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
                fontSize: 11,
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              }}
            />
            <ReferenceLine
              x={SLM_CONSTANTS.daemonCeilingMTokens}
              stroke={chartColors.accent}
              strokeDasharray="2 4"
              label={{
                value: isPt ? '2º nó' : '2nd node',
                position: 'insideTopLeft',
                fill: chartColors.accent,
                fontSize: 11,
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              }}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              itemStyle={tooltipItemStyle}
              labelStyle={tooltipLabelStyle}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null
                const row = payload[0].payload as (typeof dataPoints)[number]
                return (
                  <div style={tooltipStyle}>
                    <p className="font-mono text-xs font-semibold text-ink">
                      {formatNumber(row.volume_m_tokens, lang, row.volume_m_tokens % 1 === 0 ? 0 : 2)}M{' '}
                      {isPt ? 'tokens / mês' : 'tokens / mo'} · {row.edge_nodes ?? 1}{' '}
                      {(row.edge_nodes ?? 1) === 1 ? ui.slmNodesSingular : ui.slmNodesPlural}
                    </p>
                    <div className="mt-1.5 space-y-0.5 font-mono text-xs tabular-nums">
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
                        {isPt ? 'Cascata 2 níveis (4h)' : '2-Tier Cascade (4h)'}:{' '}
                        <strong>{usd(row.cascade_2tier_4h_usd, lang)}</strong>
                      </div>
                      <div>
                        {ui.slmGemini}: <strong>{usd(row.gemini_flash_lite_usd, lang)}</strong>
                      </div>
                      <div>
                        Claude Haiku 5.5: <strong>{usd(row.claude_haiku_55_usd, lang)}</strong>
                      </div>
                      <div>
                        {ui.slmGpt4oMini}: <strong>{usd(row.gpt_4o_mini_usd, lang)}</strong>
                      </div>
                      <div>
                        {ui.slmGpt54Mini}: <strong>{usd(row.gpt_54_mini_usd, lang)}</strong>
                      </div>
                    </div>
                  </div>
                )
              }}
            />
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
              dataKey="cascade_2tier_4h_usd"
              stroke={chartColors.nonDelivery}
              strokeWidth={1.75}
              strokeDasharray="2 3"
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
              dataKey="claude_haiku_55_usd"
              stroke={chartColors.alt}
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
      <details className="mt-3 text-xs text-ink-soft">
        <summary className="cursor-pointer font-semibold text-ink">
          {isPt ? 'Tabela alternativa de dados (TCO mensal em USD)' : 'Data table alternative (monthly TCO in USD)'}
        </summary>
        <div
          className="mt-2 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label={isPt ? 'Tabela alternativa de dados (TCO mensal em USD)' : 'Data table alternative (monthly TCO in USD)'}
        >
          <table className="w-full min-w-[56rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-rule">
                <th scope="col" className="py-1 pr-2">M tok</th>
                <th scope="col" className="py-1 pr-2">{ui.slmNodesPlural}</th>
                <th scope="col" className="py-1 pr-2">{ui.slmLocal4h}</th>
                <th scope="col" className="py-1 pr-2">MC P10–P90</th>
                <th scope="col" className="py-1 pr-2">{isPt ? 'Cascata 4h' : 'Cascade 4h'}</th>
                <th scope="col" className="py-1 pr-2">Gemini</th>
                <th scope="col" className="py-1 pr-2">Claude Haiku</th>
                <th scope="col" className="py-1 pr-2">GPT-4o-mini</th>
                <th scope="col" className="py-1">GPT-5.4-mini</th>
              </tr>
            </thead>
            <tbody>
              {curve.map((row) => (
                <tr key={row.volume_m_tokens} className="border-b border-rule/60 font-mono tabular-nums">
                  <th scope="row" className="py-1 pr-2 font-normal text-ink">
                    {formatNumber(row.volume_m_tokens, lang, row.volume_m_tokens % 1 === 0 ? 0 : 2)}
                  </th>
                  <td className="py-1 pr-2">{row.edge_nodes ?? 1}</td>
                  <td className="py-1 pr-2">{usd(row.local_edge_4h_usd, lang)}</td>
                  <td className="py-1 pr-2">
                    {usd(row.local_mc_p10_usd, lang, 0)}–{usd(row.local_mc_p90_usd, lang, 0)}
                  </td>
                  <td className="py-1 pr-2">{usd(row.cascade_2tier_4h_usd, lang)}</td>
                  <td className="py-1 pr-2">{usd(row.gemini_flash_lite_usd, lang)}</td>
                  <td className="py-1 pr-2">{usd(row.claude_haiku_55_usd, lang)}</td>
                  <td className="py-1 pr-2">{usd(row.gpt_4o_mini_usd, lang)}</td>
                  <td className="py-1">{usd(row.gpt_54_mini_usd, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </ChartFrame>
  )
}

function constraintText(key: BindingConstraintKey, lang: Lang, result: ReturnType<typeof evaluateSlmDecision>): string {
  const isPt = lang === 'pt'
  const ceiling = formatNumber(p09.safe_ceiling_mib, lang, 0)
  const daemonCap = formatNumber(SLM_CONSTANTS.daemonCeilingMTokens, lang, 1)
  const perNodeOps = usd(SLM_CONSTANTS.opsRateUsdPerHr, lang)
  switch (key) {
    case 'concurrency':
      return isPt
        ? `Abismo de concorrência e segurança: com múltiplos usuários simultâneos, a aproximação determinística de latência chega a ${formatNumber(result.interactiveLatencyS, lang, 1)} s vs SLA de ${formatNumber(result.interactiveSlaS, lang, 0)} s, e as trilhas defensivas de chatbot seguem não medidas.`
        : `Concurrency & security cliff: the deterministic latency approximation reaches ${formatNumber(result.interactiveLatencyS, lang, 1)} s vs the ${formatNumber(result.interactiveSlaS, lang, 0)} s SLA, and defensive chatbot safety tracks remain unmeasured.`
    case 'airgap':
      return isPt
        ? `Restrição de air-gap / LGPD sem saída de dados: APIs em nuvem são proibidas. Gemma-4:E2B, com a margem OOM conservadora do p09, cabe no teto seguro de ${ceiling} MiB com JSON Schema estrito e teto de conclusão adequado.`
        : `Air-gap / LGPD zero-egress ban: cloud APIs are disallowed. Gemma-4:E2B, with the p09 conservative OOM margin, fits inside the ${ceiling} MiB safe ceiling with strict JSON Schema and the tested completion cap.`
    case 'capacity_airgap':
      return isPt
        ? `Teto de capacidade de GPU única em air-gap: o volume ultrapassa o teto de ${daemonCap}M tok/mês (70% daemon) de uma GTX 1050 Ti — exige escalonamento horizontal multi-nó na borda.`
        : `Single-GPU capacity ceiling under air-gap: volume exceeds the ${daemonCap}M tok/mo 70% daemon ceiling of one GTX 1050 Ti — requires horizontal multi-node edge scaling.`
    case 'capacity_cloud':
      return isPt
        ? `Acima do teto de GPU única (${daemonCap}M tok/mês): nesta simulação o multi-nó/cascata é comparado com a nuvem e só vence economicamente quando fica abaixo do custo da API mais barata; o multi-nó é uma extrapolação de cenário não benchmarkada.`
        : `Above the single-GPU ceiling (${daemonCap}M tok/mo): this simulation compares multi-node/cascade with cloud and selects it only when it is cheaper than the cheapest API; multi-node is an unbenchmarked scenario extrapolation.`
    case 'economics_local':
      return isPt
        ? `Ponto de equilíbrio econômico cruzado: neste volume e orçamento de operação, a borda local custa menos por mês do que a API de nuvem mais barata.`
        : `Economic break-even crossed: at this volume and ops budget, local edge costs less per month than the cheapest cloud API.`
    case 'economics_mid':
      return isPt
        ? `Regime misto: a cascata em 2 níveis fica abaixo da API de nuvem mais barata e é recomendada; a borda local isolada não é a opção mais barata.`
        : `Mixed regime: the 2-tier cascade is below the cheapest cloud API and is recommended; standalone local edge is not the cheapest option.`
    case 'economics_cloud':
      return isPt
        ? `A economia da nuvem domina: somando CapEx por nó (${usd(SLM_CONSTANTS.capexMonthlyUsd, lang)}/mês), energia ociosa e operação (${perNodeOps}/h, amortização de ${formatNumber(SLM_CONSTANTS.multiNodeOpsAmortization, lang, 1)}× por nó extra), a API econômica via n8n é mais barata e sem manutenção de GPU.`
        : `Cloud economics dominate: once per-node CapEx (${usd(SLM_CONSTANTS.capexMonthlyUsd, lang)}/mo), idle power and ops labor (${perNodeOps}/h, ${formatNumber(SLM_CONSTANTS.multiNodeOpsAmortization, lang, 1)}× amortization per extra node) are priced, the budget ZDR API via n8n is cheaper with zero GPU ops.`
  }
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
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
          {isPt ? 'Simulador interativo · Modelo de decisão ADR 0017/0018' : 'Interactive simulator · ADR 0017/0018 decision model'}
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
        <span className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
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
              aria-valuetext={`${formatVolume(input.volumeMTokens, lang)}M ${isPt ? 'tokens por mês' : 'tokens per month'}`}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, volumeMTokens: Number(e.target.value) }))
              }
              className="mt-1.5 w-full accent-[var(--brand)]"
            />
            <div className="flex justify-between font-mono text-xs text-muted">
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
              aria-valuetext={`${input.concurrentUsers} ${isPt ? 'usuários simultâneos' : 'concurrent users'} (${input.concurrentUsers === 1 ? (isPt ? 'lote' : 'batch') : input.concurrentUsers >= 5 ? (isPt ? 'chatbot interativo' : 'interactive chatbot') : (isPt ? 'slots concorrentes' : 'concurrent slots')})`}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, concurrentUsers: Number(e.target.value) }))
              }
              className="mt-1.5 w-full accent-[var(--brand)]"
            />
            <div className="flex justify-between font-mono text-xs text-muted">
              <span>1 ({isPt ? 'lote' : 'batch'})</span>
              <span>5 ({isPt ? 'limiar SLA' : 'SLA cliff'})</span>
              <span>50</span>
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="slm-ops" className="text-xs font-semibold text-ink">
                {isPt
                  ? `Horas de operação/mês (${usd(SLM_CONSTANTS.opsRateUsdPerHr, lang)}/h)`
                  : `Engineering ops hours/mo (${usd(SLM_CONSTANTS.opsRateUsdPerHr, lang)}/h)`}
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
              aria-valuetext={`${input.opsHoursPerMonth} ${isPt ? 'horas de operação por mês' : 'engineering ops hours per month'}`}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, opsHoursPerMonth: Number(e.target.value) }))
              }
              className="mt-1.5 w-full accent-[var(--brand)]"
            />
            <div className="flex justify-between font-mono text-xs text-muted">
              <span>0 h (hobby)</span>
              <span>{formatNumber(SLM_CONSTANTS.opsHoursPerMonthBase, lang, 0)} h ({isPt ? 'base' : 'base'})</span>
              <span>20 h</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-rule pt-3">
            <div>
              <span id="slm-airgap-label" className="block text-xs font-semibold text-ink">
                {isPt ? 'Air-gap / LGPD sem saída de dados' : 'Air-Gap / LGPD zero-egress'}
              </span>
              <span className="block text-xs text-muted">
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
        <div className="flex flex-col justify-between rounded-lg border border-rule bg-paper p-4 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs uppercase tracking-[0.1em] text-muted">
                {isPt ? 'Veredito para Borda 4 GB' : '4 GB Edge Verdict'}
              </span>
              <div aria-live="polite" aria-atomic="true">
                <VerdictBadge verdict={result.verdict} lang={lang} />
              </div>
            </div>

            <div aria-live="polite" aria-atomic="true">
              <p className="mt-2 font-display text-xl font-semibold text-ink">
                {archLabel[result.recommendedArchitecture][lang]}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
                {constraintText(result.bindingConstraint, lang, result)}
              </p>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-2.5 border-t border-rule pt-3 text-xs tabular-nums">
              <div className="rounded-md border border-rule bg-surface p-2.5">
                <dt className="font-mono text-xs uppercase text-muted">
                  {isPt ? 'Borda Local' : 'Local Edge'}
                  {result.edgeNodes > 1 ? ` (${result.edgeNodes} ${ui.slmNodesPlural})` : ''}
                </dt>
                <dd className="mt-0.5 font-mono text-base font-semibold text-ink">
                  {usd(result.localMonthlyUsd, lang)}/m
                </dd>
                <dd className="text-xs text-muted">
                  {result.edgeNodes} {result.edgeNodes === 1 ? ui.slmNodesSingular : ui.slmNodesPlural} · 0h ops:{' '}
                  {usd(result.localZeroOpsUsd, lang)}
                </dd>
                <dd className="text-xs text-muted">
                  vs Gemini: {signedUsd(result.deltaVsGeminiUsd, lang)}
                </dd>
              </div>
              <div className="rounded-md border border-rule bg-surface p-2.5">
                <dt className="font-mono text-xs uppercase text-muted">
                  {isPt ? 'Cascata 2 níveis' : '2-Tier Cascade'} ({result.cascadeNodes}{' '}
                  {result.cascadeNodes === 1 ? ui.slmNodesSingular : ui.slmNodesPlural})
                </dt>
                <dd className="mt-0.5 font-mono text-base font-semibold text-ink">
                  {usd(result.cascadeMonthlyUsd, lang)}/m
                </dd>
                <dd className="text-xs text-muted">
                  {isPt ? 'escalonamento nuvem' : 'cloud escalation'}: {usd(result.cascadeEscalationUsd, lang)}
                </dd>
                <dd className="text-xs text-muted">
                  vs Gemini: {signedUsd(result.cascadeDeltaVsGeminiUsd, lang)}
                </dd>
              </div>
              <div className="rounded-md border border-rule bg-surface p-2.5">
                <dt className="font-mono text-xs uppercase text-muted">Gemini 2.5 Flash-Lite</dt>
                <dd className="mt-0.5 font-mono text-base font-semibold text-ink">
                  {usd(result.geminiMonthlyUsd, lang)}/m
                </dd>
                <dd className="text-xs text-muted">
                  Claude Haiku: {usd(result.claudeHaikuMonthlyUsd, lang)}
                </dd>
                <dd className="text-xs text-muted">
                  GPT-4o-mini: {usd(result.gpt4oMiniMonthlyUsd, lang)} · GPT-5.4-mini:{' '}
                  {usd(result.gpt54MiniMonthlyUsd, lang, 0)}
                </dd>
                <dd className="text-xs text-muted">
                  {isPt ? 'Mais barata' : 'Cheapest'}: {result.cheapestCloudName} ({usd(result.cheapestCloudMonthlyUsd, lang)})
                </dd>
              </div>
              <div className="rounded-md border border-rule bg-surface p-2.5">
                <dt className="font-mono text-xs uppercase text-muted">
                  {result.edgeNodes > 1
                    ? ui.slmUtilMultiGpu.replace('{n}', String(result.edgeNodes))
                    : ui.slmUtilSingleGpu}
                </dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold text-ink">
                  {formatPct(result.daemonUtilizationPct, lang, 1)}
                </dd>
                <dd className="text-xs text-muted">
                  {ui.slmCapPerGpu
                    .replace('{cap}', formatNumber(SLM_CONSTANTS.daemonCeilingMTokens, lang, 1))
                    .replace('{phys}', formatNumber(SLM_CONSTANTS.physicalCapacityMTokens, lang, 1))}
                </dd>
              </div>
              <div className="rounded-md border border-rule bg-surface p-2.5">
                <dt className="font-mono text-xs uppercase text-muted">
                  {isPt ? 'Lote (1 slot)' : 'Batch (1 slot)'}
                </dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold text-ink">
                  {formatNumber(result.batchServiceTimeS, lang, 2)} s
                </dd>
                <dd className="text-xs text-muted">
                  {isPt ? 'tempo de serviço determinístico' : 'deterministic service time'}
                </dd>
              </div>
              <div className="rounded-md border border-rule bg-surface p-2.5">
                <dt className="font-mono text-xs uppercase text-muted">
                  {isPt
                    ? `Interativo (${input.concurrentUsers} usuários)`
                    : `Interactive (${input.concurrentUsers} users)`}
                </dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold text-ink">
                  {formatNumber(result.interactiveLatencyS, lang, 1)} s
                </dd>
                <dd className="text-xs text-muted">
                  {isPt ? 'SLA' : 'SLA'} {formatNumber(result.interactiveSlaS, lang, 0)} s:{' '}
                  {result.meetsInteractiveSla ? (isPt ? 'dentro' : 'met') : isPt ? 'acima' : 'above'} ·{' '}
                  {isPt ? 'sem p95' : 'no p95'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <p className="mt-4 flex flex-wrap items-baseline gap-x-2 border-t border-rule pt-3 text-xs leading-relaxed text-muted">
        <span className="rounded border border-rule px-1.5 py-0.5 font-mono text-xs uppercase tracking-[0.08em]">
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

const modelVram = (modelId: string): number => {
  const model = p09.models.find((m) => m.model_id === modelId)
  if (!model) throw new Error(`missing model ${modelId}`)
  return model.vram_peak_mib
}

const metricNumber = (row: P09Scenario, key: string): number => {
  const value = row.key_metrics[key]
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return 0
}

const metricString = (row: P09Scenario, key: string): string => {
  const value = row.key_metrics[key]
  return typeof value === 'string' ? value : ''
}

const metricNumberArray = (row: P09Scenario, key: string): number[] => {
  const value: unknown = row.key_metrics[key]
  if (!Array.isArray(value)) return []
  return value.map((item) => Number(item) || 0)
}

const defensiveMeasuredText = (): string => {
  const suites = (data.evidence_inventory?.benchmarks ?? []).filter((b) =>
    b.benchmark_id.startsWith('bm-defensive-'),
  )
  const measured = suites.length > 0 && suites.every((b) => b.evidence_status === 'measured')
  return measured ? 'True' : 'False'
}

const architecturePt: Record<string, (arch: ExtendedArchitecture) => PtArchitectureText> = {
  single_pass_structured: (arch) => ({
    name: 'Single-Pass Estruturado',
    vram_residency_status: `CABE (${ptNumber(arch.vram_required_mib, 1)} MiB <= ${ptNumber(p09.safe_ceiling_mib)} MiB de teto seguro)`,
    owasp_lgpd_posture:
      'Capaz de zero-egress LGPD; gramática JSON Schema estrita elimina desvio de sintaxe ' +
      `(${arch.step_reliability_best_n ?? 0} itens medidos; IC 95% de Wilson ` +
      `${ptNumber((arch.step_reliability_best_ci95?.[0] ?? 0) * 100, 1)}%–` +
      `${ptNumber((arch.step_reliability_best_ci95?.[1] ?? 0) * 100, 1)}%) e limita a superfície de prompt injection.`,
    verdict_summary: 'Melhor padrão local quando air-gap ou lote de alto volume se aplicam.',
  }),
  multi_agent_3_step: (arch) => ({
    name: 'Multi-Agente em 3 Etapas',
    vram_residency_status: `OOM se co-residente (${arch.steps} x ${ptNumber(arch.vram_required_mib / arch.steps, 1)} = ${ptNumber(arch.vram_required_mib, 1)} MiB > ${ptNumber(p09.safe_ceiling_mib)} MiB de teto seguro); força thrashing por troca a frio ou serialização em modelo único.`,
    owasp_lgpd_posture: `Alto raio de impacto: 3 etapas encadeadas compõem falha JSON irrestrita (p³ = ${ptNumber(arch.compounded_reliability_json_object ?? 0, 3)}, IC 95% ${ptNumber((arch.compounded_reliability_json_object_ci95?.[0] ?? 0) * 100, 1)}%–${ptNumber((arch.compounded_reliability_json_object_ci95?.[1] ?? 0) * 100, 1)}%) e colapso de ferramentas JSON (p³ = ${ptNumber(arch.compounded_reliability_json_tool_low ?? 0, 4)}–${ptNumber(arch.compounded_reliability_json_tool_high ?? 0, 3)}); risco de agência excessiva OWASP LLM06.`,
    verdict_summary:
      'NO-GO em borda de 4 GB para triagem simples; perde para 1 chamada estruturada.',
  }),
  two_tier_cascade: (arch) => {
    const qwen = modelVram('qwen25-05b')
    const gemma = modelVram('gemma4-e2b')
    const localShare = Math.round((data.simulator_assumptions?.cascade_local_share ?? 0) * 100)
    const cloudShare = 100 - localShare
    return {
      name: 'Cascata em 2 Níveis',
      vram_residency_status: `CABE (0,5B ${ptNumber(qwen, 1)} + 2B ${ptNumber(gemma, 1)} = ${ptNumber(arch.vram_required_mib, 1)} MiB <= ${ptNumber(p09.safe_ceiling_mib)} MiB de teto seguro) ou ${localShare}% local + ${cloudShare}% nuvem.`,
      owasp_lgpd_posture: `Roteador determinístico/minúsculo mantém ${localShare}% do tráfego local; escalonamento para nuvem exige ZDR/DPA para dados pessoais LGPD. O replay de roteamento entre modelos (RQ-B3) segue não medido, então o recall do roteador deve ser auditado antes da produção.`,
      verdict_summary: `CONDICIONAL / GO quando o escalonamento fica <= ${cloudShare}% e o roteador é auditado.`,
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
      'FALHA DE SLA: usuários simultâneos em contexto >= 4K esgotam o barramento de 112 GB/s e acionam o abismo de OOM de KV em f16.',
    owasp_lgpd_posture: `FRONTEIRA DE SEGURANÇA NÃO VERIFICADA: benchmarks defensivos (bm-defensive-cwe/cve/chatbot) medidos=${defensiveMeasuredText()} (status='ready'). Sondas históricas mostraram susceptibilidade a prompt injection (OWASP LLM01).`,
    verdict_summary:
      'NO-GO em borda de 4 GB; use um roteador determinístico de máquina de estados em vez disso.',
  }),
}

const scenarioPt: Record<string, (row: P09Scenario) => PtScenarioText> = {
  varejosul_standard_saas: (row) => {
    const tokens = metricNumber(row, 'monthly_tokens_m')
    const gemini = metricNumber(row, 'gemini_flash_lite_usd_mo')
    const edge4h = metricNumber(row, 'local_edge_4h_usd_mo')
    const edge0h = metricNumber(row, 'local_edge_0h_usd_mo')
    const pWin = metricNumber(row, 'p_edge_wins_mc_gemini')
    const cheapest = metricString(row, 'cheapest_cloud_api')
    return {
      title: `1. VarejoSul Ops — Triagem SaaS Padrão (${ptNumber(metricNumber(row, 'tickets_per_month') || p09.varejosul_ops.tickets_per_month)} chamados/mês, ${ptNumber(tokens, 2)}M tok/mês)`,
      target_stack: 'SLM Local na Borda de 4 GB',
      recommended_alternative: row.recommended_alternative ?? `n8n + ${cheapest} (ZDR)`,
      rationale: `Em ${ptNumber(tokens, 2)}M tok/mês, ${cheapest} custa ${ptUsd(metricNumber(row, 'cheapest_cloud_usd_mo'))}/mês (Gemini 2.5 Flash-Lite ${ptUsd(gemini)}/mês) contra ${ptUsd(edge4h)}/mês da borda local com operação precificada (e ${ptUsd(edge0h)}/mês mesmo com 0 h/mês). Monte Carlo P(Borda vence) = ${formatPct(pWin * 100, 'pt', 1)}. A nuvem vence de forma decisiva sem restrição de air-gap.`,
    }
  },
  air_gapped_lgpd_json: (row) => {
    const peak = metricNumber(row, 'vram_peak_mib')
    const delta = metricNumber(row, 'delta_oom_mib')
    const margin = metricNumber(row, 'vram_with_margin_mib')
    const ceiling = metricNumber(row, 'safe_ceiling_mib')
    const schemaN = metricNumber(row, 'schema_n')
    const schemaHits = metricNumber(row, 'schema_successes')
    const schemaLow = metricNumber(row, 'schema_pass_ci95_low')
    const schemaHigh = metricNumber(row, 'schema_pass_ci95_high')
    const cap = metricNumber(row, 'completion_cap_tokens')
    return {
      title: '2. Extração JSON Estrita em Air-Gap / LGPD (lote single-slot)',
      target_stack: `Gemma-4:E2B (IQ4_XS + MTP) + JSON Schema estrito + teto >= ${ptNumber(cap)}`,
      recommended_alternative: null,
      rationale: `O Gemma-4:E2B atinge pico de ${ptNumber(peak, 1)} MiB (+${ptNumber(delta, 1)} MiB de margem OOM conservadora = ${ptNumber(margin, 1)} MiB <= ${ptNumber(ceiling)} MiB). A gramática JSON Schema estrita atingiu ${ptNumber(schemaHits)}/${ptNumber(schemaN)} (IC 95% de Wilson ${ptNumber(schemaLow * 100, 1)}%–${ptNumber(schemaHigh * 100, 1)}%) e o teto de conclusão >= ${ptNumber(cap)} curou os truncamentos de comprimento.`,
    }
  },
  high_volume_batch_triage: (row) => {
    const ceiling = metricNumber(row, 'gemma_daemon_70pct_ceiling_m')
    const beGemini = metricNumber(row, 'breakeven_m_vs_gemini_4h')
    const beGpt4o = metricNumber(row, 'breakeven_m_vs_gpt4o_4h')
    const beGpt54 = metricNumber(row, 'breakeven_m_vs_gpt54_4h')
    const nodes500 = metricNumber(row, 'edge_nodes_at_500m')
    const edge500 = metricNumber(row, 'local_edge_4h_at_500m_usd')
    const gemini500 = metricNumber(row, 'cloud_gemini_at_500m_usd')
    const gpt4o500 = metricNumber(row, 'cloud_gpt4o_at_500m_usd')
    const rawExceeds: unknown = row.key_metrics.breakeven_gpt4o_exceeds_single_node
    const gpt4oExceeds = rawExceeds === true || rawExceeds === 'true'
    return {
      title: '3. Triagem Interna em Lote de Alto Volume (100M–500M tok/mês)',
      target_stack: `Daemon(s) Gemma-4:E2B (720 h/mês; 1 nó <= ${ptNumber(ceiling, 1)}M, ${ptNumber(nodes500)} nós em 500M)`,
      recommended_alternative: row.recommended_alternative ?? 'Borda multi-nó ou Cascata em 2 Níveis acima do teto de capacidade',
      rationale: `O equilíbrio com 4 h/mês de operação é ${ptNumber(beGpt54, 2)}M tok/mês contra gpt-5.4-mini, ${ptNumber(beGpt4o, 2)}M contra gpt-4o-mini e ${ptNumber(beGemini, 2)}M contra gemini-2.5-flash-lite. Uma única GTX 1050 Ti rodando Gemma-4:E2B atinge o teto em ${ptNumber(ceiling, 1)}M tok/mês (70% de utilização do daemon); ${gpt4oExceeds ? 'o equilíbrio contra gpt-4o-mini excede esse teto' : 'o equilíbrio contra gpt-4o-mini fica dentro desse teto'}. Em 500M tok/mês o modelo exige ${ptNumber(nodes500)} ${nodes500 === 1 ? 'nó' : 'nós'} (${ptUsd(edge500)}/mês com 4 h/mês de operação vs ${ptUsd(gemini500)}/mês no Gemini e ${ptUsd(gpt4o500)}/mês no gpt-4o-mini); a faixa cruza o teto de nó único e só vence a referência intermediária.`,
    }
  },
  multi_agent_3_step: (row) => {
    const multiplier = metricNumber(row, 'token_multiplier')
    const obj = metricNumber(row, 'compounded_json_object_p3')
    const objCi = metricNumberArray(row, 'compounded_json_object_p3_ci95')
    const objLow = (objCi[0] ?? 0) * 100
    const objHigh = (objCi[1] ?? 0) * 100
    const low = metricNumber(row, 'compounded_json_tool_p3_low')
    const high = metricNumber(row, 'compounded_json_tool_p3_high')
    return {
      title: '4. Orquestração Multi-Agente em 3 Etapas na Borda de 4 GB',
      target_stack: '3 agentes SLM encadeados em 4.096 MiB de VRAM',
      recommended_alternative: row.recommended_alternative ?? 'Chamada Única Single-Pass com JSON Schema',
      rationale: `Encadear 3 etapas multiplica tokens em ~${ptNumber(multiplier, 1)}× e latência em >= 3×. Sem aplicação estrita de ferramenta nativa + schema, a confiabilidade cai para ${formatPct(obj * 100, 'pt', 1)} (json_object; IC 95% ${ptNumber(objLow, 1)}%–${ptNumber(objHigh, 1)}%) ou ${formatPct(low * 100, 'pt', 2)}–${formatPct(high * 100, 'pt', 1)} (ferramentas mediadas por JSON), e 3 modelos 2B co-residentes geram OOM (> ${ptNumber(p09.safe_ceiling_mib)} MiB de teto seguro).`,
    }
  },
  interactive_chatbot: (row) => {
    const latency = metricNumber(row, 'gemma_5u_est_latency_s')
    return {
      title: '5. Chatbot Interativo Multiusuário (C >= 5, contexto 4K+, SLA <= 4 s)',
      target_stack: 'Chatbot aberto multiusuário em Borda de 4 GB',
      recommended_alternative: row.recommended_alternative ?? 'Roteador determinístico de intenção + fallback em nuvem protegido',
      rationale: `Com 5 usuários simultâneos, a aproximação determinística service_time × 5 (sem p95) coloca o Gemma-4:E2B em ~${ptNumber(latency, 2)} s (SLA de 4 s). Os slots de KV são cenário transferido de um único modelo, e todos os 3 benchmarks defensivos seguem não medidos ('ready'), deixando o risco de prompt injection OWASP LLM01 sem limite.`,
    }
  },
  multi_specialist_vs_cascade: (row) => {
    const three = metricNumber(row, 'three_2b_vram_mib')
    const cascade = metricNumber(row, 'cascade_05b_plus_2b_vram_mib')
    const gemma = modelVram('gemma4-e2b')
    const qwen = modelVram('qwen25-05b')
    const escalation = metricNumber(row, 'cascade_escalation_share_pct')
    return {
      title: '6. Orquestrador Multi-Especialista vs. Cascata em 2 Níveis',
      target_stack: `Cascata em 2 Níveis (0,5B/regras local + 1 especialista 2B residente ou ${ptNumber(escalation)}% nuvem)`,
      recommended_alternative: row.recommended_alternative ?? 'Rejeitar 3× especialistas 2B co-residentes (NO-GO OOM)',
      rationale: `Co-residir 3 × especialistas 2B exige ~${ptNumber(three, 1)} MiB (> ${ptNumber(p09.safe_ceiling_mib)} MiB de teto seguro -> NO-GO). Uma cascata em 2 níveis (roteador 0,5B ${ptNumber(qwen, 1)} MiB + especialista 2B ${ptNumber(gemma, 1)} MiB = ${ptNumber(cascade, 1)} MiB) cabe com segurança, mas permanece CONDICIONAL até que o recall de roteamento entre modelos (RQ-B3) seja auditado empiricamente nos chamados-alvo.`,
    }
  },
  custom_ml_vs_n8n: (row) => {
    const be = metricNumber(row, 'cheapest_cloud_breakeven_4h_m')
    const cheapest = metricString(row, 'cheapest_cloud_api')
    const volume = metricNumber(row, 'volume_m_tokens')
    return {
      title:
        '7. Modelo de Decisão Customizado / SLM vs. n8n + API em Nuvem (Construir vs. Orquestrar)',
      target_stack:
        'n8n + regras determinísticas + API em nuvem ZDR (GO padrão) vs SLM local customizado (GO condicional)',
      recommended_alternative: row.recommended_alternative ?? 'n8n + regras determinísticas + API em nuvem ZDR',
      rationale: `Em ${ptNumber(volume, 2)}M tok/mês, abaixo do equilíbrio de ${ptNumber(be, 1)}M contra ${cheapest} e sem proibição de air-gap, n8n + regras determinísticas + API em nuvem ZDR é GO (zero operação de GPU, maior velocidade de entrega). Código customizado + SLM local só se justifica com air-gap/LGPD, roteamento auditado em CI ou volume acima do equilíbrio.`,
    }
  },
}

const localizeArchitecture = (arch: ExtendedArchitecture, lang: Lang): PtArchitectureText =>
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
    'py-2 pr-3 text-left font-mono text-xs font-normal uppercase tracking-[0.08em] text-muted'

  return (
    <figure className="plate my-8 rounded-xl border border-rule bg-surface p-5 sm:p-6">
      <figcaption>
        <h3 className="font-sans text-lg font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-xl">
          {copy.title}
        </h3>
        <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted">{copy.subtitle}</p>
      </figcaption>
      <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label={copy.title}>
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
            {architectures.map((arch) => {
              const verdict: DecisionVerdict =
                arch.verdict ?? normalizeVerdict(arch.verdict_summary)
              const text = localizeArchitecture(arch, lang)
              return (
                <tr key={arch.architecture_id} className="border-b border-rule align-top last:border-0">
                  <th scope="row" className="py-3 pr-3 text-left font-semibold text-ink">
                    {text.name}
                    <span className="mt-0.5 block font-mono text-xs font-normal text-muted">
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
        <span className="rounded border border-rule px-1.5 py-0.5 font-mono text-xs uppercase tracking-[0.08em]">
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
    'py-2 pr-3 text-left font-mono text-xs font-normal uppercase tracking-[0.08em] text-muted'

  return (
    <figure className="plate my-8 rounded-xl border border-rule bg-surface p-5 sm:p-6">
      <figcaption>
        <h3 className="font-sans text-lg font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-xl">
          {copy.title}
        </h3>
        <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted">{copy.subtitle}</p>
      </figcaption>
      <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label={copy.title}>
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
            {scenarios.map((row) => {
              const text = localizeScenario(row, lang)
              return (
                <tr key={row.scenario_id} className="border-b border-rule align-top last:border-0">
                  <th scope="row" className="py-3 pr-3 text-left text-xs font-semibold leading-snug text-ink">
                    {text.title}
                  </th>
                  <td className="whitespace-nowrap py-3 pr-3">
                    <VerdictBadge verdict={row.verdict} lang={lang} />
                  </td>
                  <td className="py-3 pr-3 font-mono text-xs leading-relaxed text-ink-soft">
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
        <span className="rounded border border-rule px-1.5 py-0.5 font-mono text-xs uppercase tracking-[0.08em]">
          {sourceLabel}
        </span>
        {copy.note}
      </p>
    </figure>
  )
}
