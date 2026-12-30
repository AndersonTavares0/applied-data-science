import p09Json from '../data/p09.json'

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

export type CloudKey =
  | 'gemini-2.5-flash-lite'
  | 'claude-haiku-5-5'
  | 'gpt-4o-mini'
  | 'gpt-5.4-mini'

export interface SlmSimulatorResult {
  verdict: DecisionVerdict
  recommendedArchitecture: RecommendedArchitecture
  bindingConstraint: BindingConstraintKey
  localMonthlyUsd: number
  localZeroOpsUsd: number
  cascadeMonthlyUsd: number
  cascadeEscalationUsd: number
  geminiMonthlyUsd: number
  claudeHaikuMonthlyUsd: number
  gpt4oMiniMonthlyUsd: number
  gpt54MiniMonthlyUsd: number
  cheapestCloudName: string
  cheapestCloudMonthlyUsd: number
  edgeNodes: number
  cascadeNodes: number
  daemonUtilizationPct: number
  /** Batch / single-slot deterministic service time for one VarejoSul ticket. */
  batchServiceTimeS: number
  /** Deterministic service_time * concurrent_users approximation (not a p95). */
  interactiveLatencyS: number
  /** Backwards-compatible alias for interactiveLatencyS. */
  estimatedLatencyS: number
  interactiveSlaS: number
  meetsInteractiveSla: boolean
  latencyMethod: string
  deltaVsGeminiUsd: number
  cascadeDeltaVsGeminiUsd: number
  localDeltaVsCheapestCloudUsd: number
  cascadeDeltaVsCheapestCloudUsd: number
  localBelowCheapestCloud: boolean
  cascadeBelowCheapestCloud: boolean
}

export interface SlmSimulatorPreset {
  id: 'varejosul' | 'airgap' | 'scale'
  label: { en: string; pt: string }
  input: SlmSimulatorInput
}

interface SimulatorAssumptions {
  capex_usd: number
  amortization_months: number
  idle_watts: number
  load_watts: number
  hours_per_month: number
  electricity_usd_per_kwh: number
  ops_rate_usd_per_hr: number
  ops_hours_per_month_base: number
  multi_node_ops_amortization: number
  daemon_ceiling_m_tokens: number
  physical_capacity_100pct_m_tokens: number
  utilization_cap: number
  input_share: number
  output_share: number
  cascade_local_share: number
  cascade_cloud_model: CloudKey
  service_time_s_knee: number
  interactive_sla_s: number
  cloud_blended_usd_per_1m: Record<CloudKey, number>
  cloud_raw_usd_per_1m: Record<
    CloudKey,
    {
      input_usd_per_1m: number
      output_usd_per_1m: number
      batch_discount: number
      zdr_prompt_caching_discount: number
      batch_zdr: boolean
    }
  >
  business_case: {
    input_tokens_per_ticket: number
    output_tokens_per_ticket: number
    monthly_total_tokens_m: number
  }
}

/**
 * Economic & capacity constants are loaded from the committed p09.json export
 * (generated from Python tco.py / tariffs_2026.json), never duplicated here.
 */
const A = (p09Json as unknown as { simulator_assumptions: SimulatorAssumptions })
  .simulator_assumptions

const CAPEX_USD = A.capex_usd
const AMORTIZATION_MONTHS = A.amortization_months
const IDLE_WATTS = A.idle_watts
const LOAD_WATTS = A.load_watts
const HOURS_PER_MONTH = A.hours_per_month
const ELECTRICITY_USD_PER_KWH = A.electricity_usd_per_kwh

