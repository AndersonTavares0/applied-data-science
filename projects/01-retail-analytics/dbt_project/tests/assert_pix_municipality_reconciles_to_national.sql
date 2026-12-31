-- Singular test (decision 0015 Gate 2): municipality-level Pix payer totals
-- must reconcile to national monthly totals within 5.0% in count and value.
-- Tighten once exact live BCB residuals are measured and documented.

select
    anomes,
    year_month,
    national_count,
    muni_payer_count,
    payer_count_residual_pct,
    national_value_brl,
    muni_payer_value_brl,
    payer_value_residual_pct
from {{ ref('mart_pix_reconciliation') }}
where payer_count_residual_pct is null
   or abs(payer_count_residual_pct) > 5.0
   or payer_value_residual_pct is null
   or abs(payer_value_residual_pct) > 5.0
