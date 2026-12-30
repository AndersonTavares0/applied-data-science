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


## Addendum — provenance, real gates, uncertainty and simulator rigor (2026-12-30)

A second rigor review found four remaining gaps and fixed them without
changing decision `0017`'s research questions or baseline tariffs:

1. **Telemetry provenance is separated, not mixed.** Top-level model fields
   (`vram_peak_mib = 1510`, `prompt_eval_tok_s = 468.2` for Gemma-4:E2B) come
   from `results/system_performance/system_metrics.json` (`primary_system_performance`,
   verified field-for-field for the 4 models present there; the other 3 models
   are flagged as carried from `researchData.json` without a matching
   `system_metrics` row). The 10 `trials` with `2036.69 MiB` come from the
   separate `results/system_performance/empirical_slm_benchmark_results.json`
   (`empirical_benchmark_trials`) and are reported with distributions and
   bootstrap 95% CIs in their own labelled block, never substituted into the
   primary fields. `quant_comparison_results.json` and
   `mtp_ablation_results.json` are pinned as controlled-experiment snapshots.
   All six snapshot files are SHA-256 verified on load.
2. **Decision gates are data-driven.** `decision.py` parses reliability counts
   from the benchmark summaries and computes every verdict from explicit policy
   thresholds instead of hardcoding scenario verdicts or `620.7/1510/4530`
   constants. Scenario 7 now returns `GO` for the default `n8n + deterministic
   rules + ZDR cloud API` below the cheapest-cloud break-even (previously
   `CONDITIONAL`). Scenario 3 remains `CONDITIONAL` because 100-500 M beats the
   mid-tier reference but not the cheapest cloud and crosses the single-node
   ceiling; scenario 6 stays `CONDITIONAL` until RQ-B3 routing recall is
   audited. Tests mutate thresholds and data to prove that verdicts change.
3. **Small-sample uncertainty is explicit.** Measured rates carry Wilson 95%
   intervals (`30/30` is `0.886-1.000`, `18/18` is `0.824-1.000`, `18/30` is
   `0.423-0.754`). Multi-step reliability is propagated with 10,000 Beta draws,
   so no `1.0**3 = 1.0` certainty is published; the 2-8/18 JSON-mediated tool
   range is labelled as aggregating 1.9k/3.8k/7k contexts. Scenario 4 carries
   chain intervals and scenario 5 carries deterministic latency plus an
   empirical-trial sensitivity range with `p95 = null`. The ML estimator
   reports `n = 7`, the constant `ctx_kv_mbit` feature, and bootstrap CIs. All
   21 sweep rows are summarized (ctxkv2, offload2, concurrency/h4, kvquality);
   KV slopes are labelled as single-model transfers; the cascade oracle reports
   the RTX 3060 Ti host, `n = 100`, Clopper-Pearson CIs, McNemar p-values and
   limitations.
4. **TCO scenarios and the simulator follow the model.** Monte Carlo
   utilization is derived from demand/capacity (`(volume / nodes) / 472.0`),
   not sampled as a free parameter. Explicit separate scenarios cover measured
   quality-rework cost (unconstrained 12/30 failures at the scenario SAC cost),
   cloud batch/cache discounts (non-ZDR batch caveat), cascade local-share
   sensitivity, and numerical multi-node break-even estimates labelled as
   unbenchmarked extrapolations. The TypeScript simulator reads its constants
   from `p09.json` `simulator_assumptions`, fixes `economics_mid` so local or
   cascade is never recommended when a cloud API is cheaper, compares cloud vs
   multi-node/cascade above 330.4 M, separates batch service time from
   interactive latency/SLA, and shows cascade cost/nodes and deltas vs Gemini.
   A Python parity test executes the TypeScript evaluator against the report.
