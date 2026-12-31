import { useEffect, useRef } from 'react'
import type { Slug } from '../content/types'
import { useLang } from '../lib/useLang'
import { graph } from './lineageLayout'

interface Grain {
  t: number
  speed: number
  lane: number
  turn: number
  size: number
  empty: boolean
}

/**
 * The real dbt graph. Rows leave the raw tables scattered and tilted, get lined up by
 * the cleaning stage and travel to the projects. Only what is on the way to the chosen
 * project keeps moving after the first drawing.
 */
export function LineageGraph({ active, paused }: { active: Slug; paused: boolean }) {
  const { lang } = useLang()
  const canvas = useRef<HTMLCanvasElement>(null)
  const state = useRef({ active, paused, redraw: () => {} })
  state.current.active = active
  state.current.paused = paused

  useEffect(() => {
    const element = canvas.current
    const context = element?.getContext('2d')
    if (!element || !context) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    const lines = graph.edges.map((edge) => ({
      edge,
      alpha: 0.6,
      grains: Array.from({ length: 20 }, (): Grain => ({
        t: Math.random(),
        speed: 0.0011 + Math.random() * 0.0016,
        lane: Math.random() * 2 - 1,
        turn: Math.random() * 1.5 - 0.75,
        size: 2.2 + Math.random() * 2.6,
        empty: Math.random() < 0.3,
      })),
    }))
    const start = performance.now()
    let changedAt = start
    let last: Slug | null = null
    let request = 0

    const draw = (now: number) => {
      const frozen = still.matches || state.current.paused
      request = frozen ? 0 : requestAnimationFrame(draw)
      const width = element.clientWidth
      const height = element.clientHeight
      if (document.hidden || !width) return
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      if (element.width !== Math.round(width * ratio) || element.height !== Math.round(height * ratio)) {
        element.width = Math.round(width * ratio)
        element.height = Math.round(height * ratio)
      }
      const chosen = state.current.active
      if (last !== chosen) {
        last = chosen
        changedAt = now
      }
      const front = frozen ? 2 : (now - start) / 1900
      const trace = frozen ? 2 : (now - changedAt) / 520
      const small = width < 500
      const box = element.parentElement!
      const style = getComputedStyle(element)
      const ink = style.getPropertyValue('--s-mark')
      const red = style.getPropertyValue('--s-sel')
      const px = (x: number) => (x / 100) * box.clientWidth - element.offsetLeft
      const py = (y: number) => (y / 100) * box.clientHeight - element.offsetTop

      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, width, height)
      for (const line of lines) {
        const { from, to, projects } = line.edge
        const span = (to.x - from.x) / 100
        const mine = projects.includes(chosen)
        const reached = mine ? Math.min(1, (trace - from.x / 100) / span) : 1
        const lit = mine && reached > 0
        line.alpha += ((lit ? 1 : 0.3) - line.alpha) * (frozen ? 1 : 0.09)
        const [ax, ay, bx, by] = [px(from.x), py(from.y), px(to.x), py(to.y)]
        const mid = (ax + bx) / 2
        const shown = Math.max(0, Math.min(1, (front - from.x / 100) / Math.max(0.12, span))) * (lit ? reached : 1)
        if (!shown) continue
        const open = lit ? 13 : 9
        context.strokeStyle = context.fillStyle = lit ? red : ink
        context.lineWidth = 1
        context.save()
        context.beginPath()
        context.rect(ax - 2, 0, (bx - ax) * shown + 4, height)
        context.clip()
        for (let k = -4; k <= 4; k++) {
          const bend = k * open * 0.75
          context.globalAlpha = line.alpha * (0.5 - Math.abs(k) * 0.09)
          context.beginPath()
          context.moveTo(ax, ay)
          context.bezierCurveTo(mid, ay + bend, mid, by + bend, bx, by)
          context.stroke()
        }
        for (const grain of small ? line.grains.slice(0, 7) : line.grains) {
          if (!frozen && (lit || front < 1.25)) {
            grain.t += grain.speed * (lit ? 1.7 : 1)
            if (grain.t > 1) grain.t -= 1
          }
          const t = grain.t
          const u = 1 - t
          // 0 at the raw tables, 1 once cleaned: rows straighten up along the way.
          const order = Math.max(0, Math.min(1, (from.x + (to.x - from.x) * t - 12) / 20))
          if (grain.empty && order > 0.85) continue
          const lane = (grain.lane * (1 - order) * 1.5 + (Math.round(grain.lane * 2) / 2) * order) * open * 2.6
          const x = u ** 3 * ax + 3 * u * u * t * mid + 3 * u * t * t * mid + t ** 3 * bx
          const y = u ** 3 * ay + 3 * u * u * t * (ay + lane) + 3 * u * t * t * (by + lane) + t ** 3 * by
          const side = (grain.size * (1 - order) + 3.4 * order) * (lit ? 1.35 : 1) * (small ? 0.75 : 1)
          context.globalAlpha = lit ? Math.min(1, line.alpha + 0.25) : line.alpha
          context.save()
          context.translate(x, y)
          context.rotate(grain.turn * (1 - order))
          if (grain.empty) {
            context.globalAlpha *= 1 - order
            context.strokeRect(-side / 2, -side / 2, side, side)
          } else {
            context.fillRect(-side / 2, -side / 2, side, side)
          }
          context.restore()
        }
        context.restore()
      }
      context.globalAlpha = 1
    }
    const restart = () => {
      cancelAnimationFrame(request)
      request = requestAnimationFrame(draw)
    }
    // With motion off or paused nothing repaints by itself, so size, theme and choice ask for it.
    const once = () => {
      if (still.matches || state.current.paused) restart()
    }
    state.current.redraw = restart
    const size = new ResizeObserver(once)
    size.observe(element)
    const theme = new MutationObserver(once)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    still.addEventListener('change', restart)
    restart()
    return () => {
      cancelAnimationFrame(request)
      size.disconnect()
      theme.disconnect()
      still.removeEventListener('change', restart)
    }
  }, [])

  useEffect(() => {
    state.current.redraw()
  }, [active, paused])

  const raw = graph.nodes.filter((node) => node.column === 0).length
  return (
    <div
      className="h-graph"
      role="img"
      aria-label={
        lang === 'pt'
          ? `Grafo com as ${raw} tabelas de origem e os ${graph.nodes.length - raw} modelos dbt que alimentam os projetos. O caminho do projeto escolhido fica destacado.`
          : `Graph of the ${raw} source tables and ${graph.nodes.length - raw} dbt models behind the projects. The path of the chosen project is highlighted.`
      }
    >
      <canvas ref={canvas} aria-hidden="true" />
      {graph.nodes.map((node) => {
        const on = node.projects.includes(active)
        // The cleaning column repeats the names of the raw one, and the pipeline project lights everything.
        const named = on && node.column !== 1 && (active !== 'pipeline-reliability' || node.column === 2)
        return (
          <span key={node.id} className={`h-node${on ? ' h-on' : ''}${node.x > 58 ? ' h-last' : ''}`} style={{ left: `${node.x}%`, top: `${node.y}%`, width: node.size, height: node.size, margin: -node.size / 2 }}>
            {named ? <i>{node.label}</i> : null}
          </span>
        )
      })}
    </div>
  )
}
