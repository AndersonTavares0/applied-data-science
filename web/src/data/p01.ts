import p01Json from './p01.json'

export interface P01Data {
  totals: {
    revenue_brl: number
    orders: number
    customers: number
    avg_order_value_brl: number
    freight_brl: number
    freight_share_pct: number
  }
  deliverySummary: {
    late_orders: number
    delivered_orders: number
    late_pct: number
    late_review: number
    on_time_review: number
    avg_days_early: number
  }
  repeatSummary: {
    customers: number
    one_order_customers: number
    repeat_customers: number
    one_order_pct: number
    repeat_pct: number
    revenue_brl: number
    one_order_revenue_brl: number
    one_order_revenue_pct: number
  }
  revenueMonthly: {
    month: string
    orders: number
    active_customers: number
    revenue_brl: number
    freight_brl: number
    avg_order_value_brl: number
  }[]
  categories: {
    category: string
    orders: number
    items: number
    revenue_brl: number
    avg_item_price_brl: number
  }[]
  deliveryBuckets: {
    delivery_bucket: string
    bucket_order: number
    orders: number
    pct_of_orders: number
    reviewed_orders: number
    avg_review_score: number
    pct_review_score_le2: number
    avg_delivery_days: number | null
  }[]
  states: {
    customer_state: string
    delivered_orders: number
    late_orders: number
    late_pct: number
    avg_delivery_days: number
    avg_review_score: number
  }[]
  lanes: {
    lane: string
    seller_state: string
    customer_state: string
    is_intrastate: boolean
    delivered_orders: number
    late_orders: number
    late_pct: number
    avg_handling_days: number
    avg_transit_days: number
    avg_delivery_days: number
    p50_delivery_days: number
    p90_delivery_days: number
    promised_days: number
    avg_days_late_when_late: number | null
    orders_over_2w_late: number
    late_pct_if_promise_plus3: number
    late_pct_if_promise_plus7: number
  }[]
  cohort: {
    month_offset: number
    cohorts: number
    eligible_customers: number
    active_customers: number
    retention_pct: number
  }[]
  repeatDistribution: { frequency: number; customers: number }[]
  rfm: {
    rfm_segment: string
    customers: number
    share_pct: number
    avg_spend_brl: number
    avg_recency_days: number
  }[]
  orderStatus: {
    order_status: string
    orders: number
    revenue_brl: number
    share_pct: number
  }[]
}

export const p01 = p01Json as unknown as P01Data

export const p01Derived = {
  // The committed chart excludes the launch and partial edge months; the API
  // keeps them so the exclusion is auditable rather than baked into the export.
  revenue: p01.revenueMonthly.filter((row) => {
    const month = row.month.slice(0, 7)
    return month >= '2016-10' && month <= '2018-08'
  }),
  excludedOrders: p01.revenueMonthly
    .filter((row) => {
      const month = row.month.slice(0, 7)
      return month < '2016-10' || month > '2018-08'
    })
    .reduce((sum, row) => sum + row.orders, 0),
  topCategories: p01.categories.slice(0, 12),
  categoryTotal: p01.categories.reduce((sum, row) => sum + row.revenue_brl, 0),
  topCategoryShare:
    (p01.categories.slice(0, 12).reduce((sum, row) => sum + row.revenue_brl, 0) /
      p01.categories.reduce((sum, row) => sum + row.revenue_brl, 0)) *
    100,
  // Twelve worst lanes for readability, plus every same-state lane with
  // volume: the comparison is the point, and dropping it would lose it.
  lanes: [
    ...p01.lanes.slice(0, 12),
    ...p01.lanes.filter((row) => row.is_intrastate && row.delivered_orders >= 250),
  ]
    .filter((row, index, all) => all.findIndex((x) => x.lane === row.lane) === index)
    .sort((a, b) => b.late_pct - a.late_pct),
  cohort: p01.cohort.filter((row) => row.month_offset >= 1 && row.month_offset <= 12),
  repeat: [1, 2, 3, 4].map((frequency) => ({
    frequency,
    customers:
      p01.repeatDistribution.find((row) => row.frequency === frequency)?.customers ?? 0,
  })).concat({
    frequency: 5,
    customers: p01.repeatDistribution
      .filter((row) => row.frequency >= 5)
      .reduce((sum, row) => sum + row.customers, 0),
  }),
}
