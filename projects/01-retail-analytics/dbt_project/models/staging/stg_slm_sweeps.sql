-- Physical context-length, KV-cache precision, and offload sweep observations.
-- All raw columns are TEXT; every cast goes through macros/safe_cast.sql.

with source as (

    select * from {{ source('slm_raw', 'slm_sweeps') }}

),

renamed as (

    select
        nullif(trim(sweep_row_key), '')                  as sweep_row_key,
        nullif(trim(sweep_group), '')                    as sweep_group,
        nullif(trim(campaign), '')                       as campaign,
        {{ safe_integer('ctx_tokens') }}                 as ctx_tokens,
        nullif(trim(kv_precision), '')                   as kv_precision,
        nullif(trim(status), '')                         as status,
        {{ safe_numeric('duration_s', 10, 3) }}          as duration_s,
        {{ safe_numeric('peak_vram_mib', 8, 2) }}        as peak_vram_mib,
        {{ safe_boolean('has_error') }}                  as has_error,
        nullif(trim(provenance_sha256), '')              as provenance_sha256

    from source

)

select * from renamed
