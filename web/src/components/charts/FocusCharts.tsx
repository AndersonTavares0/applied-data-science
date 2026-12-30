import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { chartText } from '../../content/chartText'
import type { ChartCopy, Lang } from '../../content/types'
import { formatNumber } from '../../data/format'
import { p05 } from '../../data/p05'
import { ScrollTable } from '../ui/ScrollTable'
import { ChartDataTable, ChartFrame } from './ChartFrame'
import { axisTickSmall, chartColors, tooltipItemStyle, tooltipLabelStyle, tooltipStyle } from './chartTheme'

interface Props {
  lang: Lang
  copy: ChartCopy
  sourceLabel: string
}

const num = (value: number, lang: Lang) => formatNumber(value, lang, 2)

const originMonth: Record<string, number> = { jan: 0, apr: 3, jul: 6, oct: 9 }
const monthName = (origin: string, lang: Lang) =>
  new Date(2000, originMonth[origin] ?? 0, 1).toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-US', { month: 'long' })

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
      {/* On a phone the eight columns hide the two that answer the question, so each
          origin becomes a card that leads with relative RMSE and the verdict. */}
      <div className="mt-5 divide-y divide-rule border-y border-rule sm:hidden" role="list" aria-label={copy.description}>
        {p05.origins.map((row) => (
          <div key={row.origin} role="listitem" className="py-4">
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
              {ui.origin}: <span className="font-semibold text-ink">{monthName(row.origin, lang)}</span>
            </p>
            <dl className="mt-2 space-y-3">
              {[
                { label: ui.relLast12, short: ui.last12Short, rel: row.rel_rmse_last12m, rmse: row.bench_last12m_rmse, verdict: row.verdict_last12m, p: row.holm_p_last12m },
                { label: ui.relPrev, short: ui.prevShort, rel: row.rel_rmse_prev_year, rmse: row.bench_prev_year_rmse, verdict: row.verdict_prev_year, p: row.holm_p_prev_year },
              ].map((cell) => (
                <div key={cell.label}>
                  <dt className="text-xs text-ink-soft">{cell.label}</dt>
                  <dd className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-sm text-ink">
                    <span className="font-mono text-base font-semibold tabular-nums">{num(cell.rel, lang)}</span>
                    <span>{ui[cell.verdict]}</span>
                    <span className="font-mono text-xs text-muted">(p {num(cell.p, lang)})</span>
                  </dd>
                  <dd className="mt-0.5 font-mono text-xs tabular-nums text-muted">
                    RMSE: Focus {num(row.focus_rmse, lang)} · {cell.short} {num(cell.rmse, lang)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <ScrollTable className="mt-5 hidden sm:block" label={copy.title}>
        <table className="w-full min-w-[54rem] border-collapse text-sm" aria-label={copy.description}>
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
                <th scope="row" className="py-2.5 pr-3 text-left font-mono text-xs font-normal text-ink">{monthName(row.origin, lang)}</th>
                <td className="py-2.5 pr-3 font-mono tabular-nums text-ink">{num(row.focus_rmse, lang)}</td>
                <td className="py-2.5 pr-3 font-mono tabular-nums text-ink">{num(row.bench_last12m_rmse, lang)}</td>
                <td className="py-2.5 pr-3 font-mono tabular-nums text-ink">{num(row.bench_prev_year_rmse, lang)}</td>
                <td className="py-2.5 pr-3 font-mono tabular-nums text-ink">{num(row.rel_rmse_last12m, lang)}</td>
                <td className="py-2.5 pr-3 font-mono tabular-nums text-ink">{num(row.rel_rmse_prev_year, lang)}</td>
                <td className="py-2.5 pr-3 text-ink-soft">{ui[row.verdict_last12m]} <span className="whitespace-nowrap font-mono text-xs text-muted">(p {num(row.holm_p_last12m, lang)})</span></td>
                <td className="py-2.5 text-ink-soft">{ui[row.verdict_prev_year]} <span className="whitespace-nowrap font-mono text-xs text-muted">(p {num(row.holm_p_prev_year, lang)})</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollTable>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-2 border-t border-rule pt-3 text-xs leading-relaxed text-muted">
        <span className="rounded border border-rule px-1.5 py-0.5 font-mono text-xs uppercase tracking-[0.08em]">
          {sourceLabel}
        </span>
        {copy.note}
      </p>
    </figure>
  )
}


/**
 * One small panel per origin on a shared scale. Four lines in one plot would need four
 * identifiable colours for a signed error that mostly sits on the zero line; panels need none.
 */
export function ErrorByYearPlate({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  const all = p05.errors.map((row) => row.error)
  const bound = Math.ceil(Math.max(...all.map(Math.abs)))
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
            monthName(row.origin, lang),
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
              <p className="mb-1 font-mono text-xs uppercase tracking-[0.08em] text-muted">{monthName(row.origin, lang)}</p>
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
      <ScrollTable className="mt-5" label={copy.title}>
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
                  {formatNumber(row.min_holm_p, lang, 3)} <span className="text-xs text-muted">({monthName(row.min_holm_origin, lang)}, {row.min_holm_benchmark === 'bench_last12m' ? ui.last12Short : ui.prevShort})</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollTable>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-2 border-t border-rule pt-3 text-xs leading-relaxed text-muted">
        <span className="rounded border border-rule px-1.5 py-0.5 font-mono text-xs uppercase tracking-[0.08em]">
          {sourceLabel}
        </span>
        {copy.note}
      </p>
    </figure>
  )
}
