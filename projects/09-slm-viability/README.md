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
- `data_snapshot/quant-cascade-oracle-v1.json`:
  `110b7f176d494cb5dad436fd2f5d0ce0412866dbe640916f326c73f1f0baa744`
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
| `src/slm_viability/decision.py` | 5-architecture matrix and pre-specified 7-scenario `Go / Conditional / No-Go` rubric |
| `scripts/analyze.py` | Runs the full pipeline, writes `reports/slm_viability.json`, and supports `--check` |

## Running Locally

```bash
# Regenerate and verify the committed report artifact
.venv/bin/python tasks.py slm-analyze
.venv/bin/python tasks.py slm-analyze --check

# Load raw.slm_* tables as TEXT, then build/test the dbt SLM layer
.venv/bin/python projects/09-slm-viability/scripts/load_slm.py
.venv/bin/python tasks.py dbt-build --select stg_slm_models+

.venv/bin/pytest projects/09-slm-viability/tests
.venv/bin/ruff check projects/09-slm-viability
.venv/bin/ruff format --check projects/09-slm-viability
```

## Documented Limitations

- **Single physical GPU**: all `[MEASURED]` numbers come from one GTX 1050 Ti
  (4096 MiB GDDR5, 112 GB/s, Pascal, no Tensor Cores).
- **Hypothetical business case**: *VarejoSul Ops* is a transparent decision
  scenario, not a real company log.
- **Small ML sample**: `n = 7` models across 4 families and `n = 6` `ctxkv2`
  sweep rows yield an engineering estimator with wide error margins (family
  LOGO-CV and conservative max-residual OOM margin), not a universal hardware law.
- **Multi-node TCO is a scenario extrapolation**: above the single-node `330.4 M`
  tok/mo daemon ceiling, TCO scales CapEx/idle power linearly and ops hours by
  `1 + 0.5 x (nodes - 1)`; it has not been benchmarked on a real two-node cluster.
- **Unmeasured security tracks**: defensive CWE/CVE/AppSec suites are `ready`,
  keeping open-ended customer chatbots `NO-GO` on 4 GB edge.
