import p02Json from './p02.json'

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

export const p02 = p02Json as unknown as P02Data
