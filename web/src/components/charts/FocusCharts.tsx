import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { chartText } from '../../content/chartText'
import type { ChartCopy, Lang } from '../../content/types'
import { formatNumber, p05 } from '../../data'
import { ChartFrame } from './ChartFrame'
import { axisTickSmall, chartColors, tooltipItemStyle, tooltipLabelStyle, tooltipStyle } from './chartTheme'

interface Props {
  lang: Lang
  copy: ChartCopy
  sourceLabel: string
}

const num = (value: number, lang: Lang) => formatNumber(value, lang, 2)
const lineColors = [chartColors.onTime, chartColors.late, chartColors.alt, chartColors.brand]

/** A table is data, not a picture, so it is not wrapped in ChartFrame's role="img". */
export function ScorecardTable({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  const head = 'py-2 pr-3 text-left font-mono text-[10px] font-normal uppercase tracking-[0.08em] text-muted'
  return (
    <figure className="plate my-8 rounded-xl border border-rule bg-surface p-5 sm:p-6">
      <figcaption>
        <h3 className="font-sans text-lg font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-xl">{copy.title}</h3>
        <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted">{copy.subtitle}</p>
      </figcaption>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[64rem] border-collapse text-sm" aria-label={copy.description}>
          <thead className="border-b border-rule">
            <tr>
              <th scope="col" className={head}>{ui.origin}</th>
              <th scope="col" className={head}>{ui.rmseFocus}</th>
              <th scope="col" className={head}>{ui.rmseLast12}</th>
              <th scope="col" className={head}>{ui.rmsePrev}</th>
              <th scope="col" className={head}>{ui.relLast12}</th>
              <th scope="col" className={head}>{ui.relPrev}</th>
              <th scope="col" className={head}>{ui.verdictLast12}</th>
              <th scope="col" className={head}>{ui.verdictPrev}</th>
            </tr>
          </thead>
          <tbody>
            {p05.origins.map((row) => (
              <tr key={row.origin} className="border-b border-rule last:border-0">
                <th scope="row" className="py-2.5 pr-3 text-left font-mono text-xs font-normal text-ink">{row.origin}</th>
                <td className="py-2.5 pr-3 font-mono tabular-nums text-ink">{num(row.focus_rmse, lang)}</td>
                <td className="py-2.5 pr-3 font-mono tabular-nums text-ink">{num(row.bench_last12m_rmse, lang)}</td>
                <td className="py-2.5 pr-3 font-mono tabular-nums text-ink">{num(row.bench_prev_year_rmse, lang)}</td>
                <td className="py-2.5 pr-3 font-mono tabular-nums text-ink">{num(row.rel_rmse_last12m, lang)}</td>
                <td className="py-2.5 pr-3 font-mono tabular-nums text-ink">{num(row.rel_rmse_prev_year, lang)}</td>
                <td className="whitespace-nowrap py-2.5 pr-3 text-ink-soft">{ui[row.verdict_last12m]} <span className="font-mono text-xs text-muted">(p {num(row.holm_p_last12m, lang)})</span></td>
                <td className="whitespace-nowrap py-2.5 text-ink-soft">{ui[row.verdict_prev_year]} <span className="font-mono text-xs text-muted">(p {num(row.holm_p_prev_year, lang)})</span></td>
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

/** One line per origin: forecast minus realised, by target year. Zero is the reference line. */
export function ErrorByYearPlate({ lang, copy, sourceLabel }: Props) {
  const years = [...new Set(p05.errors.map((row) => row.target_year))].sort((a, b) => a - b)
  const data = years.map((year) => {
    const point: Record<string, number> = { year }
    for (const row of p05.errors.filter((item) => item.target_year === year)) point[row.origin] = row.error
    return point
  })

  return (
    <ChartFrame copy={copy} sourceLabel={sourceLabel}>
      <div className="h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 760, height: 300 }}>
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 4, left: 0 }}>
            <CartesianGrid stroke={chartColors.grid} vertical={false} />
            <ReferenceLine y={0} stroke={chartColors.muted} strokeDasharray="4 4" />
            <XAxis dataKey="year" tick={axisTickSmall} tickLine={false} axisLine={false} interval="preserveStartEnd" />
            <YAxis
              tick={axisTickSmall}
              tickLine={false}
              axisLine={false}
              width={44}
              tickFormatter={(value: number) => formatNumber(value, lang, 1)}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              itemStyle={tooltipItemStyle}
              labelStyle={tooltipLabelStyle}
              formatter={(value) => `${formatNumber(Number(value), lang, 2)} pp`}
            />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            {p05.origins.map((row, index) => (
              <Line
                key={row.origin}
                isAnimationActive={false}
                dataKey={row.origin}
                name={row.origin}
                stroke={lineColors[index % lineColors.length]}
                strokeWidth={2}
                dot={{ r: 2.5 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  )
}

/** The sensitivities fixed in decision 0010. Reported next to the headline, never instead of it. */
export function SensitivityTable({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  const head = 'py-2 pr-3 text-left font-mono text-[10px] font-normal uppercase tracking-[0.08em] text-muted'
  return (
    <figure className="plate my-8 rounded-xl border border-rule bg-surface p-5 sm:p-6">
      <figcaption>
        <h3 className="font-sans text-lg font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-xl">{copy.title}</h3>
        <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted">{copy.subtitle}</p>
      </figcaption>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[44rem] border-collapse text-sm" aria-label={copy.description}>
          <thead className="border-b border-rule">
            <tr>
              <th scope="col" className={head}>{ui.scenario}</th>
              <th scope="col" className={head}>{ui.targets}</th>
              <th scope="col" className={head}>{ui.relRange}</th>
              <th scope="col" className={head}>{ui.cellsBetter}</th>
              <th scope="col" className={head}>{ui.lowestHolm}</th>
            </tr>
          </thead>
          <tbody>
            {p05.sensitivities.map((row) => (
              <tr key={row.name} className="border-b border-rule last:border-0">
                <th scope="row" className="py-2.5 pr-3 text-left text-sm font-normal text-ink">{ui[row.name]}</th>
                <td className="py-2.5 pr-3 font-mono tabular-nums text-ink">{row.n_years}</td>
                <td className="py-2.5 pr-3 font-mono tabular-nums text-ink">{num(row.rel_rmse_min, lang)} – {num(row.rel_rmse_max, lang)}</td>
                <td className="py-2.5 pr-3 font-mono tabular-nums text-ink">{row.cells_better} / 8</td>
                <td className="py-2.5 font-mono tabular-nums text-ink">
                  {num(row.min_holm_p, lang)} <span className="text-xs text-muted">({row.min_holm_origin}, {row.min_holm_benchmark === 'bench_last12m' ? ui.last12Short : ui.prevShort})</span>
                </td>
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
