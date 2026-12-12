import type { ChartCopy, Lang } from '../../../content/types'
import { CvmResultsTable, CvmSensitivityTable, CvmDifferencePlate } from '../CvmCharts'

interface BundleProps {
  lang: Lang
  copy: Record<string, ChartCopy>
  sourceLabel: string
  part: 1 | 2
}

export default function CvmCharts({ lang, copy, sourceLabel, part }: BundleProps) {
  const props = (key: string) => ({ lang, copy: copy[key], sourceLabel })
  return part === 1 ? (
    <>
      <CvmResultsTable {...props('results')} />
      <CvmDifferencePlate {...props('differences')} />
    </>
  ) : (
    <CvmSensitivityTable {...props('sensitivities')} />
  )
}
