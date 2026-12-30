-- Monthly municipality-level Pix statistics from BCB TransacoesPixPorMunicipio.
-- All raw columns are TEXT; every cast goes through macros/safe_cast.sql.
-- Rows with an empty `municipio_ibge` represent BCB's unclassified (`N/D`)
-- bucket and are kept with `is_unclassified_municipality = true` so national
-- reconciliation accounts for every transaction.

with source as (

    select * from {{ source('pix_raw', 'pix_municipality') }}

),

renamed as (

    select
        trim(anomes) || '|' || coalesce(nullif(trim(municipio_ibge), ''), 'ND') as pix_muni_key,

        {{ safe_integer('anomes') }}                     as anomes,
        to_date(nullif(trim(anomes), ''), 'YYYYMM')      as year_month,

        nullif(trim(municipio_ibge), '')                 as municipio_ibge,
        nullif(trim(municipio), '')                      as municipio,
        nullif(trim(estado_ibge), '')                    as estado_ibge,
        nullif(trim(estado), '')                         as estado,
        nullif(trim(sigla_regiao), '')                   as sigla_regiao,
        nullif(trim(regiao), '')                         as regiao,

        {{ safe_numeric('vl_pagadorpf', 18, 2) }}        as vl_pagadorpf,
        {{ safe_bigint('qt_pagadorpf') }}                as qt_pagadorpf,
        {{ safe_numeric('vl_pagadorpj', 18, 2) }}        as vl_pagadorpj,
        {{ safe_bigint('qt_pagadorpj') }}                as qt_pagadorpj,
        {{ safe_numeric('vl_recebedorpf', 18, 2) }}      as vl_recebedorpf,
        {{ safe_bigint('qt_recebedorpf') }}              as qt_recebedorpf,
        {{ safe_numeric('vl_recebedorpj', 18, 2) }}      as vl_recebedorpj,
        {{ safe_bigint('qt_recebedorpj') }}              as qt_recebedorpj,

        {{ safe_bigint('qt_pes_pagadorpf') }}            as qt_pes_pagadorpf,
        {{ safe_bigint('qt_pes_pagadorpj') }}            as qt_pes_pagadorpj,
        {{ safe_bigint('qt_pes_recebedorpf') }}          as qt_pes_recebedorpf,
        {{ safe_bigint('qt_pes_recebedorpj') }}          as qt_pes_recebedorpj,

        nullif(trim(municipio_ibge), '') is null         as is_unclassified_municipality

    from source

)

select * from renamed
