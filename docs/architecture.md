# Architecture

## The shape of the repository

```
applied-data-science/
├── .agents/                      agent procedures scoped to this repository
├── .github/
│   ├── ISSUE_TEMPLATE/           what a useful report looks like
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/                ci.yml, publish.yml, refresh-focus.yml, refresh-cvm.yml, study-reliability.yml
├── data/                         raw CSVs — git-ignored, with a README explaining the source
├── docs/                         governance, metrics, dictionary, decisions, contributing, runbooks/, ci-fixture.md
├── projects/
│   ├── 01-retail-analytics/      Olist warehouse, dbt models and data layer
│   ├── 02-late-delivery/         checkout-time risk model and temporal evaluation
│   ├── 03-voice-of-customer/     selected review corpus and topic analysis
│   ├── 04-route-or-period/       within-seller route/period analysis
│   ├── 05-focus-vs-naive/        Focus survey forecast scorecard
│   ├── 06-cvm-leverage/          leverage and interest-coverage study
│   ├── 07-pipeline-reliability/  reliability harness, mocked Terraform IaC, ephemeral observability, study reports
│   └── 09-slm-viability/         edge SLM viability & risk study (SHA-256 verified MIT bridge from llm-research-bench)
├── web/                          the published React site (TypeScript + Tailwind)
│   ├── src/data/                 committed JSON exports of the tested marts
│   ├── src/content/              typed EN/PT copy
│   ├── src/components/charts/    Recharts plates and custom figures
│   ├── src/pages/                home, routed case studies, about
│   └── scripts/                  export_data.py, spa-fallback.mjs
├── site/                         Quarto archive of the original reports — not deployed
│   ├── reports/01-retail-analytics/  the report, the memo, and their figures
│   ├── pt/                       the same pages in Portuguese
│   ├── _quarto.yml               shared configuration
│   ├── _quarto-en.yml            the English profile
│   ├── _quarto-pt.yml            the Portuguese profile
│   └── theme/                    the original light/dark rules
├── AGENTS.md                     the rules an agent (or a person) works to here
├── README.md                     project landing page
├── docker-compose.yml            PostgreSQL, and nothing else
├── pyproject.toml                dependencies and tool configuration
├── tasks.py                      the task runner — works the same on Windows and Linux
└── uv.lock                       pinned dependency versions
```

The website is a React application rooted at `web/`. It is deliberately a
separate build from the analysis: `web/scripts/export_data.py` reads the tested
marts and the Project 02–09 report artifacts once and writes JSON into
`web/src/data/` (including `p09.json`), so the site build never needs PostgreSQL
or the 126 MB dataset.
The committed JSON is the contract between the analysis and the presentation.
`tasks.py web-export` refreshes it when all of its source marts and report
artifacts are available; `tasks.py pipeline` covers the Olist analyses and does
not download the separate Focus or CVM datasets.

Routing is client-side with React Router under the `/applied-data-science/` base path.
The production build is a static bundle in `web/dist/`; a postbuild step copies
`index.html` to `404.html` so deep links work on GitHub Pages, and the publish
workflow pushes `web/dist` to `gh-pages`. Both languages are routes
(`/projects/...` and `/pt/projects/...`) rather than separate builds, and the
theme is a class on `<html>` backed by CSS variables, so there is one set of
components and one set of numbers.

The Quarto sources under `site/` are retained as the archive of the original
reports. They are no longer rendered or deployed; `tasks.py render` remains for
anyone who wants to inspect the old build.

## How data moves

```
    Kaggle / Hugging Face mirror
              │
              │  scripts/download_data.py
              │  · revision pinned, so the bytes never change under you
              │  · validated by exact byte size and minimum row count
              ▼
        data/raw/*.csv                                    9 files, ~126 MB
              │
              │  scripts/load_raw.py
              │  · every column loaded as TEXT
              │  · chunked, so 126 MB does not need 126 MB of RAM
              ▼
    PostgreSQL   schema: raw                              9 tables, all TEXT
              │
              │  dbt
              ▼
  analytics_staging   stg_*        views  — cast, rename, normalise
              │
              ▼
  analytics_marts     dim_*, fct_*, mart_*   tables — what the report queries
              │
              │  web/scripts/export_data.py      aggregates → committed JSON
              ▼
      React site (web/src) → web/dist → GitHub Pages
```

