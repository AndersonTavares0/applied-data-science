import p05Json from './p05.json'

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
