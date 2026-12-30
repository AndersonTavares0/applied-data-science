import p04Json from './p04.json'

export interface P04Gap {
  sellers: number
  gap_pp: number
  ci_low_pp: number
  ci_high_pp: number
  weighted_gap_pp: number
}

export interface P04Data {
  origin: string
  episode: [string, string]
  reference_start: string
  min_orders: number
  episode_is_post_hoc: boolean
  overall: P04Gap
  in_episode: P04Gap
  outside_episode: P04Gap
  quarterly: {
    purchase_quarter: string
    customer_state: string
    delivered_orders: number
    late_orders: number
    late_pct: number
  }[]
  destinations: {
    customer_state: string
    episode_orders: number
    episode_late_pct: number
    reference_orders: number
    reference_late_pct: number
  }[]
}

export const p04 = p04Json as unknown as P04Data
