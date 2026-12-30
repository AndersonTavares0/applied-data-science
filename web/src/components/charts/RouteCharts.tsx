import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { chartText } from '../../content/chartText'
import type { ChartCopy, Lang } from '../../content/types'
import { formatNumber, formatPct, formatPp, pctOf } from '../../data/format'
import { p04 } from '../../data/p04'
import { ChartDataTable, ChartFrame } from './ChartFrame'
import { axisTickSmall, chartColors, laneColors, tooltipItemStyle, tooltipLabelStyle, tooltipStyle } from './chartTheme'

interface Props {
  lang: Lang
  copy: ChartCopy
  sourceLabel: string
}

// Recharts paints legend text in the series colour; text wears the text token.
const legendInk = (value: string) => <span style={{ color: 'var(--ink-soft)' }}>{value}</span>

/** "2017-10-01" -> "2017 Q4"; the mart's quarter starts are always the 1st of Jan/Apr/Jul/Oct. */
const quarterLabel = (iso: string) => `${iso.slice(0, 4)} Q${Math.floor((Number(iso.slice(5, 7)) - 1) / 3) + 1}`

export function QuarterlyLanePlate({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  // 2016 has a handful of orders per quarter; a rate on 18 orders is not a rate.
  const quarters = [...new Set(p04.quarterly.map((row) => row.purchase_quarter))]
    .filter((q) => q >= p04.reference_start)
    .sort()
  const data = quarters.map((q) => {
    const latePct = (state: string) => {
      const row = p04.quarterly.find((r) => r.purchase_quarter === q && r.customer_state === state)
      return row && pctOf(row.late_orders, row.delivered_orders)
    }
    return {
      quarter: quarterLabel(q),
      sp: latePct('SP'),
      rj: latePct('RJ'),
    }
  })
  const [from, to] = p04.episode.map(quarterLabel)

  return (
    <ChartFrame
      copy={copy}
      sourceLabel={sourceLabel}
      fallbackLabel={lang === 'pt' ? 'Ver dados em tabela' : 'View data table'}
      fallback={
        <ChartDataTable
          caption={copy.title}
          columns={[ui.quarterAxis, 'SP → SP', 'SP → RJ']}
          rows={data.map((row) => [
            row.quarter,
            row.sp === undefined ? '—' : formatPct(row.sp, lang, 2),
            row.rj === undefined ? '—' : formatPct(row.rj, lang, 2),
          ])}
        />
      }
    >
      <div className="h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 760, height: 300 }}>
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 4, left: 0 }}>
            <CartesianGrid stroke={chartColors.grid} vertical={false} />
            <ReferenceArea x1={from} x2={to} fill="var(--late)" fillOpacity={0.1} />
            <XAxis dataKey="quarter" tick={axisTickSmall} tickLine={false} axisLine={false} />
            <YAxis
              tick={axisTickSmall}
              tickLine={false}
              axisLine={false}
              width={40}
              tickFormatter={(value: number) => `${formatNumber(value, lang, 0)}%`}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              itemStyle={tooltipItemStyle}
              labelStyle={tooltipLabelStyle}
              formatter={(value) => formatPct(Number(value), lang, 1)}
            />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} formatter={legendInk} />
            <Line
              isAnimationActive={false}
              dataKey="sp"
              name="SP → SP"
              stroke={laneColors.spSp}
              strokeWidth={2}
              dot={{ r: 3 }}
            />
            <Line
              isAnimationActive={false}
              dataKey="rj"
              name="SP → RJ"
              stroke={laneColors.spRj}
              strokeWidth={2.5}
              dot={{ r: 3.5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  )
}

export function DestinationEpisodePlate({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  const data = p04.destinations.map((row) => ({
    name: `SP → ${row.customer_state}`,
    reference: row.reference_late_pct,
    episode: row.episode_late_pct,
  }))

  return (
    <ChartFrame
      copy={copy}
      sourceLabel={sourceLabel}
      fallbackLabel={lang === 'pt' ? 'Ver dados em tabela' : 'View data table'}
      fallback={
        <ChartDataTable
          caption={copy.title}
          columns={[lang === 'pt' ? 'Rota' : 'Lane', ui.reference, ui.episode]}
          rows={data.map((row) => [
            row.name,
            formatPct(row.reference, lang, 2),
            formatPct(row.episode, lang, 2),
          ])}
        />
      }
    >
      <div className="h-[360px] w-full">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 760, height: 340 }}>
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 6 }} barGap={3}>
            <CartesianGrid stroke={chartColors.grid} horizontal={false} />
            <XAxis
              type="number"
              tick={axisTickSmall}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value: number) => `${formatNumber(value, lang, 0)}%`}
            />
            <YAxis type="category" dataKey="name" width={70} tick={axisTickSmall} tickLine={false} axisLine={false} />
            <Tooltip
              cursor={{ fill: 'var(--surface-2)' }}
              contentStyle={tooltipStyle}
              itemStyle={tooltipItemStyle}
              labelStyle={tooltipLabelStyle}
              // Two decimals, as exported: this mart has no late counts to round from.
              formatter={(value) => formatPct(Number(value), lang, 2)}
            />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} formatter={legendInk} />
            {/* Colour is the period here, so the reference bars stay off the lane colours. */}
            <Bar isAnimationActive={false} dataKey="reference" name={ui.reference} fill={chartColors.ref} maxBarSize={14} />
            <Bar isAnimationActive={false} dataKey="episode" name={ui.episode} fill={chartColors.late} maxBarSize={14} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  )
}

/** Dot and whisker: the same-seller gap with its 95% interval, per period. */
export function SameSellerGapPlate({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  const rows = [
    { label: ui.allPeriods, ...p04.overall },
    { label: ui.inEpisode, ...p04.in_episode },
    { label: ui.outsideEpisode, ...p04.outside_episode },
  ]
  const min = -5
  const max = 27
  const at = (value: number) => `${((value - min) / (max - min)) * 100}%`

  return (
    <ChartFrame copy={copy} sourceLabel={sourceLabel}>
      <div className="space-y-5" role="list">
        {rows.map((row) => (
          <div key={row.label} role="listitem">
            <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-4 text-sm">
              <span className="font-medium text-ink">{row.label}</span>
              <span className="font-mono text-xs text-muted">
                {formatPp(row.gap_pp, lang, 1)} · {formatPp(row.ci_low_pp, lang, 1)} … {formatPp(row.ci_high_pp, lang, 1)} ·{' '}
                {row.sellers} {ui.sellers}
              </span>
            </div>
            <div className="relative h-6" aria-hidden="true">
              <div className="absolute inset-x-0 top-1/2 h-px bg-rule" />
              <div className="absolute top-0 h-6 w-px" style={{ left: at(0), background: chartColors.muted }} />
              <div
                className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full"
                style={{ left: at(row.ci_low_pp), width: `calc(${at(row.ci_high_pp)} - ${at(row.ci_low_pp)})`, background: chartColors.late }}
              />
              <div
                className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface"
                style={{ left: at(row.gap_pp), background: chartColors.late }}
              />
            </div>
          </div>
        ))}
        <p className="border-t border-rule pt-3 text-xs text-muted">{ui.gapAxis}</p>
      </div>
    </ChartFrame>
  )
}
