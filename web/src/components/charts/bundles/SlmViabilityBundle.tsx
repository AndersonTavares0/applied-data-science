import type { ChartCopy, Lang } from '../../../content/types'
import {
  ArchitectureComparisonTable,
  CloudWinsSimulator,
  ParetoFrontierChart,
  ScenarioMatrixTable,
  TcoSensitivityChart,
} from '../SlmViabilityCharts'

interface BundleProps {
  lang: Lang
  copy: Record<string, ChartCopy>
  sourceLabel: string
  part: 1 | 2
}

export default function SlmViabilityCharts({ lang, copy, sourceLabel, part }: BundleProps) {
  const props = (key: string) => ({ lang, copy: copy[key], sourceLabel })
  return part === 1 ? (
    <ParetoFrontierChart {...props('pareto')} />
  ) : (
    <>
      <TcoSensitivityChart {...props('tco')} />
      <CloudWinsSimulator {...props('simulator')} />
      <ArchitectureComparisonTable {...props('architectures')} />
      <ScenarioMatrixTable {...props('scenarios')} />
    </>
  )
}