Four CI and operational verification loops run alongside the main data flow, plus an offline upstream-telemetry bridge for Project 09:

1. **Synthetic CI fixture (`tasks.py dbt-ci`).** Every pull request loads small synthetic datasets for Projects 01, 05, 06 and 08 into a throwaway PostgreSQL 18 container and runs `dbt build` plus `dbt docs generate` without any real data. `tasks.py ci-exports` then runs the database-backed exports there and compares their structure with the committed files (see [ci-fixture.md](ci-fixture.md)).
2. **Backup/restore drill and offline export check.** `tasks.py db-backup-verify` runs `pg_dump`, records its SHA-256 checksum, restores into a throwaway PostgreSQL 18 database, and checks mart row counts against the source. In CI, `web/scripts/export_data.py --check --offline` validates the committed JSON contracts under `web/src/data/` without a database.
3. **Scheduled public-data refreshes.** `.github/workflows/refresh-focus.yml` and `.github/workflows/refresh-cvm.yml` run weekly on throwaway PostgreSQL 18 containers, reload the ODbL sources, run `dbt build`, and emit JSON telemetry artifacts plus a Focus 14-day freshness SLO check (see [runbooks/refresh-failure.md](runbooks/refresh-failure.md)).
4. **Pipeline reliability study, mocked IaC, and ephemeral observability (Project 07).**
   - **Study workflow (`.github/workflows/study-reliability.yml`).** On-demand `workflow_dispatch` runner executing 10 verification-pipeline RQ1 rebuild trials on the synthetic fixture and 15 RQ2 fault-injection trials (5 each for `S1_backup_integrity`, `S2_fixture_schema`, and `S3_freshness_slo`) on fresh `ubuntu-24.04` runners with `postgres:18` and caches disabled, then aggregating raw trial JSONs into `reliability_summary.json` and `reliability_trials.csv` (see [decision 0016](decisions/0016-pipeline-reliability-study.md)).
   - **Terraform CI job (`terraform` in `.github/workflows/ci.yml`).** Runs `terraform fmt -check -recursive`, `terraform init -backend=false`, `terraform validate`, and `terraform test` against `projects/07-pipeline-reliability/infra/terraform/` using `mock_provider` (no AWS credentials and no `apply`), alongside static YAML/JSON validation of the observability configs.
   - **Ephemeral observability stack (`projects/07-pipeline-reliability/observability/`).** Local Docker Compose definition for Prometheus and Grafana paired with `.prom` textfile metrics emitted by `run_trial.py`. Validated in CI (`docker compose ... config` and non-empty `.prom` smoke check in `study-reliability.yml`); not a hosted monitoring service.
5. **Edge SLM telemetry bridge & offline decision export (Project 09).**
   - **SHA-256 verified MIT bridge (`projects/09-slm-viability/data_snapshot/`).** Snapshots `researchData.json` and `quant-cascade-oracle-v1.json` from `AndersonTavares0/llm-research-bench` (pinned commit `d4fbafa025654a6822870e6da178a2d5ce38b504`, MIT licence) alongside dated 2026 tariffs; `slm_viability.ingest` verifies exact SHA-256 digests on every load.
   - **dbt models (`stg_slm_*` / `mart_slm_*`).** `tasks.py slm-load` loads SHA-256-verified snapshots into `raw.slm_*` as exact TEXT contracts; safe-cast staging views (`stg_slm_*`) and marts (`mart_slm_pareto_frontier`, `mart_slm_sweep_envelope`, `mart_slm_tco_baseline`) carry primary-key, unit, and singular tests (excluded from the synthetic Olist `dbt-ci` fixture via `CI_EXCLUDE`).
   - **Offline report & site contract (`p09.json`).** `tasks.py slm-analyze` writes `projects/09-slm-viability/reports/slm_viability.json`, which `web/scripts/export_data.py` exports to `web/src/data/p09.json` and validates offline in CI via `--check --offline`. Post-review TCO/ML corrections are recorded in [decision 0018](decisions/0018-p09-critical-review-corrections.md).

