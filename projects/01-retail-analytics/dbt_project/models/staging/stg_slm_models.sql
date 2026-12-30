-- Evaluated edge Small Language Models (0.5B–4B) from llm-research-bench.
-- All raw columns are TEXT; every cast goes through macros/safe_cast.sql.

with source as (

    select * from {{ source('slm_raw', 'slm_models') }}

),

renamed as (

    select
        nullif(trim(model_id), '')                       as model_id,
        nullif(trim(model_name), '')                     as model_name,
        nullif(trim(model_family), '')                   as model_family,
        {{ safe_numeric('parameters_b', 6, 2) }}         as parameters_b,
        nullif(trim(quantization), '')                   as quantization,
        nullif(trim(decoding_mode), '')                  as decoding_mode,

        {{ safe_numeric('vram_static_mib', 8, 2) }}      as vram_static_mib,
        {{ safe_numeric('vram_peak_mib', 8, 2) }}        as vram_peak_mib,
        {{ safe_numeric('prompt_eval_tok_s', 10, 2) }}   as prompt_eval_tok_s,
        {{ safe_numeric('generation_tok_s', 10, 2) }}    as generation_tok_s,
        {{ safe_numeric('ttft_ms', 10, 2) }}             as ttft_ms,

        {{ safe_numeric('pt_br_fertility', 8, 4) }}      as pt_br_fertility,
        {{ safe_numeric('en_us_fertility', 8, 4) }}      as en_us_fertility,

        {{ safe_numeric('arc_challenge', 8, 4) }}        as arc_challenge,
        {{ safe_numeric('hellaswag', 8, 4) }}            as hellaswag,
        {{ safe_numeric('gsm8k_flex', 8, 4) }}           as gsm8k_flex,
        {{ safe_numeric('ifeval_strict', 8, 4) }}        as ifeval_strict,

        nullif(trim(evidence_status), '')                as evidence_status,
        nullif(trim(provenance_sha256), '')              as provenance_sha256

    from source

)

select * from renamed
