import type { ChartCopy, Lang } from '../../../content/types'
import { ErrorByYearPlate, ScorecardTable, SensitivityTable } from '../FocusCharts'

interface BundleProps {
  lang: Lang
  copy: Record<string, ChartCopy>
  sourceLabel: string
  part: 1 | 2
}

export default function FocusCharts({ lang, copy, sourceLabel, part }: BundleProps) {
  const props = (key: string) => ({ lang, copy: copy[key], sourceLabel })
  return part === 1 ? (
    <>
      <ScorecardTable {...props('scorecard')} />
      <SensitivityTable {...props('sensitivities')} />
    </>
  ) : (
    <ErrorByYearPlate {...props('errors')} />
  )
}
