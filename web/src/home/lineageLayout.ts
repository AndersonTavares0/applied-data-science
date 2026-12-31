import type { Slug } from '../content/types'
import { storyOrder } from '../content'
import { lineage } from '../data/lineage'

/** Tables each project reads. The two projects that are not here are special: see below. */
const READS: Partial<Record<Slug, string[]>> = {
  'retail-analytics': [
    'mart_revenue_monthly', 'mart_category_revenue', 'mart_delivery_performance', 'mart_late_delivery_by_state',
    'mart_late_delivery_by_lane', 'mart_cohort_retention', 'mart_rfm', 'fct_orders',
  ],
  'late-delivery': ['mart_order_features'],
  'voice-of-customer': ['fct_orders'],
  'route-or-period': ['mart_seller_route_quarter'],
  'focus-vs-naive': ['fct_ipca_forecast_vs_actual'],
  'cvm-leverage': ['fct_company_year'],
  'slm-viability': ['raw.slm_models', 'raw.slm_benchmarks', 'raw.slm_cost_tariffs', 'raw.slm_sweeps'],
}

/** Raw tables from top to bottom: orders first, then the public sources. */
const RAW_ORDER = [
  'customers', 'orders', 'order_reviews', 'order_payments', 'order_items', 'products', 'product_category_name_translation',
  'sellers', 'geolocation', 'focus_annual', 'focus_monthly', 'sgs_433', 'ibge_calendar_9256', 'cvm_cad', 'cvm_bpa',
  'cvm_bpp', 'cvm_dre', 'slm_models', 'slm_benchmarks', 'slm_cost_tariffs', 'slm_sweeps', 'pix_national', 'pix_municipality',
].map((name) => `raw.${name}`)

export interface PlacedNode {
  id: string
  label: string
  x: number
  y: number
  /** Side of the square, larger for tables with more connections. */
  size: number
  column: number
  projects: Slug[]
}

export interface PlacedEdge {
  from: PlacedNode
  to: { x: number; y: number }
  projects: Slug[]
}

/** Heights of the project list beside the graph: two headings and eight rows. */
export const HEAD = 34
export const ROW = 66
export const HEIGHT = 2 * HEAD + storyOrder.length * ROW
export const rowY = (index: number) => ((HEAD * (index < 2 ? 1 : 2) + ROW * (index + 0.5)) / HEIGHT) * 100

const COLUMN = { raw: 0, staging: 1, core: 2, mart: 3 } as const
const COLUMN_X = [1.2, 26, 51, 75.2, 100]
/** Four tables of the third column feed each other, so they step aside to keep the lines apart. */
const NUDGE: Record<string, number> = { fct_orders: 47, fct_order_items: 53.5, fct_ipca_forecast_vs_actual: 62, dim_ipca_release: 44 }

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length

function build() {
  const column = new Map(lineage.nodes.map((node) => [node.id, COLUMN[node.layer]]))
  const parents = new Map<string, string[]>()
  const children = new Map<string, string[]>()
  for (const { from, to } of lineage.edges) {
    parents.set(to, [...(parents.get(to) ?? []), from])
    children.set(from, [...(children.get(from) ?? []), to])
  }

  const y = new Map<string, number>()
  RAW_ORDER.forEach((id, i) => y.set(id, 2.5 + (i * 95) / (RAW_ORDER.length - 1)))
  const readers = (id: string) => storyOrder.flatMap((slug, i) => (READS[slug]?.includes(id) ? [rowY(i)] : []))

  /** Places a column near where each table wants to be, keeping a minimum distance. */
  const spread = (ids: string[], want: (id: string) => number) => {
    const sorted = [...ids].sort((a, b) => want(a) - want(b) || a.localeCompare(b))
    const gap = Math.min(6.2, 95 / Math.max(1, sorted.length - 1))
    const at: number[] = []
    for (const id of sorted) at.push(Math.max(want(id), at.length ? at[at.length - 1] + gap : 2.5))
    if (at[at.length - 1] > 97.5) {
      at[at.length - 1] = 97.5
      for (let i = at.length - 2; i >= 0; i--) at[i] = Math.min(at[i], at[i + 1] - gap)
    }
    sorted.forEach((id, i) => y.set(id, at[i]))
  }
  const inColumn = (n: number) => lineage.nodes.filter((node) => column.get(node.id) === n).map((node) => node.id)
  const known = (ids: string[] = []) => ids.flatMap((id) => (y.has(id) ? [y.get(id)!] : []))

  spread(inColumn(1), (id) => mean(known(parents.get(id))))
  spread(inColumn(3), (id) => (readers(id).length ? mean(readers(id)) : 72))
  const wanted = new Map(inColumn(2).map((id) => [id, mean([...known(parents.get(id)), ...known(children.get(id)), ...readers(id)])]))
  spread(inColumn(2), (id) => wanted.get(id)!)

  const upstream = (id: string, seen: Set<string>) => {
    if (!seen.has(id)) {
      seen.add(id)
      for (const parent of parents.get(id) ?? []) upstream(parent, seen)
    }
    return seen
  }
  const uses = new Map<string, Slug[]>()
  for (const slug of storyOrder) {
    // CI rebuilds every table on each change, so the pipeline project lights the whole graph.
    const tables = slug === 'pipeline-reliability' ? lineage.nodes.map((node) => node.id) : [...(READS[slug] ?? []).reduce((seen, id) => upstream(id, seen), new Set<string>())]
    for (const id of tables) uses.set(id, [...(uses.get(id) ?? []), slug])
  }

  const nodes: PlacedNode[] = lineage.nodes.map(({ id }) => {
    const links = (parents.get(id)?.length ?? 0) + (children.get(id)?.length ?? 0)
    return {
      id,
      label: id.replace(/^raw\.|^mart_/, '').replace('product_category_name_translation', 'product_category…'),
      column: column.get(id)!,
      x: NUDGE[id] ?? COLUMN_X[column.get(id)!],
      y: y.get(id)!,
      size: 5 + Math.min(9, 1.5 * links ** 0.75),
      projects: uses.get(id) ?? [],
    }
  })
  const byId = new Map(nodes.map((node) => [node.id, node]))
  const edges: PlacedEdge[] = [
    ...lineage.edges.map(({ from, to }) => ({ from: byId.get(from)!, to: byId.get(to)!, projects: byId.get(to)!.projects })),
    ...storyOrder.flatMap((slug, i) => (READS[slug] ?? []).map((id) => ({ from: byId.get(id)!, to: { x: COLUMN_X[4], y: rowY(i) }, projects: [slug] }))),
  ]
  return { nodes, edges }
}

export const graph = build()
