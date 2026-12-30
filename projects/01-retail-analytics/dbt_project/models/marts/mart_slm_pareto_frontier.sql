-- Pareto frontier of evaluated edge SLMs on a 4096 MiB GPU (GTX 1050 Ti).
-- Reserves 256 MiB for OS/driver headroom (`<= 3840 MiB` safe ceiling, decision 0017).
-- Non-dominance is evaluated strictly among feasible (`is_within_safe_ceiling`)
-- models across three maximised objectives: composite_quality_score,
-- effective_pt_words_s, and vram_headroom_mib.
-- Grain: one row per model_id.

with enriched as (

    select
        model_id,
        model_name,
        model_family,
        parameters_b,
        quantization,
        decoding_mode,
        vram_static_mib,
        vram_peak_mib,
        prompt_eval_tok_s,
        generation_tok_s,
        ttft_ms,
        pt_br_fertility,
        en_us_fertility,
        arc_challenge,
        hellaswag,
        gsm8k_flex,
        ifeval_strict,
        evidence_status,
        provenance_sha256,

        round(
            (
                coalesce(arc_challenge, 0)
                + coalesce(hellaswag, 0)
                + coalesce(gsm8k_flex, 0)
                + coalesce(ifeval_strict, 0)
            ) / nullif(
                (case when arc_challenge is not null then 1 else 0 end)
                + (case when hellaswag is not null then 1 else 0 end)
                + (case when gsm8k_flex is not null then 1 else 0 end)
                + (case when ifeval_strict is not null then 1 else 0 end),
                0
            ),
            4
        )                                                as composite_quality_score,

        round(4096.0 - vram_peak_mib, 2)                 as vram_headroom_mib,

        (
            vram_peak_mib is not null
            and vram_peak_mib <= 3840
        )                                                as is_within_safe_ceiling,

        round(
            generation_tok_s / nullif(pt_br_fertility, 0),
            2
        )                                                as effective_pt_words_s,

        round(
            100.0 * (pt_br_fertility - en_us_fertility) / nullif(en_us_fertility, 0),
            2
        )                                                as pt_br_token_tax_pct

    from {{ ref('stg_slm_models') }}

)

select
    m.*,
    (
        m.is_within_safe_ceiling
        and m.composite_quality_score is not null
        and m.effective_pt_words_s is not null
        and m.vram_headroom_mib is not null
        and not exists (
            select 1
            from enriched as other
            where other.model_id <> m.model_id
              and other.is_within_safe_ceiling
              and other.composite_quality_score is not null
              and other.effective_pt_words_s is not null
              and other.vram_headroom_mib is not null
              and other.composite_quality_score >= m.composite_quality_score
              and other.effective_pt_words_s >= m.effective_pt_words_s
              and other.vram_headroom_mib >= m.vram_headroom_mib
              and (
                  other.composite_quality_score > m.composite_quality_score
                  or other.effective_pt_words_s > m.effective_pt_words_s
                  or other.vram_headroom_mib > m.vram_headroom_mib
              )
        )
    )                                                    as is_pareto_optimal
from enriched as m
