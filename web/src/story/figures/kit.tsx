import { createContext, useContext, useEffect, useId, useState, type CSSProperties, type ReactNode } from 'react'
import { formatNumber } from '../../data/format'
import { useLang } from '../../lib/useLang'
import { useSeen } from '../../lib/useSeen'
import type { FigDef, FigTools } from '../types'

const REPO = 'https://github.com/AndersonTavares0/applied-data-science/blob/main'

/** Colour roles. `sel` is the red, reserved for what the text of the step claims. */
export type Tone = 'sel' | 'mark' | 'ctx' | 'line'
export const tone = (name: Tone) => `var(--s-${name})`

export function useFig(): FigTools {
  const { lang } = useLang()
  const minus = (text: string) => text.replace('-', '−')
  return {
    lang,
    p: (pt, en) => (lang === 'pt' ? pt : en),
    n: (value, digits = 0) => minus(formatNumber(value, lang, digits)),
    s: (value, digits = 1) => (value > 0 ? '+' : '') + minus(formatNumber(value, lang, digits)),
  }
}

// ---------------------------------------------------------------- panel

const PanelParts = createContext<{ caption: ReactNode; foot: ReactNode }>({ caption: null, foot: null })

function DataTable({ def, id }: { def: FigDef; id: string }) {
  const tools = useFig()
  if (!def.table) return null
  const { head, rows } = def.table(tools)
  return (
    <div id={id}>
      <div className="s-tablewrap" tabIndex={0} role="region" aria-label={`${def.title[tools.lang]}: ${tools.p('tabela', 'table')}`}>
        <table className="s-table">
          <thead>
            <tr>
              {head.map((cell, i) => (
                <th key={i} scope="col">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.join('|')}>
                {row.map((cell, i) => (i === 0 ? <th key={i} scope="row">{cell}</th> : <td key={i}>{cell}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="s-table-hint">{tools.p('Deslize horizontalmente ou use as setas para ver todas as colunas.', 'Scroll sideways or use arrow keys to view all columns.')}</p>
    </div>
  )
}

export function Panel({ def, dataFile, detailed }: { def: FigDef; dataFile: string; detailed: boolean }) {
  const { lang, p } = useFig()
  const id = useId()
  const [open, setOpen] = useState(detailed)
  const { ref, state } = useSeen<HTMLElement>()
  useEffect(() => setOpen(detailed), [detailed])
  const caption = (
    <figcaption>
      <strong>{def.title[lang]}</strong>
      {def.sub ? <span>{def.sub[lang]}</span> : null}
    </figcaption>
  )
  const foot = (
    <div className="s-foot">
      {def.note ? <span className="s-foot-note">{def.note[lang]}</span> : null}
      <span className="s-foot-links">
        {def.table ? (
          <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
            {open ? p('Fechar tabela', 'Close table') : p('Ver em tabela', 'View as table')}
          </button>
        ) : null}
        {def.code ? (
          <>
            <a href={`${REPO}/${dataFile}`}>{p('Dados', 'Data')}</a>
            <a href={`${REPO}/${def.code}`}>{p('Cálculo', 'Code')}</a>
          </>
        ) : null}
      </span>
    </div>
  )
  return (
    <figure ref={ref} className={`s-panel${state}`}>
      <PanelParts.Provider value={{ caption, foot }}>
        {def.split ? null : caption}
        <def.Body />
        {def.split ? null : foot}
      </PanelParts.Provider>
      {def.table && open ? <DataTable def={def} id={id} /> : null}
    </figure>
  )
}

/** Controls and reading on the left, the drawing on the right. */
export function Split({ side, children }: { side: ReactNode; children: ReactNode }) {
  const { caption, foot } = useContext(PanelParts)
  return (
    <div className="s-split">
      <div className="s-col">
        {caption}
        {side}
      </div>
      <div className="s-col">
        {children}
        {foot}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- plot

interface PlotProps {
  h: number
  /** top, right, bottom, left space in px */
  pad: [number, number, number, number]
  label: string
  children: ReactNode
  /** Row names sit in the left space; on a phone they move above their row. */
  rows?: boolean
  interactive?: boolean
}

export function Plot({ h, pad, label, children, rows, interactive }: PlotProps) {
  const [top, right, bottom, left] = pad
  return (
    <div
      className={rows ? 's-plot s-plot-rows' : 's-plot'}
      role={interactive ? 'group' : 'img'}
      aria-label={label}
      style={{ '--h': `${h}px`, '--l': `${left}px` } as CSSProperties}
    >
      <div className="s-plot-in" style={{ top, right, bottom }}>
        {children}
      </div>
    </div>
  )
}

export function HLine({ y, strong, dash }: { y: number; strong?: boolean; dash?: boolean }) {
  return <i className={`s-h${strong ? ' s-strong' : ''}${dash ? ' s-dash' : ''}`} style={{ top: `${y}%` }} />
}

export function VLine({ x, strong, dash }: { x: number; strong?: boolean; dash?: boolean }) {
  return <i className={`s-v${strong ? ' s-strong' : ''}${dash ? ' s-dash' : ''}`} style={{ left: `${x}%` }} />
}

export function Dot({ x, y, c, d = 11, round }: { x: number; y: number; c: Tone; d?: number; round?: boolean }) {
  return (
    <i
      className="s-dot"
      style={{ '--x': x, left: `${x}%`, top: `${y}%`, width: d, height: d, margin: -d / 2, background: tone(c), borderRadius: round ? '50%' : 2 } as CSSProperties}
    />
  )
}

interface TextProps {
  x: string | number
  y: string | number
  children: ReactNode
  /** Which side of the text sits on the point. */
  at?: 'l' | 'c' | 'r'
  v?: 't' | 'm' | 'b'
  strong?: boolean
  soft?: boolean
  size?: 13 | 14 | 16 | 18
  /** Hidden on phones, where there is no room for every label. */
  extra?: boolean
  style?: CSSProperties
}

export function Text({ x, y, children, at = 'c', v = 'm', strong, soft, size = 13, extra, style }: TextProps) {
  const tx = { l: '0', c: '-50%', r: '-100%' }[at]
  const ty = { t: '0', m: '-50%', b: '-100%' }[v]
  const unit = (value: string | number) => (typeof value === 'number' ? `${value}%` : value)
  return (
    <span
      className={`s-t${strong ? ' s-b' : ''}${soft ? ' s-soft' : ''}${extra ? ' s-extra' : ''}`}
      style={{ left: unit(x), top: unit(y), transform: `translate(${tx}, ${ty})`, fontSize: size, ...style }}
    >
      {children}
    </span>
  )
}

/** Tick labels under the plot. */
export const below = (px = 8) => `calc(100% + ${px}px)`

export function Lines({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="s-svg">
      {children}
    </svg>
  )
}

export function Line({ pts, c, w = 2.5 }: { pts: [number, number][]; c: Tone; w?: number }) {
  return (
    <polyline
      fill="none"
      stroke={tone(c)}
      strokeWidth={w}
      strokeLinejoin="round"
      vectorEffect="non-scaling-stroke"
      points={pts.map(([a, b]) => `${a.toFixed(2)},${b.toFixed(2)}`).join(' ')}
    />
  )
}

/** A strip that shows its values on hover, focus and tap. Escape closes it. */
export function Tip({ x, w, lines, side = 'c' }: { x: number; w: number; lines: string[]; side?: 'l' | 'c' | 'r' }) {
  const [shut, setShut] = useState(false)
  return (
    <span
      className={`s-hit${shut ? ' s-shut' : ''}`}
      tabIndex={0}
      role="img"
      aria-label={lines.join('. ')}
      style={{ left: `${x}%`, width: `${w}%` }}
      onKeyDown={(event) => event.key === 'Escape' && setShut(true)}
      onFocus={() => setShut(false)}
      onMouseMove={() => shut && setShut(false)}
      onBlur={() => setShut(false)}
      onMouseLeave={() => setShut(false)}
    >
      <span className={`s-tip s-tip-${side}`}>
        {lines.map((line, i) => (i === 0 ? <b key={i}>{line}</b> : <span key={i}>{line}</span>))}
      </span>
    </span>
  )
}

export function RowName({ y, w, strong, children, note }: { y: number; w: number; strong?: boolean; children: ReactNode; note?: string }) {
  return (
    <span className={`s-row${strong ? ' s-b' : ''}`} style={{ top: `${y}%`, width: w, left: -(w + 14) }}>
      {children}
      {note ? <span>{note}</span> : null}
    </span>
  )
}

export function Legend({ items }: { items: [string, Tone][] }) {
  return (
    <div className="s-legend">
      {items.map(([text, c]) => (
        <span key={text}>
          <i style={{ background: tone(c) }} />
          {text}
        </span>
      ))}
    </div>
  )
}

export function Bars({ rows, max, label, compact }: { rows: { name: string; value: number; text: string; c: Tone }[]; max: number; label: string; compact?: boolean }) {
  return (
    <div className={compact ? 's-bars s-bars-c' : 's-bars'} role="img" aria-label={label}>
      {rows.map((row, i) => (
        <div key={row.name}>
          <span className="s-bars-n">{row.name}</span>
          <span className="s-bars-t">
            <i className="s-growx" style={{ width: `${(row.value / max) * 100}%`, background: tone(row.c), animationDelay: `${i * 90}ms` }} />
          </span>
          <strong>{row.text}</strong>
        </div>
      ))}
    </div>
  )
}

export interface DumbbellRow {
  name: string
  note?: string
  from: number
  to: number
  hot?: boolean
}

/** Two values per row, both labelled. The red row is the one the text is about. */
export function Dumbbell(props: {
  rows: DumbbellRow[]
  max: number
  ticks: number[]
  unit: string
  legend: [string, Tone][]
  label: string
  nameWidth?: number
  rowHeight?: number
  limit?: { value: number; text: string }
}) {
  const { rows, max, ticks, unit, legend, label, nameWidth = 132, rowHeight = 26, limit } = props
  const { n } = useFig()
  const X = (v: number) => 8 + (v / max) * 92
  return (
    <>
      <Legend items={legend} />
      <Plot h={rows.length * rowHeight + 34} pad={[limit ? 20 : 4, 44, 28, nameWidth + 18]} label={label} rows>
        {ticks.map((t) => (
          <VLine key={t} x={X(t)} strong={t === 0} />
        ))}
        {limit ? (
          <>
            <VLine x={X(limit.value)} dash />
            <Text x={X(limit.value)} y="-8px" v="b" strong>
              {limit.text}
            </Text>
          </>
        ) : null}
        {rows.map((row, i) => {
          const y = ((i + 0.5) / rows.length) * 100
          const c: Tone = row.hot ? 'sel' : 'mark'
          const lo = Math.min(X(row.from), X(row.to))
          const hi = Math.max(X(row.from), X(row.to))
          const up = row.from < row.to
          return (
            <div key={`${row.name}${row.note ?? ''}`}>
              <i className="s-link s-growx" style={{ left: `${lo}%`, width: `${hi - lo}%`, top: `${y}%`, background: tone(c), transformOrigin: up ? 'left' : 'right' }} />
              <Dot x={X(row.from)} y={y} c="ctx" />
              <Dot x={X(row.to)} y={y} c={c} d={13} />
              <Text x={X(row.from)} y={y} at={up ? 'r' : 'l'} soft style={{ padding: '0 9px' }}>
                <span className="s-halo">
                  {n(row.from)}
                  {unit}
                </span>
              </Text>
              <Text x={X(row.to)} y={y} at={up ? 'l' : 'r'} strong size={14} style={{ padding: '0 10px' }}>
                <span className="s-halo">
                  {n(row.to)}
                  {unit}
                </span>
              </Text>
              <RowName y={y} w={nameWidth} strong={row.hot} note={row.note}>
                {row.name}
              </RowName>
            </div>
          )
        })}
        {ticks.map((t, i) => (
          <Text key={t} x={X(t)} y={below()} v="t" soft extra={i % 2 === 1}>
            {n(t)}
            {unit === '%' ? unit : ''}
          </Text>
        ))}
      </Plot>
    </>
  )
}

/** A square per case out of `total`. */
export function Squares({ total, on, c, gap }: { total: number; on: number; c: Tone; gap?: number }) {
  return (
    <div className="s-squares" style={gap ? { gap } : undefined}>
      {Array.from({ length: total }, (_, i) => (
        <i key={i} className={i < on ? 's-count' : undefined} style={{ '--i': i, background: i < on ? tone(c) : tone('line') } as CSSProperties} />
      ))}
    </div>
  )
}

export function Choice({ label, options, value, onChange }: { label: string; options: string[]; value: number; onChange: (index: number) => void }) {
  return (
    <div role="group" aria-label={label} className="s-choice">
      {options.map((option, i) => (
        <button key={option} type="button" aria-pressed={i === value} onClick={() => onChange(i)}>
          {option}
        </button>
      ))}
    </div>
  )
}

export function Slider(props: { label: ReactNode; min: number; max: number; step: number; value: number; text: string; onChange: (value: number) => void }) {
  const id = useId()
  return (
    <div className="s-slider">
      <label htmlFor={id}>{props.label}</label>
      <input
        id={id}
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        aria-valuetext={props.text}
        onChange={(event) => props.onChange(Number(event.target.value))}
      />
    </div>
  )
}

/** What the figure says for the current choice, read aloud when it changes. */
export function Reading({ children }: { children: ReactNode }) {
  return (
    <p aria-live="polite" className="s-reading">
      {children}
    </p>
  )
}
