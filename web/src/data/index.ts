import p01Json from './p01.json'
import p02Json from './p02.json'
import p03Json from './p03.json'
import p04Json from './p04.json'
import p05Json from './p05.json'
import p06Json from './p06.json'
import p07Json from './p07.json'
import p09Json from './p09.json'
import type { Lang } from '../content/types'

export interface P01Data {
  totals: {
    revenue_brl: number
    orders: number
    customers: number
    avg_order_value_brl: number
    freight_brl: number
    freight_share_pct: number
  }
  deliverySummary: {
    late_orders: number
    delivered_orders: number
    late_pct: number
    late_review: number
    on_time_review: number
    avg_days_early: number
  }
  repeatSummary: {
    customers: number
    one_order_customers: number
    repeat_customers: number
    one_order_pct: number
    repeat_pct: number
    revenue_brl: number
    one_order_revenue_brl: number
    one_order_revenue_pct: number
  }
  revenueMonthly: {
    month: string
    orders: number
    active_customers: number
    revenue_brl: number
    freight_brl: number
    avg_order_value_brl: number
  }[]
  categories: {
    category: string
    orders: number
    items: number
    revenue_brl: number
    avg_item_price_brl: number
  }[]
  deliveryBuckets: {
    delivery_bucket: string
    bucket_order: number
    orders: number
    pct_of_orders: number
    reviewed_orders: number
    avg_review_score: number
    pct_review_score_le2: number
    avg_delivery_days: number | null
  }[]
  states: {
    customer_state: string
    delivered_orders: number
    late_orders: number
    late_pct: number
    avg_delivery_days: number
    avg_review_score: number
  }[]
  lanes: {
    lane: string
    seller_state: string
    customer_state: string
    is_intrastate: boolean
    delivered_orders: number
    late_orders: number
    late_pct: number
    avg_handling_days: number
    avg_transit_days: number
    avg_delivery_days: number
    p50_delivery_days: number
    p90_delivery_days: number
    promised_days: number
    avg_days_late_when_late: number | null
    orders_over_2w_late: number
    late_pct_if_promise_plus3: number
    late_pct_if_promise_plus7: number
  }[]
  cohort: {
    month_offset: number
    cohorts: number
    eligible_customers: number
    active_customers: number
    retention_pct: number
  }[]
  repeatDistribution: { frequency: number; customers: number }[]
  rfm: {
    rfm_segment: string
    customers: number
    share_pct: number
    avg_spend_brl: number
    avg_recency_days: number
  }[]
  orderStatus: {
    order_status: string
    orders: number
    revenue_brl: number
    share_pct: number
  }[]
}

interface CalibrationPoint {
  predicted: number
  observed: number
  n: number
}

interface CapacityPoint {
  capacity: number
  n_selected: number
  precision: number
  recall: number
  lift: number
  prevalence: number
}

interface ModelMetrics {
  n: number
  late_rate: number
  roc_auc: number
  average_precision: number
  brier: number
  mean_prediction: number
  top_decile: CapacityPoint
}

interface ModelBlock {
  metrics: ModelMetrics
  calibration: CalibrationPoint[]
  capacity: CapacityPoint[]
}

interface RollingPoint {
  cutoff: string
  train_cutoff: string
  train_n: number
  test_n: number
  late_rate: number
  roc_auc: number
  average_precision: number
  top_decile_recall: number
  top_decile_precision: number
}

interface Interval {
  point: number
  ci_low: number
  ci_high: number
}

export interface P02Data {
  train: { n: number; late_rate: number; fit_n: number; validation_n: number }
  test: { n: number; late_rate: number }
  maturity_gap: { n: number; late_rate: number }
  excluded: { n: number; by_status: Record<string, number> }
  selection: {
    origins: string[]
    mean_average_precision: { logistic: number; boosting: number }
    selected: string
  }
  models: { logistic: ModelBlock; boosting: ModelBlock }
  selected_model: {
    kind: string
    bootstrap: {
      n_resamples: number
      roc_auc: Interval
      average_precision: Interval
      brier: Interval
      top_precision: Interval
      top_recall: Interval
      top_lift: Interval
    }
    calibration_summary: {
      intercept: number
      slope: number
      mean_prediction: number
      observed_rate: number
    }
    monthly: {
      month: string
      n: number
      late_rate: number
      roc_auc: number
      average_precision: number
      top_decile_recall: number
    }[]
    paired_differences: {
      logistic_minus_boosting: Record<
        'average_precision' | 'roc_auc',
        { difference: number; ci_low: number; ci_high: number; share_a_better: number }
      >
    }
  }
  rolling_origin: { logistic: RollingPoint[]; boosting: RollingPoint[] }
  baselines: {
    constant_prevalence: { brier: number; top_decile: null }
    state_rate: { brier: number; top_decile: CapacityPoint }
  }
  importance: { feature: string; importance: number }[]
}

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

