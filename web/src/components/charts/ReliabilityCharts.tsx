import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { chartText } from '../../content/chartText'
import type { ChartCopy, Lang } from '../../content/types'
import { formatNumber, formatPct, p07 } from '../../data'
import { useNarrow } from '../../lib/useNarrow'
import { ChartDataTable, ChartFrame } from './ChartFrame'
import {
  axisTick,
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

const sec = (value: number, lang: Lang, digits = 2) =>
  `${formatNumber(value, lang, digits)} ${chartText[lang].secondsUnit}`

const ciPct = (low: number, high: number, lang: Lang) => {
  const lo = formatPct(low * 100, lang, 1)
  const hi = high >= 0.9995 ? '100%' : formatPct(high * 100, lang, 1)
  return `${lo}–${hi}`
}

/** RQ1 stage breakdown: horizontal bar chart sorted by median duration (seconds). */
export function StageBreakdownChart({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  const narrow = useNarrow()
  const data = [...p07.rq1.stages]
    .sort((a, b) => b.median_s - a.median_s)
    .map((row) => ({
      ...row,
      label:
        narrow && row.stage === 'stage_deps_install'
          ? lang === 'pt'
            ? 'Instalar dependências'
            : 'Install dependencies'
          : (ui[`stage_${row.stage}` as keyof typeof ui] ?? row.stage),
      valueLabel: sec(row.median_s, lang, 2),
    }))

  return (
    <ChartFrame
      copy={copy}
      sourceLabel={sourceLabel}
      fallbackLabel={lang === 'pt' ? 'Ver dados em tabela' : 'View data table'}
      fallback={
        <ChartDataTable
          caption={copy.title}
          columns={[
            lang === 'pt' ? 'Etapa' : 'Stage',
            ui.medianRef,
            ui.iqrShort,
            ui.rangeShort,
          ]}
          rows={data.map((row) => [
            ui[`stage_${row.stage}` as keyof typeof ui] ?? row.stage,
            sec(row.median_s, lang, 2),
            sec(row.iqr_s, lang, 2),
            `${formatNumber(row.min_s, lang, 2)}–${sec(row.max_s, lang, 2)}`,
          ])}
        />
      }
    >
      <div className="h-[300px] w-full sm:h-[290px]">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 290 }}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 8, right: narrow ? 52 : 64, bottom: 24, left: 8 }}
          >
            <CartesianGrid stroke={chartColors.grid} horizontal={false} />
            <XAxis
              type="number"
              domain={[0, 16]}
              tick={axisTickSmall}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value: number) => `${formatNumber(value, lang, 0)}s`}
              label={{
                value: ui.medianDurationAxis,
                position: 'insideBottom',
                offset: -14,
                style: axisTickSmall,
              }}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={narrow ? 132 : 205}
              tick={axisTick}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: 'var(--surface-2)' }}
              contentStyle={tooltipStyle}
              itemStyle={tooltipItemStyle}
              labelStyle={tooltipLabelStyle}
              formatter={(_value, _name, item) => {
                const row = item.payload as (typeof data)[number]
                return [
                  `${sec(row.median_s, lang, 2)} (${ui.iqrShort} ${sec(row.iqr_s, lang, 2)}, ${ui.rangeShort} ${formatNumber(row.min_s, lang, 2)}–${sec(row.max_s, lang, 2)})`,
                  ui.medianRef,
                ]
              }}
            />
            <Bar
              dataKey="median_s"
              fill={chartColors.onTime}
              isAnimationActive={false}
              radius={[0, 3, 3, 0]}
              barSize={22}
            >
              <LabelList
                dataKey="valueLabel"
                position="right"
                style={{ fill: 'var(--ink-soft)', fontSize: 11, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  )
}

