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
  edgeNodes: number
  cascadeNodes: number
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
 * and mirrored from slm_viability/tco.py (GTX 1050 Ti 4096 MiB, tariffs as of
 * 2026-12-30). Multi-node scaling above the single-node 70% daemon ceiling
 * uses the same physical capacity (472.0M = 330.4M / 0.70) and 0.5x ops
 * amortization per additional node as the Python engine.
 */
const CAPEX_USD = 270.0
const AMORTIZATION_MONTHS = 36
const IDLE_WATTS = 40.0
const LOAD_WATTS = 135.0
const HOURS_PER_MONTH = 720.0
const ELECTRICITY_USD_PER_KWH = 0.19
const INPUT_TOKENS_PER_TICKET = 1200.0
const OUTPUT_TOKENS_PER_TICKET = 250.0
const TOTAL_TOKENS_PER_TICKET = INPUT_TOKENS_PER_TICKET + OUTPUT_TOKENS_PER_TICKET
const INPUT_SHARE = INPUT_TOKENS_PER_TICKET / TOTAL_TOKENS_PER_TICKET

const blendedApiRate = (inputUsdPer1m: number, outputUsdPer1m: number): number =>
  INPUT_SHARE * inputUsdPer1m + (1 - INPUT_SHARE) * outputUsdPer1m

