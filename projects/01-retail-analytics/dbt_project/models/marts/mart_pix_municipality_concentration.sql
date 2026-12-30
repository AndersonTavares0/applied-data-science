-- Monthly municipality-level Pix payer and receiver totals, shares, and rank.
-- Grain: year_month x municipio_ibge (PK: pix_muni_key).
-- Includes the unclassified (`N/D`) bucket flagged by `is_unclassified_municipality`
-- so shares sum to 100% of reported municipal totals without silent drops.

with muni_totals as (

    select
        pix_muni_key,
        anomes,
        year_month,
        municipio_ibge,
        municipio,
        estado,
        sigla_regiao,
        regiao,
        is_unclassified_municipality,
        coalesce(qt_pagadorpf, 0) + coalesce(qt_pagadorpj, 0)     as payer_count,
        coalesce(vl_pagadorpf, 0) + coalesce(vl_pagadorpj, 0)     as payer_value_brl,
        coalesce(qt_recebedorpf, 0) + coalesce(qt_recebedorpj, 0) as receiver_count,
        coalesce(vl_recebedorpf, 0) + coalesce(vl_recebedorpj, 0) as receiver_value_brl
    from {{ ref('stg_pix_municipality') }}

)

select
    pix_muni_key,
    anomes,
    year_month,
    municipio_ibge,
    municipio,
    estado,
    sigla_regiao,
    regiao,
    is_unclassified_municipality,
    payer_count,
    payer_value_brl,
    receiver_count,
    receiver_value_brl,
    round(
        100.0 * payer_value_brl / nullif(sum(payer_value_brl) over (partition by anomes), 0),
        6
    ) as payer_value_share_pct,
    round(
        100.0 * payer_count / nullif(sum(payer_count) over (partition by anomes), 0),
        6
    ) as payer_count_share_pct,
    row_number() over (
        partition by anomes
        order by payer_value_brl desc, pix_muni_key asc
    ) as payer_value_rank
from muni_totals
