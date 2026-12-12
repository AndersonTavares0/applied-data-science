import type { ChartCopy, Lang } from '../../../content/types'
import { ErrorByYearPlate, PlaceholderBanner, ScorecardTable } from '../FocusCharts'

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
      <PlaceholderBanner lang={lang} />
      <ScorecardTable {...props('scorecard')} />
    </>
  ) : (
    <>
      <PlaceholderBanner lang={lang} />
      <ErrorByYearPlate {...props('errors')} />
    </>
  )
}
