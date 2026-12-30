import type { ChartCopy, Lang } from '../../../content/types'
import {
  FaultDrillsTable,
  RebuildTrialsChart,
  StageBreakdownChart,
} from '../ReliabilityCharts'

interface BundleProps {
  lang: Lang
  copy: Record<string, ChartCopy>
  sourceLabel: string
  part: 1 | 2
}

export default function ReliabilityCharts({ lang, copy, sourceLabel, part }: BundleProps) {
  const props = (key: string) => ({ lang, copy: copy[key], sourceLabel })
  return part === 1 ? (
    <>
      <StageBreakdownChart {...props('stages')} />
      <FaultDrillsTable {...props('faults')} />
    </>
  ) : (
    <RebuildTrialsChart {...props('trials')} />
  )
}
