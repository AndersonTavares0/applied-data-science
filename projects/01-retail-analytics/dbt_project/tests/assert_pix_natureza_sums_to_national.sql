-- Singular test: monthly totals summed across `natureza` in
-- `mart_pix_monthly_flows` must match `stg_pix_transactions` totals within 0.01.

with flow_totals as (

    select
        anomes,
        coalesce(sum(transaction_count), 0)     as total_count,
        coalesce(sum(transaction_value_brl), 0) as total_value
    from {{ ref('mart_pix_monthly_flows') }}
    group by anomes

),

national_totals as (

    select
        anomes,
        coalesce(sum(quantidade), 0) as total_count,
        coalesce(sum(valor), 0)      as total_value
    from {{ ref('stg_pix_transactions') }}
    group by anomes

)

select
    coalesce(f.anomes, n.anomes) as anomes,
    f.total_count                as flow_count,
    n.total_count                as national_count,
    f.total_value                as flow_value,
    n.total_value                as national_value
from flow_totals f
full outer join national_totals n
    on f.anomes = n.anomes
where abs(coalesce(f.total_count, 0) - coalesce(n.total_count, 0)) > 0.01
   or abs(coalesce(f.total_value, 0) - coalesce(n.total_value, 0)) > 0.01
