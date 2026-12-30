-- Monthly Pix transaction volume, value, average ticket, and flow shares by
-- `natureza` (P2P, P2B, B2P, B2B, P2G, G2P, B2G, G2B, etc.).
-- Grain: year_month x natureza (PK: flow_month_key).

with monthly_by_natureza as (

    select
        anomes,
        year_month,
        natureza,
        is_partial_launch_month,
        coalesce(sum(quantidade), 0) as transaction_count,
        coalesce(sum(valor), 0)      as transaction_value_brl
    from {{ ref('stg_pix_transactions') }}
    group by
        anomes,
        year_month,
        natureza,
        is_partial_launch_month

)

select
    cast(anomes as text) || '|' || coalesce(natureza, 'UNKNOWN') as flow_month_key,
    anomes,
    year_month,
    natureza,
    is_partial_launch_month,
    transaction_count,
    transaction_value_brl,
    round(
        transaction_value_brl / nullif(transaction_count, 0),
        2
    ) as avg_ticket_brl,
    round(
        100.0 * transaction_count / nullif(sum(transaction_count) over (partition by anomes), 0),
        4
    ) as share_of_count_pct,
    round(
        100.0 * transaction_value_brl / nullif(sum(transaction_value_brl) over (partition by anomes), 0),
        4
    ) as share_of_value_pct
from monthly_by_natureza
