# Project 07 — Pipeline Reliability & Reproducibility

Measures how reproducible and recoverable this repository's own verification
pipeline is on fresh GitHub-hosted `ubuntu-24.04` runners under the pre-specified
protocol in [decision 0016](../../docs/decisions/0016-pipeline-reliability-study.md).

## Research questions

- **RQ1 (Reproducibility):** Across 10 verification-pipeline rebuilds on the synthetic fixture at a pinned commit,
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
| `infra/terraform/` | AWS artifact-store/IAM/CloudWatch module verified with `terraform test` (`mock_provider`) |
| `observability/` | Ephemeral Prometheus + Grafana stack for inspecting trial `.prom` outputs |
| `reports/` | Committed study outputs: [`reliability_summary.json`](reports/reliability_summary.json) and [`reliability_trials.csv`](reports/reliability_trials.csv) |
| `tests/` | Offline unit tests (no database, Docker, or network required) |

## Measured results

Measured on **2026-12-30 UTC** in GitHub Actions run `52748210516` at pinned commit
`c75d0bb` (`ubuntu-24.04`, dependency caches disabled, `postgres:18`). Full
per-trial data and aggregates are committed in
[`reports/reliability_summary.json`](reports/reliability_summary.json) and
[`reports/reliability_trials.csv`](reports/reliability_trials.csv).

### RQ1 — Verification-pipeline reproducibility on the synthetic fixture (`n = 10`)

| Metric | Observed |
|---|---|
| Valid trials | 10 / 10 |
| Rebuild success | **10 / 10** (exact Clopper–Pearson 95% CI: **69.2%–100%**) |
| Rebuild wall time | Median **31.07 s**, IQR **12.90 s**, range **27.48–43.83 s** |
| Artifact fingerprint | **1 unique SHA-256** across all 10 trials (`9ee0c0353787bbf96ce73f6a336802d73c8925dde401c3edebe1d32c2d50a3e3`) |

Per-stage duration breakdown (sorted by median):

| Stage | Median (s) | IQR (s) | Range (s) |
|---|---:|---:|---:|
| `dbt_ci` | 12.85 | 5.23 | 10.96–17.75 |
| `pytest` | 9.59 | 4.61 | 7.48–14.01 |
| `deps_install` | 6.48 | 2.47 | 5.22–9.91 |
| `backup_verify` | 2.06 | 1.30 | 1.10–2.98 |
| `offline_contract` | 0.50 | 0.18 | 0.43–0.66 |
| `fingerprint` | 0.29 | 0.10 | 0.23–0.42 |
| `lint` | 0.10 | 0.04 | 0.08–0.13 |

### RQ2 — Controlled fault injection (`n = 5` per scenario, 15 trials total)

| Scenario | Detected (95% CI) | Detection median (range) | Recovered (95% CI) | Recovery median (range) |
|---|---|---|---|---|
| `S1_backup_integrity` | **5 / 5** (47.8%–100%) | **0.36 s** (0.21–0.40 s) | **5 / 5** (47.8%–100%) | **0.74 s** (0.64–0.97 s) |
| `S2_fixture_schema` | **5 / 5** (47.8%–100%) | **11.63 s** (8.42–12.55 s) | **5 / 5** (47.8%–100%) | **10.16 s** (9.05–13.48 s) |
| `S3_freshness_slo` | **5 / 5** (47.8%–100%) | **0.33 s** (0.26–0.33 s) | **5 / 5** (47.8%–100%) | **0.33 s** (0.25–0.33 s) |

## Protocol deviation

Per [decision 0016](../../docs/decisions/0016-pipeline-reliability-study.md),
deviations after the first trial are reported explicitly:

- The initial workflow run `#52747211762` (commit `806252c`) completed 10/10
  RQ1 trials and 10/10 `S2`+`S3` trials, but all 5/5 `S1_backup_integrity`
  trials were invalid during fault preparation: truncating `dump.pg` failed
  with `Permission denied` because the `postgres:18` Docker container wrote
  the dump owned by `root`.
- The ownership bug in the backup-drill container invocation was fixed in PR
  `#91` (passing `--user uid:gid`), and the full 25-trial protocol was re-run
  cleanly on commit `c75d0bb` (run `#52748210516`). All headline figures above
  come from `#52748210516`. The raw trial artifacts of the invalid run were not
  retained/committed, so it is reported only as a deviation and is not
  independently auditable from the repository. The committed matrix was obtained
  under this stricter invalidity rule (any scenario exception invalidated a
  trial) and was not re-run after the harness was tightened to invalidate only
  preparation failures and record post-injection exceptions as valid outcomes;
  no post-injection exception occurred in the committed trials.
- Environment provenance: the committed JSON field `postgres` holds the `psql`
  client version (16.16), not the server version; the service container was
  `postgres:18`. `collect_environment()` now records `postgres_client`,
  `postgres_server` from `select version()`, image tag/id, and CPU/RAM. The
  committed matrix predates those fields and was not re-run.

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

Per [decision 0016](../../docs/decisions/0016-pipeline-reliability-study.md):

- **Single-repository case study.** Measurements reflect this repository's
  verification pipeline on the synthetic fixture on GitHub-hosted `ubuntu-24.04`
  runners, not production traffic, other CI providers, or other teams.
- **Small sample sizes and wide CIs.** `n = 10` (RQ1) and `n = 5` per scenario
  (RQ2) yield wide exact Clopper–Pearson 95% confidence intervals (`69.2%–100%`
  and `47.8%–100%`). The study is descriptive and non-causal, with no
  p-values, significance tests, or DORA classifications.
- **Simulated faults.** Truncating a dump (`S1`), injecting an out-of-range
  `review_score` (`S2`), and backdating `survey_date` (`S3`) are deterministic
  drills with scripted recovery rather than organic production incidents.
- **Ceiling effects.** 10/10 rebuild success and 5/5 detection/recovery reflect
  existing guards working as designed on synthetic fixtures, not proof of
  production reliability.
- **Terraform `mock_provider` is not live AWS.** The module under
  `infra/terraform/` is verified with `terraform fmt`, `validate`, and `test`
  using `mock_provider` (no AWS credentials and no `apply`); real AWS API
  acceptance, IAM policy limits, and cost remain unverified.
- **Ephemeral Prometheus/Grafana stack.** The observability configuration under
  `observability/` is an ephemeral local/CI demonstration, not a long-running
  hosted monitoring service. Primary timings come from monotonic harness
  timestamps, not scrape-resolution Prometheus samples.
- **Prior exposure.** Historical GitHub Actions run durations were inspected on
  2026-12-30 before writing protocol 0016; those numbers are context only.
