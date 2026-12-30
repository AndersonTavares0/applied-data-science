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

The harness does not emit `pipeline_fingerprint_unique_count`,
`pipeline_fingerprint_match` or `pipeline_focus_freshness_age_days` yet. Until it
does, `PipelineFingerprintDrift` and `FocusFreshnessSLOBreach` cannot fire and
their dashboard panels show "No data".

## Ephemeral Local / CI Usage

Ensure a `metrics.prom` file exists in `METRICS_DIR` (default `../reports/metrics`),
then bring the stack up:

```bash
cd projects/07-pipeline-reliability/observability
docker compose -f docker-compose.observability.yml up -d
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
