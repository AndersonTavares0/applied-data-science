-- Monthly IPCA, percent change on the previous month. `data` is 'DD/MM/YYYY' (always day 1).
select
    to_date(nullif(trim(data), ''), 'DD/MM/YYYY')   as reference_month,
    {{ safe_numeric('valor', 12, 4) }}              as ipca_pct
from {{ source('focus_raw', 'sgs_433') }}
