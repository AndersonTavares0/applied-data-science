-- Physical VRAM and OOM risk envelope across context-length, KV-cache precision,
-- and layer-offload sweeps on the 4096 MiB GTX 1050 Ti testbed (decision 0017).
-- Grain: one row per sweep_row_key.

select
    sweep_row_key,
    sweep_group,
    campaign,
    ctx_tokens,
    kv_precision,
    status,
    duration_s,
    peak_vram_mib,
    has_error,
    provenance_sha256,

    round(4096.0 - peak_vram_mib, 2)                     as vram_headroom_mib,

    (
        peak_vram_mib is not null
        and peak_vram_mib <= 3840
    )                                                    as is_within_safe_ceiling,

    (
        (peak_vram_mib is not null and peak_vram_mib > 3840)
        or coalesce(has_error, false)
    )                                                    as is_oom_risk

from {{ ref('stg_slm_sweeps') }}