## Why it is separated this way

**Raw is kept raw.** Every column in `raw` is TEXT. Casting, renaming and
normalising happen in the staging layer, in one visible place, covered by tests.
It also stops the silent corruption that happens when a zip-code prefix like
`01001` is inferred as the integer `1001` and every geographic join quietly
returns nothing. See [decision 0001](decisions/0001-raw-columns-stay-text.md).

**Docker runs the database and nothing else.** Python and dbt run natively;
Node builds the site. Containerising the whole stack would make the environment harder to
inspect and slower to iterate on, in exchange for reproducibility that
`uv.lock` already provides for dependencies and `docker-compose.yml` provides
for the database.

**The database is the only stateful thing.** It lives in a named volume, so
`db-down` stops it without losing the 126 MB load, and `db-reset` deletes it
when a genuinely clean start is needed.

**The task runner is Python, not `make`.** `make` is not present on a stock
Windows machine, and this repository is authored on Windows and run on Fedora.
`tasks.py` is pure standard library, so it works before any dependency is
installed, and it exists to serve `retail.io` rather than replace it — the
functions are the interface, the scripts are thin wrappers, and the runner is a
fourth way in that also knows about `.env` and `PYTHONPATH`.

**Tests do not need the network or a database.** Every function in `retail.io`
takes a `files=` override, so the download and validation logic is exercised
against synthetic fixtures. The suite runs in CI on a machine that has never
seen a CSV from Olist.

## Where the boundaries are enforced

| Boundary | Enforced by |
|---|---|
| No credentials or data in git | `.gitignore`, and `data/` is ignored except its README |
| Raw stays TEXT | The loader, plus the safe-cast macros being the only casts in staging |
| Keys are keys | `unique` + `not_null` on every primary key, `relationships` on foreign keys |
| Values are valid | `accepted_values` on statuses, payment types and scores |
| Business rules hold | Singular tests in `dbt_project/tests/` |
| No silent breakage | CI (`ci.yml`) runs lint, tests, offline export contract check (`export_data.py --check --offline`), dbt parsing, and a synthetic-fixture dbt build (`tasks.py dbt-ci`, [ci-fixture.md](ci-fixture.md)) on every pull request |
| Backups actually restore | `tasks.py db-backup-verify` executes a live PostgreSQL 18 `pg_dump`/`pg_restore` drill with SHA-256 checksum and mart row-count verification |
| Open-data freshness | Weekly `refresh-focus.yml` and `refresh-cvm.yml` runs emit JSON telemetry and enforce a 14-day Focus freshness SLO ([runbooks/refresh-failure.md](runbooks/refresh-failure.md)) |
| IaC and observability configs stay valid | `terraform` job in `ci.yml` runs `terraform fmt`/`validate`/`test` (`mock_provider`, no AWS credentials) and parses all YAML/JSON files under `projects/07-pipeline-reliability/observability/` |
| Reproducibility and fault recovery are measurable | `.github/workflows/study-reliability.yml` runs the 25-trial Project 07 protocol (RQ1 deterministic SHA-256 fingerprint + RQ2 S1/S2/S3 fault drills) and smoke-checks the ephemeral observability compose config |
| Upstream SLM telemetry and decision contract stay intact | `slm_viability.ingest` verifies SHA-256 digests on pinned `llm-research-bench` snapshots; `stg_slm_*` / `mart_slm_*` enforce dbt key and singular tests; `export_data.py --check --offline` validates `web/src/data/p09.json` |

The organising principle throughout: **make the wrong thing loud.** A test that
can only fail when something is genuinely broken is worth more than ten that
pass no matter what.
