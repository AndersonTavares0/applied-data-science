-- Monthly national Pix transaction breakdown from BCB EstatisticasTransacoesPix.
-- All raw columns are TEXT; every cast goes through macros/safe_cast.sql.
-- Monthly national counts exceed 32-bit integer max (~2.14B), so `quantidade`
-- uses `safe_bigint`. November 2020 (202011) is flagged as a partial launch
-- month because Pix went live mid-month (16 November 2020).

with source as (

    select * from {{ source('pix_raw', 'pix_national') }}

),

renamed as (

    select
        {{ safe_integer('anomes') }}                     as anomes,
        to_date(nullif(trim(anomes), ''), 'YYYYMM')      as year_month,

        nullif(trim(pag_pfpj), '')                       as pag_pfpj,
        nullif(trim(rec_pfpj), '')                       as rec_pfpj,
        nullif(trim(pag_regiao), '')                     as pag_regiao,
        nullif(trim(rec_regiao), '')                     as rec_regiao,
        nullif(trim(pag_idade), '')                      as pag_idade,
        nullif(trim(rec_idade), '')                      as rec_idade,
        nullif(trim(formainiciacao), '')                 as formainiciacao,
        nullif(trim(natureza), '')                       as natureza,
        nullif(trim(finalidade), '')                     as finalidade,

        {{ safe_numeric('valor', 18, 2) }}               as valor,
        {{ safe_bigint('quantidade') }}                  as quantidade,

        {{ safe_integer('anomes') }} = 202011            as is_partial_launch_month

    from source

)

select * from renamed
