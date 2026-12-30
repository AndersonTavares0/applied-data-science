import p03Json from './p03.json'

interface OutcomeScope {
  orders: number
  with_comment: number
  comment_rate_pct: number
  low_star_comments: number
  low_star_comment_rate_pct: number
}

interface GroupRow {
  group: string
  late_n: number
  on_time_n: number
  late_share_pct: number
  on_time_share_pct: number
  diff_pp: number
  ci_low_pp: number
  ci_high_pp: number
  late_weight_share_pct: number
  on_time_weight_share_pct: number
}

export interface TopicRow {
  topic: number
  label: string
  n: number
  share_pct: number
  late_n: number
  on_time_n: number
  late_share_pct: number
  on_time_share_pct: number
  diff_pp: number
  ci_low_pp: number
  ci_high_pp: number
}

interface SelectionRow {
  topics: number
  seed0_coherence: number
  mean_coherence: number
  sd_coherence: number
  perplexity: number
}

export interface P03Data {
  delivered_orders: number
  by_outcome: { on_time: OutcomeScope; late: OutcomeScope }
  corpus: {
    low_star_reviews: number
    low_star_comments: number
    usable_comments: number
    dropped_short_comments: number
    late_comments: number
    late_share_pct: number
    min_tokens: number
  }
  groups: GroupRow[]
  groups_k4: GroupRow[]
  model: {
    method: string
    topics: number
    seed: number
    perplexity: number
    coherence: { metric: string; mean: number; per_topic: number[] }
    selection: {
      seeds: number[]
      seed0_best: number
      mean_best: number
      selected: number
      note: string
      rows: SelectionRow[]
    }
    stability: {
      reference_seed: number
      seeds: number[]
      mean_jaccard: number
      min_jaccard: number
      max_jaccard: number
      mean_adjusted_rand: number
      min_adjusted_rand: number
      max_adjusted_rand: number
      per_topic_jaccard: number[]
    }
    soft_assignment: {
      max_weight_quantiles: Record<string, number>
      share_max_below_0_5_pct: number
      share_max_below_0_4_pct: number
      share_second_at_least_0_3_pct: number
      share_second_at_least_0_25_pct: number
      mean_normalized_entropy: number
    }
    mean_weight_by_outcome: { late: number[]; on_time: number[] }
  }
  tables: {
    topic_prevalence: TopicRow[]
    topic_groups: GroupRow[]
    topic_groups_k4: GroupRow[]
    topic_selection: SelectionRow[]
    topic_terms: { topic: number; label: string; rank: number; term: string }[]
  }
}

export const p03 = p03Json as unknown as P03Data
