-- Singular test: every hardware-evidence row across stg_slm_models,
-- stg_slm_benchmarks, and stg_slm_sweeps must carry a valid 64-char lowercase
-- hex SHA-256 provenance digest.

select
    'stg_slm_models'  as model_name,
    model_id          as row_key,
    provenance_sha256
from {{ ref('stg_slm_models') }}
where provenance_sha256 is null
   or provenance_sha256 !~ '^[0-9a-f]{64}$'

union all

select
    'stg_slm_benchmarks' as model_name,
    benchmark_id         as row_key,
    provenance_sha256
from {{ ref('stg_slm_benchmarks') }}
where provenance_sha256 is null
   or provenance_sha256 !~ '^[0-9a-f]{64}$'

union all

select
    'stg_slm_sweeps'  as model_name,
    sweep_row_key     as row_key,
    provenance_sha256
from {{ ref('stg_slm_sweeps') }}
where provenance_sha256 is null
   or provenance_sha256 !~ '^[0-9a-f]{64}$'
