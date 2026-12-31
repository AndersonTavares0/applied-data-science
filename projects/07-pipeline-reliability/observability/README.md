# Project 07 — Ephemeral Prometheus & Grafana Observability Stack

This directory contains a self-contained, hardened Docker Compose stack for
demonstrating Prometheus scraping, alert evaluation, and Grafana dashboard
provisioning over the `.prom` metrics emitted by the Project 07 reliability
harness.

## Components

| Service | Image | Purpose |
|---|---|---|
| `metrics-exporter` | `python:3.15-slim` | Serves the mounted `METRICS_DIR` (containing `metrics.prom`) over HTTP on port `9108`. |
| `prometheus` | `prom/prometheus:v3.17.0` | Scrapes `metrics-exporter:9108/metrics.prom` every 5 s and evaluates `prometheus/alerts.yml`. |
| `grafana` | `grafana/grafana:13.4.1` | Auto-provisions the Prometheus datasource and `pipeline-reliability.json` dashboard on port `3000`. |

## Alert Rules

Defined in [alerts.yml](prometheus/alerts.yml):

- `PipelineRebuildFailed`: fires when `pipeline_rebuild_success == 0`.
- `PipelineFingerprintDrift`: fires when `pipeline_fingerprint_unique_count > 1` or `pipeline_fingerprint_match == 0`.
- `PipelineFaultUndetected`: fires when `pipeline_fault_detected == 0`.
- `FocusFreshnessSLOBreach`: fires when `pipeline_focus_freshness_age_days > 14`.

The metrics behind all four alerts are emitted from the Project 07 scripts when
requested:

- `analyze_trials.py --out-prom <path>` writes `pipeline_fingerprint_unique_count`
  from the aggregated RQ1 trial summary.
- `run_trial.py --prom-out <path> --reference-fingerprint <sha256>` writes the
  per-trial metrics plus `pipeline_fingerprint_match` when a reference is
  supplied. Without a reference (or a trial fingerprint), `match` is omitted
  rather than assumed to be 1; `PipelineFingerprintDrift` can still fire from
  `pipeline_fingerprint_unique_count > 1`.
- `check_focus_freshness.py --out-prom <path>` writes
  `pipeline_focus_freshness_age_days`; it is omitted when no `survey_date` exists
  and the age is unknown.

The corresponding Grafana panels show data only when these `.prom` outputs are
included in the file served as `METRICS_DIR/metrics.prom`. This remains an
ephemeral local/CI demonstration, not a production monitoring service.

## Building the Served `metrics.prom`

Prometheus scrapes only one file, `METRICS_DIR/metrics.prom`. Merge the emitted
`.prom` fragments with the stdlib-only merge script, which writes each metric
family once (single HELP/TYPE block, samples grouped) and rejects duplicate
samples with the same name and labels:

```bash
P07=projects/07-pipeline-reliability
INPUTS=/tmp/p07-prom-inputs
METRICS=/tmp/p07-metrics
mkdir -p "$INPUTS/trials" "$METRICS"

# 1. Per-trial series. Add --reference-fingerprint <sha256> to also emit
#    pipeline_fingerprint_match.
python "$P07/scripts/run_trial.py" --mode rq1 --trial-id rq1-01 \
  --out "$INPUTS/trials/rq1-01.json" --prom-out "$INPUTS/rq1-01.prom"

# 2. Aggregate RQ1 fingerprint metric across the trial JSONs.
python "$P07/scripts/analyze_trials.py" --input-dir "$INPUTS/trials" \
  --out-json "$INPUTS/summary.json" --out-csv "$INPUTS/trials.csv" \
  --out-prom "$INPUTS/aggregate.prom"

# 3. Focus freshness age (writes an empty fragment when age is unknown).
python "$P07/scripts/check_focus_freshness.py" --out-prom "$INPUTS/freshness.prom"

# 4. Merge every fragment into the single served file.
python "$P07/scripts/merge_prom_metrics.py" \
  --out "$METRICS/metrics.prom" "$INPUTS"/*.prom
```

## Ephemeral Local / CI Usage

With `METRICS_DIR` pointing at the directory containing `metrics.prom`, bring
the stack up:

```bash
cd projects/07-pipeline-reliability/observability
METRICS_DIR=/tmp/p07-metrics docker compose -f docker-compose.observability.yml up -d
```

- Prometheus UI & rules: `http://localhost:9090`
- Grafana dashboard (anonymous viewer enabled for local/CI demos): `http://localhost:3000`

Tear down cleanly when finished:

```bash
docker compose -f docker-compose.observability.yml down -v
```

## Limitations & Measurement Boundary (ADR 0016)

Per [ADR 0016](../../../docs/decisions/0016-pipeline-reliability-study.md):

- **Primary study timings come from monotonic timestamps in the Python harness**,
  not from Prometheus scrape-resolution samples.
- **This stack is ephemeral** — it demonstrates local/CI instrumentation without
  hosted services or credentials and is not a long-running production monitoring
  system.