export const p01 = p01Json as unknown as P01Data
export const p02 = p02Json as unknown as P02Data
export const p03 = p03Json as unknown as P03Data
export const p04 = p04Json as unknown as P04Data

/** Verdicts follow decision 0010: "better" needs relative RMSE below 1 AND a Holm-corrected rejection. */
export type FocusVerdict = 'focus_better' | 'no_evidence_of_difference' | 'focus_worse'

export interface P05Origin {
  origin: string
  focus_rmse: number
  bench_last12m_rmse: number
  bench_prev_year_rmse: number
  rel_rmse_last12m: number
  rel_rmse_prev_year: number
  holm_p_last12m: number
  holm_p_prev_year: number
  verdict_last12m: FocusVerdict
  verdict_prev_year: FocusVerdict
}

export interface P05Sensitivity {
  name: 'without_2015_2021' | 'years_2000_2025' | 'base_calculo_1' | 'approx_release_dates'
  n_years: number
  cells_better: number
  cells_worse: number
  rel_rmse_min: number
  rel_rmse_max: number
  min_holm_p: number
  min_holm_origin: string
  min_holm_benchmark: 'bench_last12m' | 'bench_prev_year'
}

export interface P05Data {
  origins: P05Origin[]
  errors: { target_year: number; origin: string; error: number }[]
  sensitivities: P05Sensitivity[]
}

export const p05 = p05Json as unknown as P05Data

/** Decision 0011: the headline plus its sensitivities and the placebo, as exported by p06(). */
export interface P06Scenario {
  name: 'headline' | 'quartiles' | 'end_year_2023' | 'individual_statements' | 'stratified_baseline_coverage' | 'placebo'
  panel_companies: number | null
  n_high: number
  n_low: number
  median_high: number
  median_low: number
  difference: number
  ci_low: number
  ci_high: number
  p_value: number
  verdict: 'no evidence of a difference' | 'not significant' | 'significant'
  group_high_label?: string
  group_low_label?: string
  n_excluded_non_letter?: number
  excluded_non_letter_names?: string[]
}

export interface P06AttritionStage {
  non_financial_with_filing: number
  both_years_present: number
  coverage_defined_both_years: number
  leverage_defined_panel: number
}

export interface P06Data {
  start_year: number
  end_year: number
  panel_companies: number
  attrition: {
    non_financial_with_filing: number
    both_years_present: number
    coverage_defined_both_years: number
    left_panel: number
    missing_filing: number
    undefined_coverage: number
    by_group: Record<'low' | 'middle' | 'high' | 'no_baseline_leverage', P06AttritionStage>
  }
  n_middle_unused: number
  scenarios: P06Scenario[]
}

export const p06 = p06Json as unknown as P06Data

export interface P07Stage {
  stage: string
  median_s: number
  min_s: number
  max_s: number
  iqr_s: number
}

export interface P07Trial {
  trial_id: string
  rebuild_seconds: number
  rebuild_success: boolean
  os: string
}

export interface P07Scenario {
  scenario: 'S1_backup_integrity' | 'S2_fixture_schema' | 'S3_freshness_slo'
  n_valid: number
  n_detected: number
  detection_ci_low: number
  detection_ci_high: number
  detection_median_s: number
  detection_min_s: number
  detection_max_s: number
  n_recovered: number
  recovery_ci_low: number
  recovery_ci_high: number
  recovery_median_s: number
  recovery_min_s: number
  recovery_max_s: number
}

export interface P07Data {
  protocol_version: string
  run_id: string
  commit_sha: string
  rq1: {
    n_valid: number
    n_invalid: number
    n_success: number
    success_rate: number
    ci_low: number
    ci_high: number
    rebuild_median_s: number
    rebuild_q25_s: number
    rebuild_q75_s: number
    rebuild_iqr_s: number
    rebuild_min_s: number
    rebuild_max_s: number
    fingerprint_unique_count: number
    artifact_fingerprint: string
    stages: P07Stage[]
    trials: P07Trial[]
  }
  rq2: P07Scenario[]
}