export const SLM_CONSTANTS = {
  capexUsd: CAPEX_USD,
  amortizationMonths: AMORTIZATION_MONTHS,
  capexMonthlyUsd: CAPEX_USD / AMORTIZATION_MONTHS,
  idleWatts: IDLE_WATTS,
  loadWatts: LOAD_WATTS,
  hoursPerMonth: HOURS_PER_MONTH,
  electricityUsdPerKwh: ELECTRICITY_USD_PER_KWH,
  idlePowerMonthlyUsd: (IDLE_WATTS * HOURS_PER_MONTH * ELECTRICITY_USD_PER_KWH) / 1000,
  opsRateUsdPerHr: A.ops_rate_usd_per_hr,
  opsHoursPerMonthBase: A.ops_hours_per_month_base,
  multiNodeOpsAmortization: A.multi_node_ops_amortization,
  daemonCeilingMTokens: A.daemon_ceiling_m_tokens,
  utilizationCap: A.utilization_cap,
  physicalCapacityMTokens: A.physical_capacity_100pct_m_tokens,
  inputShare: A.input_share,
  outputShare: A.output_share,
  cloudBlendedUsdPerM: A.cloud_blended_usd_per_1m,
  cloudApis: {
    geminiFlashLite: {
      inputUsdPer1m: A.cloud_blended_usd_per_1m['gemini-2.5-flash-lite'],
      outputUsdPer1m: A.cloud_blended_usd_per_1m['gemini-2.5-flash-lite'],
    },
    claudeHaiku55: {
      inputUsdPer1m: A.cloud_blended_usd_per_1m['claude-haiku-5-5'],
      outputUsdPer1m: A.cloud_blended_usd_per_1m['claude-haiku-5-5'],
    },
    gpt4oMini: {
      inputUsdPer1m: A.cloud_blended_usd_per_1m['gpt-4o-mini'],
      outputUsdPer1m: A.cloud_blended_usd_per_1m['gpt-4o-mini'],
    },
    gpt54Mini: {
      inputUsdPer1m: A.cloud_blended_usd_per_1m['gpt-5.4-mini'],
      outputUsdPer1m: A.cloud_blended_usd_per_1m['gpt-5.4-mini'],
    },
  },
  blendedGeminiPerMUsd: A.cloud_blended_usd_per_1m['gemini-2.5-flash-lite'],
  blendedClaudeHaikuPerMUsd: A.cloud_blended_usd_per_1m['claude-haiku-5-5'],
  blendedGpt4oMiniPerMUsd: A.cloud_blended_usd_per_1m['gpt-4o-mini'],
  blendedGpt54MiniPerMUsd: A.cloud_blended_usd_per_1m['gpt-5.4-mini'],
  serviceTimeS: A.service_time_s_knee,
  interactiveSlaS: A.interactive_sla_s,
  cascadeLocalShare: A.cascade_local_share,
  cascadeCloudShare: 1 - A.cascade_local_share,
  cascadeCloudModel: A.cascade_cloud_model,
  inputTokensPerTicket: A.business_case.input_tokens_per_ticket,
  outputTokensPerTicket: A.business_case.output_tokens_per_ticket,
  baseVolumeMTokens: A.business_case.monthly_total_tokens_m,
} as const

