# 0018. Project 09 post-review corrections: multi-node TCO and conservative OOM margin

**Status:** Accepted  
**Date:** 2026-12-30

## The situation

A critical review of Project 09 after its first publication found that the
implementation diverged from, or was narrower than, the pre-specification in
decision `0017`:

- `tco.py` capped the deterministic local edge power model at an approximate
  `200 M` tok/mo and did not scale above the measured single-node `330.4 M`
  tok/mo daemon ceiling; `mart_slm_tco_baseline.sql` used a hardcoded `43.07`
  kWh/mo formula that did not match the Python model.
- `predict.py` lacked the bilinear `context_length × kv_bits` term for the
  `ctxkv2` sweep and validated only with Leave-One-Out CV; with seven models,
  the q95 residual (`394.24 MiB`) was not a conservative worst-case OOM
  buffer, and families were split across folds.
- `ingest.py` produced rows that did not match the exact `raw.slm_*` staging
  contracts, and no loader/task existed for those tables.
- The site copy and metrics described the first-run single-node and q95 numbers
  as if they were final.

## The decision

Keep decision `0017`'s research questions, evidence tiers, tariffs and
scenario verdict rubric unchanged. Record these post-review implementation
corrections explicitly instead of rewriting `0017`:

1. **Multi-node edge TCO is a scenario extrapolation.** Above the measured
   `330.4 M` tok/mo 70% daemon ceiling (equivalently `472.0 M` tok/mo at 100%
   physical capacity), deterministic and Monte Carlo TCO scale
   `nodes = ceil(volume / 330.4)`. CapEx and idle power scale with `nodes`;
   per-node utilization is `(volume / nodes) / 472.0`; ops hours scale by
   `1 + 0.5 × (nodes - 1)`. At `500 M` tok/mo the model uses two nodes.
   Closed-form break-even remains a single-node figure and carries an
   `exceeds_single_node_ceiling` flag.
2. **SQL/Python parity.** `mart_slm_tco_baseline` derives the Gemma-4:E2B
   capacity from `stg_slm_models`, uses the same 720 h/mo utilization model,
   and assigns costs only to the matching deployment mode (cloud API, edge
   local, or electricity reference row).
3. **Leakage-free ML.** Static features include `ctx_kv_mbit = ctx × kv_bits /
   1e6`; validation reports both LOO and family-grouped LOGO-CV for VRAM and
   log-throughput. The recommended OOM buffer is the maximum positive OOF
   residual across LOO, LOGO and sweep CV (`495.22 MiB`); q95 residuals remain
   reported as diagnostics (`394.24 MiB` LOO, `445.75 MiB` LOGO).
4. **Exact raw contracts.** `to_raw_tables()` emits the exact `RAW_SLM_*`
   columns required by `stg_slm_*` (with provenance SHA-256), and
   `slm_viability.load` / `scripts/load_slm.py` load them as TEXT. The task
   runner exposes `tasks.py slm-load`.
5. **Copy and metrics follow the regenerated report.** All published numbers,
   website copy, chart annotations and documentation are regenerated from the
   updated `reports/slm_viability.json`; no prior numbers are retained as if
   unchanged.

## What it costs

- **Post-review assumption.** Multi-node scaling and `0.5×` ops amortization
  were not in pre-specified decision `0017` and have not been benchmarked on a
  real two-node cluster. They are an explicit scenario extrapolation; the
  published study must say so.
- **Conservative buffer reduces headroom.** `495.22 MiB` is larger than the
  previous q95 buffer (`394.24 MiB`); Gemma-4:E2B with margin is
  `2005.22 MiB` against the `3840 MiB` safe ceiling. This is a conservative
  choice for `n = 7`, not a claim of universal generalisation.
- **Multiple validations are still small-sample.** LOO and LOGO-CV illustrate
  leakage-free methodology on one GTX 1050 Ti and four model families; they
  do not establish a hardware law for unseen architectures.
- **The verdict rubric is unchanged.** VarejoSul remains NO-GO for local edge,
  air-gapped LGPD remains GO, high-volume batch remains CONDITIONAL, and
  multi-agent/open-chatbot remain NO-GO.
