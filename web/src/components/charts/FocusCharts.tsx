import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { chartText } from '../../content/chartText'
import type { ChartCopy, Lang } from '../../content/types'
import { formatNumber, p05 } from '../../data'
import { ChartDataTable, ChartFrame } from './ChartFrame'
import { axisTickSmall, chartColors, tooltipItemStyle, tooltipLabelStyle, tooltipStyle } from './chartTheme'

interface Props {
  lang: Lang
  copy: ChartCopy
  sourceLabel: string
}

const num = (value: number, lang: Lang) => formatNumber(value, lang, 2)

/** A table is data, not a picture, so it is not wrapped in ChartFrame's role="img". */
export function ScorecardTable({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  const head = 'py-2 pr-3 text-left font-mono text-xs font-normal uppercase tracking-[0.08em] text-muted'
  return (
    <figure className="plate my-8 rounded-xl border border-rule bg-surface p-5 sm:p-6">
      <figcaption>
        <h3 className="font-sans text-lg font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-xl">{copy.title}</h3>
        <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted">{copy.subtitle}</p>
      </figcaption>
      <div
        className="mt-5 overflow-x-auto overscroll-contain"
        tabIndex={0}
        role="region"
        aria-label={copy.title}
      >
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
        <span className="rounded border border-rule px-1.5 py-0.5 font-mono text-xs uppercase tracking-[0.08em]">
          {sourceLabel}
        </span>
        {copy.note}
      </p>
    </figure>
  )
}

const originMonth: Record<string, number> = { jan: 0, apr: 3, jul: 6, oct: 9 }

/**
 * One small panel per origin on a shared scale. Four lines in one plot would need four
 * identifiable colours for a signed error that mostly sits on the zero line; panels need none.
 */
export function ErrorByYearPlate({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  const all = p05.errors.map((row) => row.error)
  const bound = Math.ceil(Math.max(...all.map(Math.abs)))
  const monthName = (origin: string) =>
    new Date(2000, originMonth[origin] ?? 0, 1).toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-US', { month: 'long' })

  return (
    <ChartFrame
      copy={copy}
      sourceLabel={sourceLabel}
      fallbackLabel={lang === 'pt' ? 'Ver dados em tabela' : 'View data table'}
      fallback={
        <ChartDataTable
          caption={copy.title}
          columns={[ui.origin, ui.errorYearAxis, ui.errorAxis]}
          rows={p05.errors.map((row) => [
            monthName(row.origin),
            row.target_year,
            `${row.error > 0 ? '+' : ''}${num(row.error, lang)} pp`,
          ])}
        />
      }
    >
      <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
        {p05.origins.map((row) => {
          const data = p05.errors
            .filter((item) => item.origin === row.origin)
            .map((item) => ({ year: item.target_year, error: item.error }))
          return (
            <div key={row.origin}>
              <p className="mb-1 font-mono text-xs uppercase tracking-[0.08em] text-muted">{monthName(row.origin)}</p>
              <div className="h-[150px] w-full">
                <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 360, height: 150 }}>
                  <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                    <CartesianGrid stroke={chartColors.grid} vertical={false} />
                    <ReferenceLine y={0} stroke={chartColors.muted} />
                    <XAxis dataKey="year" tick={axisTickSmall} tickLine={false} axisLine={false} interval={5} />
                    <YAxis
                      domain={[-bound, bound]}
                      tick={axisTickSmall}
                      tickLine={false}
                      axisLine={false}
                      width={32}
                      tickFormatter={(value: number) => formatNumber(value, lang, 0)}
                    />
                    <Tooltip
                      cursor={{ fill: 'var(--surface-2)' }}
                      contentStyle={tooltipStyle}
                      itemStyle={tooltipItemStyle}
                      labelStyle={tooltipLabelStyle}
                      formatter={(value) => `${formatNumber(Number(value), lang, 2)} pp`}
                    />
                    <Bar dataKey="error" fill={chartColors.onTime} isAnimationActive={false} radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )
        })}
      </div>
    </ChartFrame>
  )
}

/** The sensitivities fixed in decision 0010. Reported next to the headline, never instead of it. */
export function SensitivityTable({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  const head = 'py-2 pr-3 text-left font-mono text-xs font-normal uppercase tracking-[0.08em] text-muted'
  return (
    <figure className="plate my-8 rounded-xl border border-rule bg-surface p-5 sm:p-6">
      <figcaption>
        <h3 className="font-sans text-lg font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-xl">{copy.title}</h3>
        <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted">{copy.subtitle}</p>
      </figcaption>
      <div
        className="mt-5 overflow-x-auto overscroll-contain"
        tabIndex={0}
        role="region"
        aria-label={copy.title}
      >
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
        <span className="rounded border border-rule px-1.5 py-0.5 font-mono text-xs uppercase tracking-[0.08em]">
          {sourceLabel}
        </span>
        {copy.note}
      </p>
    </figure>
  )
}
