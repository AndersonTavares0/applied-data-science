-- Singular test: every measured SLM model and every non-error sweep row must
-- have peak VRAM strictly positive and within the 4096 MiB physical GPU ceiling.

select
    'stg_slm_models' as model_name,
    model_id         as row_key,
    vram_peak_mib    as peak_vram_mib
from {{ ref('stg_slm_models') }}
where lower(coalesce(evidence_status, '')) = 'measured'
  and (
      vram_peak_mib is null
      or vram_peak_mib <= 0
      or vram_peak_mib > 4096
  )

union all

select
    'stg_slm_sweeps' as model_name,
    sweep_row_key    as row_key,
    peak_vram_mib    as peak_vram_mib
from {{ ref('stg_slm_sweeps') }}
where not coalesce(has_error, false)
  and (
      peak_vram_mib is null
      or peak_vram_mib <= 0
      or peak_vram_mib > 4096
  )
