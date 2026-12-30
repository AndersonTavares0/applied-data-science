import p07Json from './p07.json'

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
