export type DecisionVerdict = 'GO' | 'CONDITIONAL' | 'NO-GO'

export type RecommendedArchitecture =
  | 'n8n + Cloud API'
  | '2-Tier Cascade'
  | 'Local Edge SLM'
  | 'No-Go Chatbot'

export type BindingConstraintKey =
  | 'concurrency'
  | 'airgap'
  | 'capacity_airgap'
  | 'capacity_cloud'
  | 'economics_local'
  | 'economics_mid'
  | 'economics_cloud'

export interface SlmSimulatorInput {
  volumeMTokens: number
  concurrentUsers: number
  opsHoursPerMonth: number
  airGapLgpd: boolean
}

export interface SlmSimulatorResult {
  verdict: DecisionVerdict
  recommendedArchitecture: RecommendedArchitecture
  bindingConstraint: BindingConstraintKey
  localMonthlyUsd: number
  localZeroOpsUsd: number
  cascadeMonthlyUsd: number
  geminiMonthlyUsd: number
  gpt4oMiniMonthlyUsd: number
  gpt54MiniMonthlyUsd: number
  daemonUtilizationPct: number
  estimatedLatencyS: number
  deltaVsGeminiUsd: number
}

export interface SlmSimulatorPreset {
  id: 'varejosul' | 'airgap' | 'scale'
  label: { en: string; pt: string }
  input: SlmSimulatorInput
}

/**
 * Economic & capacity constants pinned to ADR 0017 / projects/09-slm-viability
 * (as of 2026-12-30 UTC, GTX 1050 Ti 4096 MiB, Gemma-4:E2B IQ4_XS + MTP).
 */
export const SLM_CONSTANTS = {
  capexMonthlyUsd: 7.5,
  idlePowerMonthlyUsd: 5.47,
  fixedFloor0hUsd: 12.97,
  variablePowerPerMTokUsd: 0.065,
  maxVariablePowerUsd: 13.0,
  opsRateUsdPerHr: 17.5,
  blendedGeminiPerMUsd: 0.151724,
  blendedGpt4oMiniPerMUsd: 0.227586,
  blendedGpt54MiniPerMUsd: 1.396552,
  daemonCeilingMTokens: 330.4,
  serviceTimeS: 7.9626,
  cascadeCloudShare: 0.2,
} as const

export const SLM_PRESETS: SlmSimulatorPreset[] = [
  {
    id: 'varejosul',
    label: { en: 'VarejoSul Ops (21.75M)', pt: 'VarejoSul Ops (21,75M)' },
    input: {
      volumeMTokens: 21.75,
      concurrentUsers: 1,
      opsHoursPerMonth: 4,
      airGapLgpd: false,
    },
  },
  {
    id: 'airgap',
    label: { en: 'Air-Gap LGPD (30M)', pt: 'Air-Gap LGPD (30M)' },
    input: {
      volumeMTokens: 30,
      concurrentUsers: 1,
      opsHoursPerMonth: 4,
      airGapLgpd: true,
    },
  },
  {
    id: 'scale',
    label: { en: 'Scale Batch (200M)', pt: 'Lote em Escala (200M)' },
    input: {
      volumeMTokens: 200,
      concurrentUsers: 1,
      opsHoursPerMonth: 2,
      airGapLgpd: false,
    },
  },
]

const round2 = (n: number): number => Math.round(n * 100) / 100

/**
 * Pure deterministic evaluator for the interactive "Cloud Wins Unless..."
 * simulator. Reproduces the ADR 0017 / p09.json TCO and queueing boundaries.
 */
