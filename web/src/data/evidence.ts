import evidenceJson from './evidence.json'

export interface EvidenceDbt {
  models: Record<string, number>
  singular_tests: number
  generic_tests: number
  unit_tests: number
}

export interface EvidenceCiJob {
  id: string
  name: string
}

export interface EvidenceCi {
  jobs: EvidenceCiJob[]
}

export interface EvidenceScheduledWorkflow {
  name: string
  file: string
  crons: string[]
}

export interface EvidenceTerraform {
  resources: Record<string, number>
  applied: boolean
}

export interface EvidenceData {
  dbt: EvidenceDbt
  ci: EvidenceCi
  scheduled: EvidenceScheduledWorkflow[]
  terraform: EvidenceTerraform
  alerts: string[]
  runbooks: string[]
}

export const evidence = evidenceJson as unknown as EvidenceData
