import p09Json from './p09.json'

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
