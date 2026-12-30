-- Singular test: every measured SLM model must report strictly positive
-- generation throughput, prompt-evaluation throughput, and TTFT.

select
    model_id,
    generation_tok_s,
    prompt_eval_tok_s,
    ttft_ms
from {{ ref('stg_slm_models') }}
where lower(coalesce(evidence_status, '')) = 'measured'
  and (
      generation_tok_s is null
      or generation_tok_s <= 0
      or prompt_eval_tok_s is null
      or prompt_eval_tok_s <= 0
      or ttft_ms is null
      or ttft_ms <= 0
  )
