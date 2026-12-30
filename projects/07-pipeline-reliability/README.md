# Project 07 — Pipeline Reliability & Reproducibility

Measures how reproducible and recoverable this repository's own verification
pipeline is on fresh GitHub-hosted `ubuntu-24.04` runners under the pre-specified
protocol in [decision 0016](../../docs/decisions/0016-pipeline-reliability-study.md).

## Research questions

- **RQ1 (Reproducibility):** Across 10 clean-checkout trials at a pinned commit,
  does the 7-stage reference verification pipeline succeed, how long does it
  take, and do repeated runs emit the same deterministic SHA-256 artifact
  fingerprint over `analytics_marts` and `web/src/data/*.json`?
- **RQ2 (Reliability):** Across 5 fresh-runner trials for each of 3 controlled
  fault scenarios (`S1_backup_integrity`, `S2_fixture_schema`,
  `S3_freshness_slo`), how often and how quickly does the pipeline detect the
  fault and recover to a verified good state?

## Layout

| Path | Role |
|---|---|
| `src/reliability/stats.py` | Exact Clopper-Pearson 95% CIs, nonparametric duration summaries, study aggregator |
| `src/reliability/fingerprint.py` | Deterministic SHA-256 over `analytics_marts` base tables and `web/src/data/*.json` |
| `src/reliability/freshness.py` | Focus survey freshness SLO check (`<= 14` days) |
| `src/reliability/harness.py` | 7-stage RQ1 runner, RQ2 S1/S2/S3 fault injectors, Prometheus textfile formatter |
| `scripts/run_trial.py` | CLI to execute one RQ1 or RQ2 trial and write JSON + optional `.prom` output |
| `scripts/analyze_trials.py` | CLI to aggregate raw trial JSONs into summary JSON, flat CSV, and Markdown |
| `scripts/check_focus_freshness.py` | Standalone CLI for the Focus freshness SLO check |
| `tests/` | Offline unit tests (no database, Docker, or network required) |

## Usage

```bash
# Run a single RQ1 trial (requires POSTGRES_* pointing to a *_ci database)
uv run python projects/07-pipeline-reliability/scripts/run_trial.py \
  --mode rq1 --trial-id rq1-01 --out /tmp/rq1-01.json --prom-out /tmp/rq1-01.prom

# Run a single RQ2 fault-injection trial
uv run python projects/07-pipeline-reliability/scripts/run_trial.py \
  --mode rq2 --scenario S2_fixture_schema --trial-id s2-01 --out /tmp/s2-01.json

# Aggregate raw trial JSONs
uv run python projects/07-pipeline-reliability/scripts/analyze_trials.py \
  --input-dir /tmp/trials \
  --out-json /tmp/summary.json \
  --out-csv /tmp/trials.csv \
  --summary-md /tmp/summary.md

# Run offline unit tests
PYTHONPATH=projects/07-pipeline-reliability/src:projects/01-retail-analytics/src \
  uv run pytest projects/07-pipeline-reliability/tests
```

## Known limitations

- **Single-repository case study.** Measurements reflect this repository's
  synthetic-fixture verification pipeline on GitHub-hosted `ubuntu-24.04`
  runners, not production traffic or other teams.
- **Small sample sizes.** `n = 10` (RQ1) and `n = 5` per scenario (RQ2) yield
  wide Clopper-Pearson confidence intervals; the study is descriptive and
  non-causal, with no p-values or significance tests.
- **Simulated faults.** Truncating a dump (`S1`), injecting an out-of-range
  `review_score` (`S2`), and backdating `survey_date` (`S3`) are deterministic
  drills rather than organic production incidents.
- **Prior exposure.** Historical GitHub Actions run durations were inspected on
  2026-12-30 before writing protocol 0016; those numbers are context only.
