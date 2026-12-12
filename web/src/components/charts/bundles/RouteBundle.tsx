import type { ChartCopy, Lang } from '../../../content/types'
import { DestinationEpisodePlate, QuarterlyLanePlate, SameSellerGapPlate } from '../RouteCharts'

interface BundleProps {
  lang: Lang
  copy: Record<string, ChartCopy>
  sourceLabel: string
  part: 1 | 2
}

export default function RouteCharts({ lang, copy, sourceLabel, part }: BundleProps) {
  const props = (key: string) => ({ lang, copy: copy[key], sourceLabel })
  return part === 1 ? (
    <>
      <QuarterlyLanePlate {...props('quarterly')} />
      <SameSellerGapPlate {...props('gap')} />
    </>
  ) : (
    <DestinationEpisodePlate {...props('destinations')} />
  )
}
