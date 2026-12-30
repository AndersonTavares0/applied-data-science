-- Monthly reconciliation between national Pix statistics (`stg_pix_transactions`)
-- and municipality-level Pix statistics (`stg_pix_municipality`).
-- Grain: year_month (PK: anomes).
-- Exposes government-payer flows (`G2P`, `G2B`, or `pag_pfpj = 'G'`) and the
-- unclassified (`N/D`) municipality bucket alongside raw and percentage residuals
-- to support decision 0015 Gate 2.

with national_monthly as (

    select
        anomes,
        year_month,
        coalesce(sum(quantidade), 0) as national_count,
        coalesce(sum(valor), 0)      as national_value_brl,
        coalesce(
            sum(case when natureza in ('G2P', 'G2B') or pag_pfpj = 'G' then quantidade else 0 end),
            0
        ) as gov_payer_count,
        coalesce(
            sum(case when natureza in ('G2P', 'G2B') or pag_pfpj = 'G' then valor else 0 end),
            0
        ) as gov_payer_value_brl
    from {{ ref('stg_pix_transactions') }}
    group by anomes, year_month

),

municipality_monthly as (

    select
        anomes,
        year_month,
        coalesce(sum(coalesce(qt_pagadorpf, 0) + coalesce(qt_pagadorpj, 0)), 0)     as muni_payer_count,
        coalesce(sum(coalesce(vl_pagadorpf, 0) + coalesce(vl_pagadorpj, 0)), 0)     as muni_payer_value_brl,
        coalesce(sum(coalesce(qt_recebedorpf, 0) + coalesce(qt_recebedorpj, 0)), 0) as muni_receiver_count,
        coalesce(sum(coalesce(vl_recebedorpf, 0) + coalesce(vl_recebedorpj, 0)), 0) as muni_receiver_value_brl,
        coalesce(
            sum(
                case
                    when is_unclassified_municipality
                    then coalesce(qt_pagadorpf, 0) + coalesce(qt_pagadorpj, 0)
                    else 0
                end
            ),
            0
        ) as nd_payer_count,
        coalesce(
            sum(
                case
                    when is_unclassified_municipality
                    then coalesce(vl_pagadorpf, 0) + coalesce(vl_pagadorpj, 0)
                    else 0
                end
            ),
            0
        ) as nd_payer_value_brl
    from {{ ref('stg_pix_municipality') }}
    group by anomes, year_month

),

joined as (

    select
        coalesce(n.anomes, m.anomes)                as anomes,
        coalesce(n.year_month, m.year_month)        as year_month,
        coalesce(n.national_count, 0)               as national_count,
        coalesce(n.national_value_brl, 0)           as national_value_brl,
        coalesce(n.gov_payer_count, 0)              as gov_payer_count,
        coalesce(n.gov_payer_value_brl, 0)          as gov_payer_value_brl,
        coalesce(m.muni_payer_count, 0)             as muni_payer_count,
        coalesce(m.muni_payer_value_brl, 0)         as muni_payer_value_brl,
        coalesce(m.muni_receiver_count, 0)          as muni_receiver_count,
        coalesce(m.muni_receiver_value_brl, 0)      as muni_receiver_value_brl,
        coalesce(m.nd_payer_count, 0)               as nd_payer_count,
        coalesce(m.nd_payer_value_brl, 0)           as nd_payer_value_brl
    from national_monthly n
    full outer join municipality_monthly m
        on n.anomes = m.anomes

)

select
    anomes,
    year_month,
    national_count,
    national_value_brl,
    gov_payer_count,
    gov_payer_value_brl,
    muni_payer_count,
    muni_payer_value_brl,
    muni_receiver_count,
    muni_receiver_value_brl,
    nd_payer_count,
    nd_payer_value_brl,
    muni_payer_count - national_count as payer_count_residual,
    round(
        100.0 * (muni_payer_count - national_count) / nullif(national_count, 0),
        4
    ) as payer_count_residual_pct,
    muni_payer_value_brl - national_value_brl as payer_value_residual,
    round(
        100.0 * (muni_payer_value_brl - national_value_brl) / nullif(national_value_brl, 0),
        4
    ) as payer_value_residual_pct
from joined
