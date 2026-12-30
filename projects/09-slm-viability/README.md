# Project 09 — Edge SLM Viability & Risk Decision Study

Does running a Small Language Model (`0.5B–4B`) locally on a 4 GB commodity GPU
(`NVIDIA GeForce GTX 1050 Ti`) actually beat budget cloud APIs for a realistic
Brazilian SME workload — and when is multi-agent orchestration or an open-ended
chatbot strictly worse than a single structured call or `n8n`?

Pre-specified in [ADR 0017](../../docs/decisions/0017-slm-viability-study.md).

## Provenance & Evidence Separation

Physical telemetry is snapshotted from the MIT-licensed repository
[`AndersonTavares0/llm-research-bench`](https://github.com/AndersonTavares0/llm-research-bench)
at pinned commit `d4fbafa025654a6822870e6da178a2d5ce38b504` and verified via
SHA-256 on every load (`src/slm_viability/ingest.py`):

- `data_snapshot/researchData.json`:
  `90f3a9f559a3a91c19b2dd3e52f667eac69674e74668a282d351132a28af3a83`
- `data_snapshot/system_metrics.json`:
  `c65733e7e2511891f81ebea959c71fb0fab033d984293713083b4946d2eb74a2`
  — primary top-level model telemetry (`primary_system_performance`; 4 direct
  rows verified, 3 other models flagged as carried from `researchData.json`).
- `data_snapshot/empirical_slm_benchmark_results.json`:
  `172783331d7dabe32d2df3cbd6588a6b21f9ef22172164b0adf866940c2c0b5b`
  — separate measured condition (`empirical_benchmark_trials`, 10 trials/model;
  e.g. Gemma-4:E2B peak `2036.69 MiB`, not the primary `1510 MiB`), reported
  with distributions/bootstrap CIs and never mixed into primary fields.
- `data_snapshot/quant_comparison_results.json`:
  `00a99687f37b5450661b6d3dc1b196ef786975980fd98e08bdcc958cac676197`
  and `data_snapshot/mtp_ablation_results.json`:
  `8c059c545badd348b74b90035dbb04c8357a5eaf8c0c0069070d459ec0e1c2f7`
  — controlled-experiment snapshots.
- `data_snapshot/quant-cascade-oracle-v1.json`:
  `110b7f176d494cb5dad436fd2f5d0ce0412866dbe640916f326c73f1f0baa744`
  — exploratory Qwen3-1.7B oracle on a separate RTX 3060 Ti host.
- `data_snapshot/tariffs_2026.json`: dated `2026-12-30` scenario pricing table.

All outputs preserve strict evidence labels:

- **`measured`**: 7 SLMs (`0.5B–4.0B`), 5 Track A/C benchmarks, 21 physical sweep rows.
- **`partial`**: `bm-concurrency-slots` (`n = 3`), `bm-hotpotqa-pilot` (`n = 15`),
  and exploratory `quant-cascade-oracle-v1`.
- **`ready` (unmeasured)**: `bm-defensive-cwe`, `bm-defensive-cve`,
  `bm-defensive-chatbot` — never cited as measured safety scores.
- **`scenario`**: Cloud API rates, electricity tariffs, hardware CapEx/power,
  Brazilian MLOps labor (`R$ 100/hr` / `$17.50/hr`), and the hypothetical
  *VarejoSul Ops* workload (`15,000` tickets/month = `21.75 M` tokens/month).

## Modules

| Module | Responsibility |
|---|---|
| `src/slm_viability/ingest.py` | SHA-256 verification, flattening, and TEXT-only `to_raw_tables()` matching the exact `raw.slm_*` dbt column contracts |
| `src/slm_viability/load.py` | Builds all-string DataFrames and replaces `raw.slm_*` tables in PostgreSQL (`scripts/load_slm.py` CLI) |
| `src/slm_viability/pareto.py` | Composite quality, `pt-BR` tokenizer fertility tax, exact Pareto rank peeling, utopia knee |
| `src/slm_viability/capacity.py` | Service time, 70% daemon/business ceilings (`330.4 M` tok/mo for Gemma-4:E2B), KV concurrency (`113.0` vs `60.3 KiB/tok`), M/G/1 wait |
| `src/slm_viability/tco.py` | Deterministic TCO (`5–500 M` tok/mo) with multi-node scaling above `330.4 M` (500 M = 2 nodes), closed-form $M^*$, and `N = 10,000` Monte Carlo (`seed = 42`) |
| `src/slm_viability/predict.py` | Leakage-free static allow-list LOO-CV and family-grouped LOGO-CV (`Ridge` vs naive mean, Duan smearing, bilinear `ctx_kv_mbit`, conservative max-positive-residual OOM margin) |
| `src/slm_viability/decision.py` | 5-architecture matrix and data-driven 7-scenario `Go / Conditional / No-Go` rubric (parsed reliability counts + explicit gates) |
| `src/slm_viability/reliability.py` | Benchmark count parsing, Wilson 95% intervals and Beta-propagated multi-step reliability |
| `src/slm_viability/sensitivity.py` | All 21 sweep rows summarized (ctxkv2, offload2, concurrency/h4, kvquality) with single-model transfer caveats |
| `src/slm_viability/stats.py` | Wilson binomial intervals and seeded bootstrap distribution summaries |
| `scripts/analyze.py` | Runs the full pipeline, writes `reports/slm_viability.json`, and supports `--check` |

## Running Locally

```bash
# Regenerate and verify the committed report artifact
.venv/bin/python tasks.py slm-analyze
.venv/bin/python tasks.py slm-analyze --check

# Load raw.slm_* tables as TEXT, then build/test the dbt SLM layer
.venv/bin/python projects/09-slm-viability/scripts/load_slm.py
.venv/bin/python tasks.py dbt-build

.venv/bin/pytest projects/09-slm-viability/tests
.venv/bin/ruff check projects/09-slm-viability
.venv/bin/ruff format --check projects/09-slm-viability
```

## Detailed Results

All values come from `reports/slm_viability.json`.

- **Cost at *VarejoSul Ops* volume (`21.75 M` tok/mo, 15,000 tickets).**
  `gemini-2.5-flash-lite` costs `$3.30/mo`. The local node costs `$83.57/mo` with
  4 h/mo of ops and `$13.57/mo` with 0 h. Cloud won all 10,000 baseline Monte
  Carlo draws (`seed = 42`; local cost P10–P90 `$27.87–$140.76`).
- **Break-even and capacity.** With 4 h/mo of ops, the single-node break-even
  against `gemini-2.5-flash-lite` is `668.1 M` tok/mo. That is above the
  `330.4 M` ceiling of one GTX 1050 Ti at 70% daemon use. At `500 M` the scenario
  uses 2 nodes: `$144.71/mo` local, `$75.86/mo` Gemini, `$113.79/mo` GPT-4o-mini.
  See [ADR 0018](../../docs/decisions/0018-p09-critical-review-corrections.md).
- **`pt-BR` token cost.** Portuguese needs `+111.8%` more tokens on
  `SmolLM2:1.7B` (`2.33` against `1.10` tok/word) and `+22.7%` on `Gemma-4:E2B`
  (`1.35`). Under the `3840 MiB` safe VRAM ceiling, `Gemma-4:E2B (MTP)` is the
  Pareto knee (`1510 MiB` peak, `34.3` effective PT words/s).
- **Structured output.** Strict JSON Schema gave `30/30` valid outputs and
  `json_object` `18/30` (exact McNemar `p = 0.000488`; Wilson 95% CIs 88.6–100%
  and 42.3–75.4%). Raising the completion cap to 512 tokens moved valid outputs
  from `24/30` to `30/30`. Schema validity does not show that the content is right.
- **Three-agent chains: `NO-GO`.** The scenario assumes ~3.5x the tokens. Point
  reliability is 21.6% for `json_object` (95% interval 7.5–43.6%). The
  JSON-tool intervals are 0.0014–2.9% (low) and 1.3–29.2% (high). Three 2B models
  in memory need `4530 MiB`, more than the 4096 MiB card.
- **Multi-user chatbot: `NO-GO`.** The estimate for 5 users is ~39.8 s
  (~41.65 s with the empirical trials). No p95 was measured.
- **Scenario 7, build or orchestrate.** `n8n` + deterministic rules + a zero-data-retention
  cloud API is `GO` below break-even without an air-gap ban. A custom local SLM is
  conditional: it needs an air gap or LGPD zero egress, CI-audited routing, or
  batch volume above break-even.
- **Memory margin.** The recommended out-of-memory margin is `495.22 MiB`, the
  largest positive out-of-fold residual across the 7 models.

## Documented Limitations

- **Single physical GPU**: all `[MEASURED]` numbers come from one GTX 1050 Ti
  (4096 MiB GDDR5, 112 GB/s, Pascal, no Tensor Cores).
- **Hypothetical business case**: *VarejoSul Ops* is a transparent decision
  scenario, not a real company log.
- **Small ML sample**: `n = 7` models across 4 families and `n = 6` `ctxkv2`
  sweep rows yield an engineering estimator with wide bootstrapped error margins
  (family LOGO-CV, conservative max-residual OOM margin); `ctx_kv_mbit` is
  constant across the 7 rows. It is not a universal hardware law.
- **Separate second telemetry condition**: the empirical 10-trial benchmark
  differs from the primary `system_metrics` base (Gemma-4:E2B `2036.69` vs
  `1510 MiB` peak) and is reported in its own labelled block with CIs.
- **KV-slope transfers and no p95**: KV slopes come from one single-model sweep
  campaign and are scenario transfers for other models; the 5-user chatbot
  latency is `service_time_s * 5` with no p95, and concurrency evidence is
  partial (`n = 3` leases, non-equal context).
- **Explicit TCO scenarios**: quality-rework costs, batch/cache discounts and
  multi-node break-even estimates are separate scenarios/explicit
  extrapolations; utilization is always derived from demand/capacity.
- **Multi-node TCO is a scenario extrapolation**: above the single-node `330.4 M`
  tok/mo daemon ceiling, TCO scales CapEx/idle power linearly and ops hours by
  `1 + 0.5 x (nodes - 1)`; it has not been benchmarked on a real two-node cluster.
- **Exploratory cascade oracle**: it ran on a separate RTX 3060 Ti, not the GTX
  1050 Ti, and is an upper bound with hindsight, not a router measurement.
- **Unmeasured security tracks**: defensive CWE/CVE/AppSec suites are `ready`,
  keeping open-ended customer chatbots `NO-GO` on 4 GB edge.
