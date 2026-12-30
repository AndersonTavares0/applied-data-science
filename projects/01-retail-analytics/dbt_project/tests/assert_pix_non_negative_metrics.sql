-- Singular test: Pix transaction counts, BRL values, and average tickets
-- must never be negative in either mart.

select
    'mart_pix_monthly_flows' as model_name,
    flow_month_key           as row_key
from {{ ref('mart_pix_monthly_flows') }}
where transaction_count < 0
   or transaction_value_brl < 0
   or avg_ticket_brl < 0

union all

select
    'mart_pix_municipality_concentration' as model_name,
    pix_muni_key                          as row_key
from {{ ref('mart_pix_municipality_concentration') }}
where payer_count < 0
   or payer_value_brl < 0
   or receiver_count < 0
   or receiver_value_brl < 0