/** RQ2 fault-injection drills: accessible table with exact Clopper–Pearson 95% CIs. */
export function FaultDrillsTable({ lang, copy, sourceLabel }: Props) {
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
      <div
        className="mt-5 overflow-x-auto overscroll-contain"
        tabIndex={0}
        role="region"
        aria-label={copy.title}
      >
        <table className="w-full min-w-[46rem] border-collapse text-sm" aria-label={copy.description}>
          <thead className="border-b border-rule">
            <tr>
              <th scope="col" className={head}>{ui.scenario}</th>
              <th scope="col" className={head}>{ui.detectedCol}</th>
              <th scope="col" className={head}>{ui.detectMedianCol}</th>
              <th scope="col" className={head}>{ui.recoveredCol}</th>
              <th scope="col" className={head}>{ui.recoverMedianCol}</th>
            </tr>
          </thead>
          <tbody>
            {p07.rq2.map((row) => (
              <tr key={row.scenario} className="border-b border-rule last:border-0">
                <th scope="row" className="py-2.5 pr-3 text-left text-sm font-normal text-ink">
                  {ui[row.scenario as keyof typeof ui] ?? row.scenario}
                </th>
                <td className="whitespace-nowrap py-2.5 pr-3 font-mono tabular-nums text-ink">
                  {row.n_detected}/{row.n_valid}{' '}
                  <span className="text-xs text-muted">
                    ({ciPct(row.detection_ci_low, row.detection_ci_high, lang)})
                  </span>
                </td>
                <td className="whitespace-nowrap py-2.5 pr-3 font-mono tabular-nums text-ink">
                  {sec(row.detection_median_s, lang, 2)}{' '}
                  <span className="text-xs text-muted">
                    ({formatNumber(row.detection_min_s, lang, 2)}–{sec(row.detection_max_s, lang, 2)})
                  </span>
                </td>
                <td className="whitespace-nowrap py-2.5 pr-3 font-mono tabular-nums text-ink">
                  {row.n_recovered}/{row.n_valid}{' '}
                  <span className="text-xs text-muted">
                    ({ciPct(row.recovery_ci_low, row.recovery_ci_high, lang)})
                  </span>
                </td>
                <td className="whitespace-nowrap py-2.5 font-mono tabular-nums text-ink">
                  {sec(row.recovery_median_s, lang, 2)}{' '}
                  <span className="text-xs text-muted">
                    ({formatNumber(row.recovery_min_s, lang, 2)}–{sec(row.recovery_max_s, lang, 2)})
                  </span>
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

/** RQ1 raw per-trial rebuild wall times across all 10 verification-pipeline rebuilds on the synthetic fixture. */
export function RebuildTrialsChart({ lang, copy, sourceLabel }: Props) {
  const ui = chartText[lang]
  const median = p07.rq1.rebuild_median_s
  const data = p07.rq1.trials.map((trial) => ({
    ...trial,
    shortId: trial.trial_id.replace('rq1-', '#'),
  }))

  return (
    <ChartFrame
      copy={copy}
      sourceLabel={sourceLabel}
      fallbackLabel={lang === 'pt' ? 'Ver dados em tabela' : 'View data table'}
      fallback={
        <ChartDataTable
          caption={copy.title}
          columns={[
            ui.trialAxis,
            ui.rebuildSecAxis,
            lang === 'pt' ? 'Ambiente' : 'Environment',
          ]}
          rows={data.map((row) => [
            row.trial_id,
            sec(row.rebuild_seconds, lang, 2),
            row.os,
          ])}
        />
      }
    >
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 260 }}>
          <BarChart data={data} margin={{ top: 18, right: 16, bottom: 24, left: 8 }}>
            <CartesianGrid stroke={chartColors.grid} vertical={false} />
            <XAxis
              dataKey="shortId"
              tick={axisTickSmall}
              tickLine={false}
              axisLine={false}
              label={{
                value: ui.trialAxis,
                position: 'insideBottom',
                offset: -14,
                style: axisTickSmall,
              }}
            />
            <YAxis
              domain={[0, 50]}
              tick={axisTickSmall}
              tickLine={false}
              axisLine={false}
              width={44}
              tickFormatter={(value: number) => `${formatNumber(value, lang, 0)}s`}
              label={{
                value: ui.rebuildSecAxis,
                angle: -90,
                position: 'insideLeft',
                style: { ...axisTickSmall, textAnchor: 'middle' },
              }}
            />
            <ReferenceLine
              y={median}
              stroke={chartColors.accent}
              strokeDasharray="4 3"
              label={{
                value: `${ui.medianRef} ${sec(median, lang, 1)}`,
                position: 'insideTopLeft',
                fill: 'var(--accent)',
                fontSize: 11,
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              }}
            />
            <Tooltip
              cursor={{ fill: 'var(--surface-2)' }}
              contentStyle={tooltipStyle}
              itemStyle={tooltipItemStyle}
              labelStyle={tooltipLabelStyle}
              formatter={(_value, _name, item) => {
                const row = item.payload as (typeof data)[number]
                const host = row.os.includes('aws') ? 'aws' : row.os.includes('azure') ? 'azure' : row.os
                return [`${sec(row.rebuild_seconds, lang, 2)} (${host})`, row.trial_id]
              }}
            />
            <Bar
              dataKey="rebuild_seconds"
              fill={chartColors.onTime}
              isAnimationActive={false}
              radius={[3, 3, 0, 0]}
              maxBarSize={36}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  )
}