export const SLM_CONSTANTS = {
  capexUsd: CAPEX_USD,
  amortizationMonths: AMORTIZATION_MONTHS,
  capexMonthlyUsd: CAPEX_USD / AMORTIZATION_MONTHS,
  idleWatts: IDLE_WATTS,
  loadWatts: LOAD_WATTS,
  hoursPerMonth: HOURS_PER_MONTH,
  electricityUsdPerKwh: ELECTRICITY_USD_PER_KWH,
  idlePowerMonthlyUsd: (IDLE_WATTS * HOURS_PER_MONTH * ELECTRICITY_USD_PER_KWH) / 1000,
  opsRateUsdPerHr: 17.5,
  opsHoursPerMonthBase: 4.0,
  multiNodeOpsAmortization: 0.5,
  daemonCeilingMTokens: 330.4,
  utilizationCap: 0.7,
  physicalCapacityMTokens: 330.4 / 0.7,
  inputShare: INPUT_SHARE,
  cloudApis: {
    geminiFlashLite: { inputUsdPer1m: 0.1, outputUsdPer1m: 0.4 },
    gpt4oMini: { inputUsdPer1m: 0.15, outputUsdPer1m: 0.6 },
    gpt54Mini: { inputUsdPer1m: 0.75, outputUsdPer1m: 4.5 },
  },
  blendedGeminiPerMUsd: blendedApiRate(0.1, 0.4),
  blendedGpt4oMiniPerMUsd: blendedApiRate(0.15, 0.6),
  blendedGpt54MiniPerMUsd: blendedApiRate(0.75, 4.5),
  serviceTimeS: 7.9626,
  cascadeLocalShare: 0.8,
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

const round2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100

interface LocalEdgeCost {
  nodes: number
  capexMonthlyUsd: number
  powerMonthlyUsd: number
  opsMonthlyUsd: number
  totalMonthlyUsd: number
  utilization: number
}

/** Mirror of tco.local_edge_monthly_usd (multi-node scaling above daemon ceiling). */
function localEdgeMonthly(volumeM: number, opsHoursPerMonth: number): LocalEdgeCost {
  const nodes = Math.max(1, Math.ceil(volumeM / SLM_CONSTANTS.daemonCeilingMTokens))
  const fullCap = SLM_CONSTANTS.daemonCeilingMTokens / SLM_CONSTANTS.utilizationCap
  const capexMonthly = SLM_CONSTANTS.capexMonthlyUsd * nodes
  const utilization = Math.min(1, Math.max(0, volumeM / nodes / fullCap))
  const idlePowerMonthly =
    nodes *
    ((SLM_CONSTANTS.idleWatts * SLM_CONSTANTS.hoursPerMonth) / 1000) *
    SLM_CONSTANTS.electricityUsdPerKwh
  const activePowerMonthly =
    nodes *
    (SLM_CONSTANTS.loadWatts - SLM_CONSTANTS.idleWatts) *
    utilization *
    (SLM_CONSTANTS.hoursPerMonth / 1000) *
    SLM_CONSTANTS.electricityUsdPerKwh
  const powerMonthly = idlePowerMonthly + activePowerMonthly
  const opsScale = 1 + SLM_CONSTANTS.multiNodeOpsAmortization * (nodes - 1)
  const opsMonthly = opsHoursPerMonth * opsScale * SLM_CONSTANTS.opsRateUsdPerHr
  const totalMonthly = capexMonthly + powerMonthly + opsMonthly

  return {
    nodes,
    capexMonthlyUsd: round2(capexMonthly),
    powerMonthlyUsd: round2(powerMonthly),
    opsMonthlyUsd: round2(opsMonthly),
    totalMonthlyUsd: round2(totalMonthly),
    utilization: Math.round(utilization * 10000) / 10000,
  }
}

/**
 * Pure deterministic evaluator for the interactive "Cloud Wins Unless..."
 * simulator. Reproduces the ADR 0017 / p09 TCO and queueing boundaries,
 * including multi-node local/cascade scaling above the 330.4M single-node
 * daemon ceiling.
 */
export function evaluateSlmDecision(input: SlmSimulatorInput): SlmSimulatorResult {
  const volume = Math.max(5, Math.min(500, input.volumeMTokens))
  const users = Math.max(1, Math.min(50, Math.round(input.concurrentUsers)))
  const opsHours = Math.max(0, Math.min(20, input.opsHoursPerMonth))

  const localEdge = localEdgeMonthly(volume, opsHours)
  const localZeroOps = localEdgeMonthly(volume, 0)
  const localMonthlyUsd = localEdge.totalMonthlyUsd
  const localZeroOpsUsd = localZeroOps.totalMonthlyUsd
  const edgeNodes = localEdge.nodes

  const geminiMonthlyUsd = round2(volume * SLM_CONSTANTS.blendedGeminiPerMUsd)
  const gpt4oMiniMonthlyUsd = round2(volume * SLM_CONSTANTS.blendedGpt4oMiniPerMUsd)
  const gpt54MiniMonthlyUsd = round2(volume * SLM_CONSTANTS.blendedGpt54MiniPerMUsd)

  const cascadeLocalVolume = SLM_CONSTANTS.cascadeLocalShare * volume
  const cascadeCloudVolume = SLM_CONSTANTS.cascadeCloudShare * volume
  const cascadeEdge = localEdgeMonthly(cascadeLocalVolume, opsHours)
  const cascadeEscalationUsd = cascadeCloudVolume * SLM_CONSTANTS.blendedGeminiPerMUsd
  const cascadeMonthlyUsd = round2(cascadeEdge.totalMonthlyUsd + cascadeEscalationUsd)
  const cascadeNodes = cascadeEdge.nodes

  const daemonUtilizationPct = round2(localEdge.utilization * 100)
  const estimatedLatencyS = round2(SLM_CONSTANTS.serviceTimeS * users)
  const deltaVsGeminiUsd = round2(localMonthlyUsd - geminiMonthlyUsd)

  const base = {
    localMonthlyUsd,
    localZeroOpsUsd,
    cascadeMonthlyUsd,
    geminiMonthlyUsd,
    gpt4oMiniMonthlyUsd,
    gpt54MiniMonthlyUsd,
    edgeNodes,
    cascadeNodes,
    daemonUtilizationPct,
    estimatedLatencyS,
    deltaVsGeminiUsd,
  }

  // 1. Concurrency / interactive chatbot SLA cliff overrides everything on 4 GB GDDR5.
  if (users >= 5) {
    return {
      verdict: 'NO-GO',
      recommendedArchitecture: 'No-Go Chatbot',
      bindingConstraint: 'concurrency',
      ...base,
    }
  }

  // 2. Strict air-gap / LGPD zero-egress bans cloud APIs.
  if (input.airGapLgpd) {
    const exceedsCapacity = volume > SLM_CONSTANTS.daemonCeilingMTokens
    return {
      verdict: exceedsCapacity ? 'CONDITIONAL' : 'GO',
      recommendedArchitecture: 'Local Edge SLM',
      bindingConstraint: exceedsCapacity ? 'capacity_airgap' : 'airgap',
      ...base,
    }
  }

  // 3. Cloud APIs permitted: check single-GPU capacity ceiling first.
  if (volume > SLM_CONSTANTS.daemonCeilingMTokens) {
    return {
      verdict: 'CONDITIONAL',
      recommendedArchitecture: '2-Tier Cascade',
      bindingConstraint: 'capacity_cloud',
      ...base,
    }
  }

  // 4. Within single-GPU capacity: pure economic comparison.
  if (localMonthlyUsd <= geminiMonthlyUsd) {
    return {
      verdict: 'GO',
      recommendedArchitecture: 'Local Edge SLM',
      bindingConstraint: 'economics_local',
      ...base,
    }
  }

  if (
    localMonthlyUsd <= gpt4oMiniMonthlyUsd ||
    (localMonthlyUsd <= gpt54MiniMonthlyUsd && volume >= 60)
  ) {
    return {
      verdict: 'CONDITIONAL',
      recommendedArchitecture: '2-Tier Cascade',
      bindingConstraint: 'economics_mid',
      ...base,
    }
  }

  return {
    verdict: 'NO-GO',
    recommendedArchitecture: 'n8n + Cloud API',
    bindingConstraint: 'economics_cloud',
    ...base,
  }
}