export const p07 = p07Json as unknown as P07Data

export interface P09Provenance {
  upstream_repo: string
  upstream_license: string
  upstream_commit: string
  research_data_sha256: string
  tariffs_as_of_date: string
  primary_hardware: string
}

export interface P09Model {
  model_id: string
  name: string
  parameters_b: number
  quantization: string
  vram_peak_mib: number
  vram_headroom_mib: number
  generation_tok_s: number
  effective_pt_words_s: number
  pt_br_fertility: number
  pt_br_token_tax_pct: number
  ttft_ms: number
  composite_quality: number
  is_within_safe_ceiling: boolean
  is_pareto_optimal: boolean
  pareto_rank: number
}

export interface P09VarejoSulOps {
  tickets_per_month: number
  volume_m_tokens: number
  local_edge_0h_usd: number
  local_edge_4h_usd: number
  cascade_2tier_4h_usd: number
  gemini_flash_lite_usd: number
  claude_haiku_55_usd: number
  gpt_4o_mini_usd: number
  gpt_54_mini_usd: number
  daemon_ceiling_m_tokens: number
  business_ceiling_m_tokens: number
}

export interface P09TcoPoint {
  volume_m_tokens: number
  local_edge_0h_usd: number
  local_edge_4h_usd: number
  local_mc_p10_usd: number
  local_mc_p50_usd: number
  local_mc_p90_usd: number
  gemini_flash_lite_usd: number
  claude_haiku_55_usd: number
  gpt_4o_mini_usd: number
  gpt_54_mini_usd: number
  cascade_2tier_4h_usd: number
}

export interface P09Breakeven {
  gemini_0h: number
  gemini_4h: number
  claude_0h: number
  claude_4h: number
  gpt4o_mini_0h: number
  gpt4o_mini_4h: number
  gpt54_mini_0h: number
  gpt54_mini_4h: number
}

export interface P09MonteCarlo {
  n_simulations: number
  seed: number
  p10_usd: number
  p50_usd: number
  p90_usd: number
  p_edge_wins_21_75m_gemini: number
  p_edge_wins_21_75m_gpt4o_mini: number
  p_edge_wins_100m_gpt4o_mini: number
  p_edge_wins_250m_gpt4o_mini: number
  p_edge_wins_100m_gpt54_mini: number
  p_edge_wins_250m_gpt54_mini: number
}

export interface P09PredictiveMl {
  vram_r2: number
  vram_mae_mib: number
  vram_logo_r2: number
  vram_logo_mae_mib: number
  vram_delta_oom_mib: number
  vram_delta_oom_q95_mib: number
  decode_r2: number
  decode_mae_tok_s: number
  decode_logo_r2: number
  decode_logo_mae_tok_s: number
  n_models: number
}

export interface P09Architecture {
  architecture_id: string
  name: string
  token_multiplier: number
  steps: number
  step_reliability_best: number
  step_reliability_unconstrained: number
  compounded_reliability_best: number | null
  compounded_reliability_unconstrained?: number
  compounded_reliability_json_object?: number
  compounded_reliability_json_tool_low?: number
  compounded_reliability_json_tool_high?: number
  vram_required_mib: number
  fits_4gb_safe_ceiling: boolean
  vram_residency_status: string
  owasp_lgpd_posture: string
  verdict_summary: string
}

export interface P09Scenario {
  scenario_id: string
  title: string
  verdict: 'GO' | 'NO-GO' | 'CONDITIONAL'
  target_stack: string
  recommended_alternative: string | null
  key_metrics: Record<string, number | string | string[]>
  rationale: string
}

export interface P09Data {
  provenance: P09Provenance
  safe_ceiling_mib: number
  knee_model_id: string
  models: P09Model[]
  varejosul_ops: P09VarejoSulOps
  tco_curve: P09TcoPoint[]
  breakeven_m_tokens: P09Breakeven
  monte_carlo: P09MonteCarlo
  predictive_ml: P09PredictiveMl
  architectures: P09Architecture[]
  scenarios: P09Scenario[]
}

export const p09 = p09Json as unknown as P09Data

