-- Benchmark track catalogue and evidence-status flags from llm-research-bench.
-- All raw columns are TEXT; every cast goes through macros/safe_cast.sql.

with source as (

    select * from {{ source('slm_raw', 'slm_benchmarks') }}

),

renamed as (

    select
        nullif(trim(benchmark_id), '')                   as benchmark_id,
        nullif(trim(title), '')                          as title,
        nullif(trim(track), '')                          as track,
        nullif(trim(evidence_status), '')                as evidence_status,
        {{ safe_integer('sample_size') }}                as sample_size,
        nullif(trim(hardware), '')                       as hardware,
        nullif(trim(metric_name), '')                    as metric_name,
        nullif(trim(results_summary), '')                as results_summary,
        nullif(trim(provenance_sha256), '')              as provenance_sha256

    from source

)

select * from renamed