export function evaluateSlmDecision(input: SlmSimulatorInput): SlmSimulatorResult {
  const volume = Math.max(5, Math.min(500, input.volumeMTokens))
  const users = Math.max(1, Math.min(50, Math.round(input.concurrentUsers)))
  const opsHours = Math.max(0, Math.min(20, input.opsHoursPerMonth))

  const variablePower = Math.min(
    volume * SLM_CONSTANTS.variablePowerPerMTokUsd,
    SLM_CONSTANTS.maxVariablePowerUsd,
  )
  const localZeroOpsUsd = round2(SLM_CONSTANTS.fixedFloor0hUsd + variablePower)
  const opsLaborUsd = opsHours * SLM_CONSTANTS.opsRateUsdPerHr
  const localMonthlyUsd = round2(localZeroOpsUsd + opsLaborUsd)

  const geminiMonthlyUsd = round2(volume * SLM_CONSTANTS.blendedGeminiPerMUsd)
  const gpt4oMiniMonthlyUsd = round2(volume * SLM_CONSTANTS.blendedGpt4oMiniPerMUsd)
  const gpt54MiniMonthlyUsd = round2(volume * SLM_CONSTANTS.blendedGpt54MiniPerMUsd)

  const cascadeLocalPower = Math.min(
    volume * (1 - SLM_CONSTANTS.cascadeCloudShare) * SLM_CONSTANTS.variablePowerPerMTokUsd,
    SLM_CONSTANTS.maxVariablePowerUsd,
  )
  const cascadeMonthlyUsd = round2(
    SLM_CONSTANTS.fixedFloor0hUsd +
      cascadeLocalPower +
      opsLaborUsd +
      volume * SLM_CONSTANTS.cascadeCloudShare * SLM_CONSTANTS.blendedGeminiPerMUsd,
  )

  const daemonUtilizationPct = round2((volume / SLM_CONSTANTS.daemonCeilingMTokens) * 70)
  const estimatedLatencyS = round2(SLM_CONSTANTS.serviceTimeS * users)
  const deltaVsGeminiUsd = round2(localMonthlyUsd - geminiMonthlyUsd)

  // 1. Concurrency / interactive chatbot SLA cliff overrides everything on 4 GB GDDR5.
  if (users >= 5) {
    return {
      verdict: 'NO-GO',
      recommendedArchitecture: 'No-Go Chatbot',
      bindingConstraint: 'concurrency',
      localMonthlyUsd,
      localZeroOpsUsd,
      cascadeMonthlyUsd,
      geminiMonthlyUsd,
      gpt4oMiniMonthlyUsd,
      gpt54MiniMonthlyUsd,
      daemonUtilizationPct,
      estimatedLatencyS,
      deltaVsGeminiUsd,
    }
  }

  // 2. Strict air-gap / LGPD zero-egress bans cloud APIs.
  if (input.airGapLgpd) {
    const exceedsCapacity = volume > SLM_CONSTANTS.daemonCeilingMTokens
    return {
      verdict: exceedsCapacity ? 'CONDITIONAL' : 'GO',
      recommendedArchitecture: 'Local Edge SLM',
      bindingConstraint: exceedsCapacity ? 'capacity_airgap' : 'airgap',
      localMonthlyUsd,
      localZeroOpsUsd,
      cascadeMonthlyUsd,
      geminiMonthlyUsd,
      gpt4oMiniMonthlyUsd,
      gpt54MiniMonthlyUsd,
      daemonUtilizationPct,
      estimatedLatencyS,
      deltaVsGeminiUsd,
    }
  }

  // 3. Cloud APIs permitted: check single-GPU capacity ceiling first.
  if (volume > SLM_CONSTANTS.daemonCeilingMTokens) {
    return {
      verdict: 'CONDITIONAL',
      recommendedArchitecture: '2-Tier Cascade',
      bindingConstraint: 'capacity_cloud',
      localMonthlyUsd,
      localZeroOpsUsd,
      cascadeMonthlyUsd,
      geminiMonthlyUsd,
      gpt4oMiniMonthlyUsd,
      gpt54MiniMonthlyUsd,
      daemonUtilizationPct,
      estimatedLatencyS,
      deltaVsGeminiUsd,
    }
  }

  // 4. Within single-GPU capacity: pure economic comparison.
  if (localMonthlyUsd <= geminiMonthlyUsd) {
    return {
      verdict: 'GO',
      recommendedArchitecture: 'Local Edge SLM',
      bindingConstraint: 'economics_local',
      localMonthlyUsd,
      localZeroOpsUsd,
      cascadeMonthlyUsd,
      geminiMonthlyUsd,
      gpt4oMiniMonthlyUsd,
      gpt54MiniMonthlyUsd,
      daemonUtilizationPct,
      estimatedLatencyS,
      deltaVsGeminiUsd,
    }
  }

  if (localMonthlyUsd <= gpt4oMiniMonthlyUsd || (localMonthlyUsd <= gpt54MiniMonthlyUsd && volume >= 60)) {
    return {
      verdict: 'CONDITIONAL',
      recommendedArchitecture: '2-Tier Cascade',
      bindingConstraint: 'economics_mid',
      localMonthlyUsd,
      localZeroOpsUsd,
      cascadeMonthlyUsd,
      geminiMonthlyUsd,
      gpt4oMiniMonthlyUsd,
      gpt54MiniMonthlyUsd,
      daemonUtilizationPct,
      estimatedLatencyS,
      deltaVsGeminiUsd,
    }
  }

  return {
    verdict: 'NO-GO',
    recommendedArchitecture: 'n8n + Cloud API',
    bindingConstraint: 'economics_cloud',
    localMonthlyUsd,
    localZeroOpsUsd,
    cascadeMonthlyUsd,
    geminiMonthlyUsd,
    gpt4oMiniMonthlyUsd,
    gpt54MiniMonthlyUsd,
    daemonUtilizationPct,
    estimatedLatencyS,
    deltaVsGeminiUsd,
  }
}