export const p01Derived = {
  // The committed chart excludes the launch and partial edge months; the API
  // keeps them so the exclusion is auditable rather than baked into the export.
  revenue: p01.revenueMonthly.filter((row) => {
    const month = row.month.slice(0, 7)
    return month >= '2016-10' && month <= '2018-08'
  }),
  excludedOrders: p01.revenueMonthly
    .filter((row) => {
      const month = row.month.slice(0, 7)
      return month < '2016-10' || month > '2018-08'
    })
    .reduce((sum, row) => sum + row.orders, 0),
  topCategories: p01.categories.slice(0, 12),
  categoryTotal: p01.categories.reduce((sum, row) => sum + row.revenue_brl, 0),
  topCategoryShare:
    (p01.categories.slice(0, 12).reduce((sum, row) => sum + row.revenue_brl, 0) /
      p01.categories.reduce((sum, row) => sum + row.revenue_brl, 0)) *
    100,
  // Twelve worst lanes for readability, plus every same-state lane with
  // volume: the comparison is the point, and dropping it would lose it.
  lanes: [
    ...p01.lanes.slice(0, 12),
    ...p01.lanes.filter((row) => row.is_intrastate && row.delivered_orders >= 250),
  ]
    .filter((row, index, all) => all.findIndex((x) => x.lane === row.lane) === index)
    .sort((a, b) => b.late_pct - a.late_pct),
  cohort: p01.cohort.filter((row) => row.month_offset >= 1 && row.month_offset <= 12),
  repeat: [1, 2, 3, 4].map((frequency) => ({
    frequency,
    customers:
      p01.repeatDistribution.find((row) => row.frequency === frequency)?.customers ?? 0,
  })).concat({
    frequency: 5,
    customers: p01.repeatDistribution
      .filter((row) => row.frequency >= 5)
      .reduce((sum, row) => sum + row.customers, 0),
  }),
}

const locales: Record<Lang, string> = { en: 'en-US', pt: 'pt-BR' }

export function formatNumber(value: number, lang: Lang, digits = 0): string {
  return new Intl.NumberFormat(locales[lang], {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)
}

export function formatPct(value: number, lang: Lang, digits = 1): string {
  return `${formatNumber(value, lang, digits)}%`
}

export function formatPp(value: number, lang: Lang, digits = 1): string {
  const sign = value > 0 ? '+' : ''
  return `${sign}${formatNumber(value, lang, digits)} pp`
}

export function formatDecimal(value: number, lang: Lang, digits = 3): string {
  return formatNumber(value, lang, digits)
}

export function formatMillions(value: number, lang: Lang): string {
  return lang === 'pt'
    ? `R$ ${formatNumber(value / 1_000_000, lang, 1)} mi`
    : `R$ ${formatNumber(value / 1_000_000, lang, 1)}m`
}

export function formatCompactNumber(value: number, lang: Lang): string {
  if (value >= 10_000) return `${formatNumber(value / 1000, lang, 0)}k`
  if (value >= 1_000) return `${formatNumber(value / 1000, lang, 1)}k`
  return formatNumber(value, lang)
}

export function formatCompactBrl(value: number, lang: Lang): string {
  if (value >= 1_000_000) {
    return `R$ ${formatNumber(value / 1_000_000, lang, 1)}${lang === 'pt' ? 'mi' : 'm'}`
  }
  if (value >= 10_000) return `R$ ${formatNumber(value / 1000, lang, 0)}k`
  return `R$ ${formatNumber(value, lang, 0)}`
}

// Axis ticks, not prose: one significant unit and no currency prefix.
export function formatCompactValue(value: number, lang: Lang): string {
  if (value >= 1_000_000) return `${formatNumber(value / 1_000_000, lang, 0)}M`
  if (value >= 1_000) return `${formatNumber(value / 1000, lang, 0)}k`
  return formatNumber(value, lang)
}

export function formatBrl(value: number, lang: Lang): string {
  return new Intl.NumberFormat(locales[lang], {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatMonth(month: string, lang: Lang, short = true): string {
  const date = new Date(`${month.slice(0, 7)}-15T00:00:00`)
  if (!short) {
    return date.toLocaleDateString(locales[lang], { month: 'short', year: 'numeric' })
  }
  const label = date.toLocaleDateString(locales[lang], { month: 'short' }).replace('.', '')
  return `${label} ’${String(date.getFullYear()).slice(2)}`
}

export function formatMonthLong(month: string, lang: Lang): string {
  const date = new Date(`${month.slice(0, 7)}-15T00:00:00`)
  return date.toLocaleDateString(locales[lang], { month: 'long', year: 'numeric' })
}

export function formatCutoff(cutoff: string, lang: Lang): string {
  return formatMonth(cutoff, lang, false)
}
