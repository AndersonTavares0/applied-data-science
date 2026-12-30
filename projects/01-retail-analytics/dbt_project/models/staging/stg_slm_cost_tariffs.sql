-- Dated reference pricing for cloud LLM APIs, commercial electricity tariffs,
-- and edge hardware CapEx/amortization assumptions (decision 0017).
-- All raw columns are TEXT; every cast goes through macros/safe_cast.sql.

with source as (

    select * from {{ source('slm_raw', 'slm_cost_tariffs') }}

),

renamed as (

    select
        nullif(trim(tariff_id), '')                      as tariff_id,
        nullif(trim(provider_or_region), '')             as provider_or_region,
        nullif(trim(deployment_mode), '')                as deployment_mode,
        nullif(trim(tier_name), '')                      as tier_name,
        {{ safe_numeric('input_usd_per_1m', 10, 4) }}    as input_usd_per_1m,
        {{ safe_numeric('output_usd_per_1m', 10, 4) }}   as output_usd_per_1m,
        {{ safe_boolean('supports_zdr_caching') }}       as supports_zdr_caching,
        {{ safe_boolean('supports_zdr_batch') }}         as supports_zdr_batch,
        {{ safe_numeric('kwh_usd', 10, 4) }}             as kwh_usd,
        {{ safe_numeric('hardware_capex_usd', 10, 2) }}  as hardware_capex_usd,
        {{ safe_integer('amortization_months') }}        as amortization_months,
        to_date(
            nullif(trim(effective_date), ''),
            'YYYY-MM-DD'
        )                                                as effective_date

    from source

)

select * from renamed
