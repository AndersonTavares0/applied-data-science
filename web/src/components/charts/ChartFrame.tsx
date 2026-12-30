import type { ReactNode } from 'react'
import type { ChartCopy } from '../../content/types'
import { cn } from '../../lib/utils'

interface ChartFrameProps {
  copy: ChartCopy
  sourceLabel: string
  children: ReactNode
  className?: string
  footnote?: ReactNode
  id?: string
  markAsImage?: boolean
  /** Optional data-table alternative; kept collapsed so the plate stays quiet. */
  fallback?: ReactNode
  fallbackLabel?: string
}

// One data plate: claim, definition, the mark, and the source note. The
// accessible description is its own node, never a role="img" wrapper around
// interactive tabs, lists or controls.
export function ChartFrame({
  copy,
  sourceLabel,
  children,
  className,
  footnote,
  id,
  markAsImage = true,
  fallback,
  fallbackLabel,
}: ChartFrameProps) {
  const hasDescription = copy.description.trim().length > 0
  return (
    <figure
      id={id}
      className={cn(
        'plate my-8 rounded-xl border border-rule bg-surface p-5 sm:p-6',
        className,
      )}
    >
      <figcaption>
        <h3 className="font-sans text-lg font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-xl">
          {copy.title}
        </h3>
        <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted">{copy.subtitle}</p>
        {markAsImage && hasDescription ? (
          <span className="sr-only" role="img" aria-label={copy.description} />
        ) : null}
      </figcaption>
      <div className="mt-5 min-w-0">{children}</div>
      {footnote ? (
        <div className="mt-3 rounded-lg bg-surface-2 px-3 py-2 text-xs leading-relaxed text-ink-soft">
          {footnote}
        </div>
      ) : null}
      {fallback ? (
        <details className="mt-3 border-t border-rule pt-1">
          <summary className="min-h-11 cursor-pointer py-2 text-xs font-semibold text-brand">
            {fallbackLabel ?? copy.title}
          </summary>
          <div
            className="mt-2 overflow-x-auto pb-2"
            tabIndex={0}
            role="region"
            aria-label={copy.title}
          >
            {fallback}
          </div>
        </details>
      ) : null}
      <p className="mt-4 flex flex-wrap items-baseline gap-x-2 border-t border-rule pt-3 text-xs leading-relaxed text-muted">
        <span className="rounded border border-rule px-1.5 py-0.5 font-mono text-xs uppercase tracking-[0.08em]">
          {sourceLabel}
        </span>
        {copy.note}
      </p>
    </figure>
  )
}

interface ChartDataTableProps {
  caption: string
  columns: string[]
  rows: (string | number)[][]
}

/** Compact tabular alternative used inside ChartFrame's <details> fallback. */
export function ChartDataTable({ caption, columns, rows }: ChartDataTableProps) {
  return (
    <table className="w-full min-w-[28rem] border-collapse text-left text-xs">
      <caption className="mb-2 text-left text-muted">{caption}</caption>
      <thead>
        <tr className="border-b border-rule">
          {columns.map((column) => (
            <th
              key={column}
              scope="col"
              className="whitespace-nowrap px-2 py-1.5 font-mono text-xs font-medium uppercase tracking-[0.06em] text-muted"
            >
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={rowIndex} className="border-b border-rule/60 last:border-0">
            {row.map((cell, cellIndex) => (
              <td
                key={cellIndex}
                className={cn(
                  'px-2 py-1.5 align-top',
                  cellIndex === 0 ? 'text-ink' : 'font-mono tabular-nums text-ink-soft',
                )}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
