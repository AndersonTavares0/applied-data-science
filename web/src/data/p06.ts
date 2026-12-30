import p06Json from './p06.json'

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
