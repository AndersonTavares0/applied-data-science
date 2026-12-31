export const chartColors = {
  onTime: 'var(--chart-on-time)',
  late: 'var(--chart-late)',
  nonDelivery: 'var(--chart-non-delivery)',
  alt: 'var(--chart-alt)',
  ref: 'var(--chart-ref)',
  accentMark: 'var(--chart-accent)',
  brand: 'var(--brand)',
  accent: 'var(--accent)',
  grid: 'var(--grid)',
  rule: 'var(--rule)',
  muted: 'var(--muted)',
  surface: 'var(--surface)',
  ink: 'var(--ink)',
}

/**
 * One colour per lane on every page: São Paulo to Rio is the lane the lateness sits on,
 * São Paulo to São Paulo is its baseline. The label always names the lane as well.
 */
export const laneColors = {
  spRj: chartColors.late,
  spSp: chartColors.onTime,
}

export const tooltipStyle = {
  backgroundColor: 'var(--surface)',
  border: '1px solid var(--rule)',
  borderRadius: '0.5rem',
  boxShadow: '0 8px 24px -16px rgb(15 23 42 / 0.35)',
  color: 'var(--ink)',
  fontSize: '12px',
  fontFamily: "'Familjen Grotesk Variable', 'Familjen Fallback', system-ui, sans-serif",
  padding: '8px 10px',
}

export const tooltipItemStyle = { color: 'var(--ink)' }
export const tooltipLabelStyle = {
  color: 'var(--ink-soft)',
  fontWeight: 600,
  marginBottom: '2px',
}

export const axisTick = { fill: 'var(--muted)', fontSize: 12 }
export const axisTickSmall = { fill: 'var(--muted)', fontSize: 11 }