export const SLM_PRESETS: SlmSimulatorPreset[] = [
  {
    id: 'varejosul',
    label: { en: 'VarejoSul Ops (21.75M)', pt: 'VarejoSul Ops (21,75M)' },
    input: {
      volumeMTokens: A.business_case.monthly_total_tokens_m,
      concurrentUsers: 1,
      opsHoursPerMonth: A.ops_hours_per_month_base,
      airGapLgpd: false,
    },
  },
  {
    id: 'airgap',
    label: { en: 'Air-Gap LGPD (30M)', pt: 'Air-Gap LGPD (30M)' },
    input: {
      volumeMTokens: 30,
      concurrentUsers: 1,
      opsHoursPerMonth: A.ops_hours_per_month_base,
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
  const fullCap = SLM_CONSTANTS.physicalCapacityMTokens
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
 * simulator. Mirrors ADR 0017/0018 and tco.py, including multi-node scaling
 * above the 330.4M single-node daemon ceiling. Cloud APIs always compete on
 * their cheapest blended rate; local edge or cascade is recommended only when
 * it is cheaper (or air-gap forces local).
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
  const claudeHaikuMonthlyUsd = round2(volume * SLM_CONSTANTS.blendedClaudeHaikuPerMUsd)
  const gpt4oMiniMonthlyUsd = round2(volume * SLM_CONSTANTS.blendedGpt4oMiniPerMUsd)
  const gpt54MiniMonthlyUsd = round2(volume * SLM_CONSTANTS.blendedGpt54MiniPerMUsd)
  const cloudCosts: Record<CloudKey, number> = {
    'gemini-2.5-flash-lite': geminiMonthlyUsd,
    'claude-haiku-5-5': claudeHaikuMonthlyUsd,
    'gpt-4o-mini': gpt4oMiniMonthlyUsd,
    'gpt-5.4-mini': gpt54MiniMonthlyUsd,
  }
  const cheapestCloudName = (Object.keys(cloudCosts) as CloudKey[]).reduce((best, key) =>
    cloudCosts[key] < cloudCosts[best] ? key : best,
  )
  const cheapestCloudMonthlyUsd = cloudCosts[cheapestCloudName]

  const cascadeLocalVolume = SLM_CONSTANTS.cascadeLocalShare * volume
  const cascadeCloudVolume = SLM_CONSTANTS.cascadeCloudShare * volume
  const cascadeEdge = localEdgeMonthly(cascadeLocalVolume, opsHours)
  const cascadeEscalationUsd = cascadeCloudVolume *
    SLM_CONSTANTS.cloudBlendedUsdPerM[SLM_CONSTANTS.cascadeCloudModel]
  const cascadeMonthlyUsd = round2(cascadeEdge.totalMonthlyUsd + cascadeEscalationUsd)
  const cascadeNodes = cascadeEdge.nodes

  const daemonUtilizationPct = round2(localEdge.utilization * 100)
  const batchServiceTimeS = round2(SLM_CONSTANTS.serviceTimeS)
  const interactiveLatencyS = round2(SLM_CONSTANTS.serviceTimeS * users)
  const deltaVsGeminiUsd = round2(localMonthlyUsd - geminiMonthlyUsd)
  const cascadeDeltaVsGeminiUsd = round2(cascadeMonthlyUsd - geminiMonthlyUsd)
  const localDeltaVsCheapestCloudUsd = round2(localMonthlyUsd - cheapestCloudMonthlyUsd)
  const cascadeDeltaVsCheapestCloudUsd = round2(cascadeMonthlyUsd - cheapestCloudMonthlyUsd)
  const localBelowCheapestCloud = localMonthlyUsd <= cheapestCloudMonthlyUsd
  const cascadeBelowCheapestCloud = cascadeMonthlyUsd <= cheapestCloudMonthlyUsd

  const base = {
    localMonthlyUsd,
    localZeroOpsUsd,
    cascadeMonthlyUsd,
    cascadeEscalationUsd: round2(cascadeEscalationUsd),
    geminiMonthlyUsd,
    claudeHaikuMonthlyUsd,
    gpt4oMiniMonthlyUsd,
    gpt54MiniMonthlyUsd,
    cheapestCloudName,
    cheapestCloudMonthlyUsd,
    edgeNodes,
    cascadeNodes,
    daemonUtilizationPct,
    batchServiceTimeS,
    interactiveLatencyS,
    estimatedLatencyS: interactiveLatencyS,
    interactiveSlaS: SLM_CONSTANTS.interactiveSlaS,
    meetsInteractiveSla: interactiveLatencyS <= SLM_CONSTANTS.interactiveSlaS,
    latencyMethod:
      'deterministic service_time * concurrent_users approximation; no p95/queueing distribution',
    deltaVsGeminiUsd,
    cascadeDeltaVsGeminiUsd,
    localDeltaVsCheapestCloudUsd,
    cascadeDeltaVsCheapestCloudUsd,
    localBelowCheapestCloud,
    cascadeBelowCheapestCloud,
  }

  // 1. Concurrency / interactive chatbot SLA cliff overrides everything on 4 GB.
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

  // 3. Above the single-node daemon ceiling: compare cloud vs multi-node
  // local edge vs 2-tier cascade. Recommend local/cascade only if cheaper.
  if (volume > SLM_CONSTANTS.daemonCeilingMTokens) {
    if (localBelowCheapestCloud && localMonthlyUsd <= cascadeMonthlyUsd) {
      return {
        verdict: 'CONDITIONAL',
        recommendedArchitecture: 'Local Edge SLM',
        bindingConstraint: 'capacity_cloud',
        ...base,
      }
    }
    if (cascadeBelowCheapestCloud && cascadeMonthlyUsd < localMonthlyUsd) {
      return {
        verdict: 'CONDITIONAL',
        recommendedArchitecture: '2-Tier Cascade',
        bindingConstraint: 'capacity_cloud',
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

  // 4. Within single-GPU capacity: cloud is the benchmark. Local edge is GO
  // only if it beats the cheapest cloud API; cascade only if it beats both.
  if (localBelowCheapestCloud) {
    return {
      verdict: 'GO',
      recommendedArchitecture: 'Local Edge SLM',
      bindingConstraint: 'economics_local',
      ...base,
    }
  }

  if (cascadeBelowCheapestCloud && cascadeMonthlyUsd < localMonthlyUsd) {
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
