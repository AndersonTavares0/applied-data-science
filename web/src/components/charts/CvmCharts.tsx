import { chartText } from '../../content/chartText'
import type { ChartCopy, Lang } from '../../content/types'
import { formatNumber, p06 } from '../../data'
import { ChartFrame } from './ChartFrame'
import { chartColors } from './chartTheme'

interface Props {
  lang: Lang
  copy: ChartCopy
  sourceLabel: string
}

const num = (value: number, lang: Lang) => formatNumber(value, lang, 2)
const signed = (value: number, lang: Lang) => `${value > 0 ? '+' : ''}${num(value, lang)}`
const head = 'py-2 pr-3 text-left font-mono text-xs font-normal uppercase tracking-[0.08em] text-muted'
const cell = 'py-2.5 pr-3 font-mono tabular-nums text-ink'

const headline = p06.scenarios[0]

/** The three scenario-independent facts of the headline: two groups, their n and median change. */
export function CvmResultsTable({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  return (
    <figure className="plate my-8 rounded-xl border border-rule bg-surface p-5 sm:p-6">
      <figcaption>
        <h3 className="font-sans text-lg font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-xl">{copy.title}</h3>
        <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted">{copy.subtitle}</p>
      </figcaption>
      <div className="mt-5 overflow-x-auto overscroll-contain" tabIndex={0} role="region" aria-label={copy.title}>
        <table className="w-full min-w-[32rem] border-collapse text-sm" aria-label={copy.description}>
          <thead className="border-b border-rule">
            <tr>
              <th scope="col" className={head}>{ui.group}</th>
              <th scope="col" className={head}>{ui.companies}</th>
              <th scope="col" className={head}>{ui.medianChange}</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-rule">
              <th scope="row" className="py-2.5 pr-3 text-left text-sm font-normal text-ink">{ui.groupHigh}</th>
              <td className={cell}>{headline.n_high}</td>
              <td className={cell}>{signed(headline.median_high, lang)}</td>
            </tr>
            <tr className="border-b border-rule">
              <th scope="row" className="py-2.5 pr-3 text-left text-sm font-normal text-ink">{ui.groupLow}</th>
              <td className={cell}>{headline.n_low}</td>
              <td className={cell}>{signed(headline.median_low, lang)}</td>
            </tr>
            <tr className="border-b border-rule">
              <th scope="row" className="py-2.5 pr-3 text-left text-sm font-medium text-ink">{ui.diffHighLow}</th>
              <td className={cell}>{headline.n_high + headline.n_low}</td>
              <td className={cell}>
                {signed(headline.difference, lang)}{' '}
                <span className="text-xs text-muted">
                  ({ui.ci95} {signed(headline.ci_low, lang)} … {signed(headline.ci_high, lang)}; p {num(headline.p_value, lang)})
                </span>
              </td>
            </tr>
            <tr>
              <th scope="row" className="py-2.5 pr-3 text-left text-sm font-normal text-muted">{ui.groupMiddle}</th>
              <td className="py-2.5 pr-3 font-mono tabular-nums text-muted">{p06.n_middle_unused}</td>
              <td className="py-2.5 text-xs text-muted">{ui.notUsed}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="mt-6 border-t border-rule pt-5">
        <h4 className="font-sans text-sm font-semibold text-ink">{ui.attritionTitle}</h4>
        <div className="mt-3 overflow-x-auto overscroll-contain" tabIndex={0} role="region" aria-label={ui.attritionTitle}>
          <table className="w-full min-w-[36rem] border-collapse text-xs" aria-label={ui.attritionTitle}>
            <thead className="border-b border-rule">
              <tr>
                <th scope="col" className={head}>{ui.attritionGroup}</th>
                <th scope="col" className={head}>{ui.attritionAnyFiling}</th>
                <th scope="col" className={head}>{ui.attritionBothYears}</th>
                <th scope="col" className={head}>{ui.attritionCoverageBoth}</th>
                <th scope="col" className={head}>{ui.attritionPanel}</th>
              </tr>
            </thead>
            <tbody>
              {(['low', 'middle', 'high', 'no_baseline_leverage'] as const).map((group) => {
                const row = p06.attrition.by_group[group]
                return (
                  <tr key={group} className="border-b border-rule last:border-0">
                    <th scope="row" className="py-2 pr-3 text-left font-normal text-ink">
                      {ui[`cvm_group_${group}` as const]}
                    </th>
                    <td className={cell}>{row.non_financial_with_filing}</td>
                    <td className={cell}>{row.both_years_present}</td>
                    <td className={cell}>{row.coverage_defined_both_years}</td>
                    <td className={cell}>{row.leverage_defined_panel}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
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

/** Dot and whisker: the difference (high minus low) with its 95% interval, per scenario. Zero is marked. */
export function CvmDifferencePlate({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  const min = -2
  const max = 2
  const at = (value: number) => `${((value - min) / (max - min)) * 100}%`

  return (
    <ChartFrame copy={copy} sourceLabel={sourceLabel}>
      <div className="space-y-5" role="list">
        {p06.scenarios.map((row) => (
          <div key={row.name} role="listitem">
            <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-4 text-sm">
              <span className="font-medium text-ink">{ui[`cvm_${row.name}` as const]}</span>
              <span className="font-mono text-xs text-muted">
                {signed(row.difference, lang)} · {signed(row.ci_low, lang)} … {signed(row.ci_high, lang)} · p {num(row.p_value, lang)}
              </span>
            </div>
            <div className="relative h-6" aria-hidden="true">
              <div className="absolute inset-x-0 top-1/2 h-px bg-rule" />
              <div className="absolute top-0 h-6 w-px" style={{ left: at(0), background: chartColors.muted }} />
              <div
                className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full"
                style={{ left: at(row.ci_low), width: `calc(${at(row.ci_high)} - ${at(row.ci_low)})`, background: chartColors.late }}
              />
              <div
                className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface"
                style={{ left: at(row.difference), background: chartColors.late }}
              />
            </div>
          </div>
        ))}
        <p className="border-t border-rule pt-3 text-xs text-muted">{ui.cvmAxis}</p>
      </div>
    </ChartFrame>
  )
}

/** The sensitivities fixed in decision 0011, and the placebo. Reported next to the headline, never instead of it. */
export function CvmSensitivityTable({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  const verdict = (v: string) =>
    v === 'no evidence of a difference' ? ui.no_evidence_of_difference : v === 'not significant' ? ui.notSignificant : v
  return (
    <figure className="plate my-8 rounded-xl border border-rule bg-surface p-5 sm:p-6">
      <figcaption>
        <h3 className="font-sans text-lg font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-xl">{copy.title}</h3>
        <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted">{copy.subtitle}</p>
      </figcaption>
      <div className="mt-5 overflow-x-auto overscroll-contain" tabIndex={0} role="region" aria-label={copy.title}>
        <table className="w-full min-w-[44rem] border-collapse text-sm" aria-label={copy.description}>
          <thead className="border-b border-rule">
            <tr>
              <th scope="col" className={head}>{ui.scenario}</th>
              <th scope="col" className={head}>{ui.companies}</th>
              <th scope="col" className={head}>{ui.diffHighLow}</th>
              <th scope="col" className={head}>{ui.ci95}</th>
              <th scope="col" className={head}>{ui.pValue}</th>
              <th scope="col" className={head}>{ui.verdictCol}</th>
            </tr>
          </thead>
          <tbody>
            {p06.scenarios.map((row) => (
              <tr key={row.name} className="border-b border-rule last:border-0">
                <th scope="row" className="py-2.5 pr-3 text-left text-sm font-normal text-ink">{ui[`cvm_${row.name}` as const]}</th>
                <td className={cell}>
                  {row.panel_companies ??
                    `${row.n_high}${row.group_high_label ? ` (${row.group_high_label})` : ''} / ${row.n_low}${row.group_low_label ? ` (${row.group_low_label})` : ''}`}
                </td>
                <td className={cell}>{signed(row.difference, lang)}</td>
                <td className={cell}>{signed(row.ci_low, lang)} … {signed(row.ci_high, lang)}</td>
                <td className={cell}>{num(row.p_value, lang)}</td>
                <td className="whitespace-nowrap py-2.5 text-ink-soft">{verdict(row.verdict)}</td>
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
