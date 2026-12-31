# Applied Data Science

**Reproducible Studies in Data Science**

[![CI](https://github.com/AndersonTavares0/applied-data-science/actions/workflows/ci.yml/badge.svg)](https://github.com/AndersonTavares0/applied-data-science/actions/workflows/ci.yml)
[![Publish](https://github.com/AndersonTavares0/applied-data-science/actions/workflows/publish.yml/badge.svg)](https://github.com/AndersonTavares0/applied-data-science/actions/workflows/publish.yml)
[![Refresh Focus data](https://github.com/AndersonTavares0/applied-data-science/actions/workflows/refresh-focus.yml/badge.svg)](https://github.com/AndersonTavares0/applied-data-science/actions/workflows/refresh-focus.yml)
[![Refresh CVM data](https://github.com/AndersonTavares0/applied-data-science/actions/workflows/refresh-cvm.yml/badge.svg)](https://github.com/AndersonTavares0/applied-data-science/actions/workflows/refresh-cvm.yml)
[![Live site](https://img.shields.io/badge/live-site-1f6feb?logo=githubpages&logoColor=white)](https://AndersonTavares0.github.io/applied-data-science/)
[![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![dbt](https://img.shields.io/badge/dbt-PostgreSQL-FF694B?logo=dbt&logoColor=white)](https://www.getdbt.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Code: MIT](https://img.shields.io/badge/code-MIT-2ea44f)](LICENSE)
[![Data: CC BY-NC-SA 4.0](https://img.shields.io/badge/data-CC%20BY--NC--SA%204.0-important)](docs/acknowledgements.md)

Eight data projects, from raw table to published result — six on public operational and macroeconomic datasets (Olist, Banco Central/IBGE, CVM), one pipeline-reliability study on a synthetic CI fixture (Project 07), and one edge-AI viability study pairing real GPU telemetry with a hypothetical SME workload (Project 09). Each study starts with a question, walks through the evidence in four or five steps, and states what the data cannot prove. Every page has a summary, a step-by-step walkthrough with calculations and code, and a full technical report.

I am a data science student with a background in infrastructure, cloud and DevOps.

**Main cases**

- **[São Paulo–Rio delays](https://AndersonTavares0.github.io/applied-data-science/projects/route-or-period).** Rio looked like a bad route. Almost all of the extra delay happened in two quarters; the data do not show the cause.
- **[Pipeline from scratch](https://AndersonTavares0.github.io/applied-data-science/projects/pipeline-reliability).** Ten rebuilds on empty machines gave the same result, and 15 faults caused on purpose were noticed. The sample is synthetic and the tests are few.

> **Why numbering jumps from 07 to 09:** Study 08 (Pix, `projects/08-pix-descriptive/`) is built and tested in the repository, but paused and unpublished because the Banco Central Olinda Pix FunctionImports return `HTTP 500`/`504` errors; no numbers are published until live verification gates pass (see [decision 0015](docs/decisions/0015-pix-descriptive-design.md)).

Start with the live site: [applied-data-science](https://AndersonTavares0.github.io/applied-data-science/) (also in Portuguese at [pt/](https://AndersonTavares0.github.io/applied-data-science/pt/)).

The published site is a static React application in [`web/`](web/). Docker container and volume names, and the dbt profile/schema, keep the original `ds-portfolio` / `portfolio` identifiers so existing local environments keep working.

## The studies

| # | Study | Data scope | Question | Headline result |
|---|---|---|---|---|
| 01 | [E-commerce Performance & Fulfillment Analytics](https://AndersonTavares0.github.io/applied-data-science/projects/retail-analytics) | Olist (99,441 orders, 2016–2018) | Which factors are associated with satisfaction and repeat purchase? | 96.9% buy once (R$ 16.0M recorded payments, not realized revenue); 6.77% late (2.27★ vs 4.29★); lateness concentrates on SP→RJ |
| 02 | [Late-Delivery Risk Prediction & Temporal Validation](https://AndersonTavares0.github.io/applied-data-science/projects/late-delivery) | Olist (43,691 train / 32,150 holdout) | Can orders be ranked at checkout without leaking the future? | Holdout ROC AUC 0.723, AP 0.109 (rolling-origin mean 0.613); **no-go** as a production queue |
| 03 | [Customer Complaint Topic Modeling & Comparative Analysis](https://AndersonTavares0.github.io/applied-data-science/projects/voice-of-customer) | Olist (9,139 written 1–2★ complaints) | What do late and on-time customers complain about? | Delivery timing/waiting is 57.3% of late vs 24.8% of on-time complaints in a selected corpus |
| 04 | [Is Late Delivery the Route or the Period?](https://AndersonTavares0.github.io/applied-data-science/projects/route-or-period) | Olist (within-seller SP→RJ vs SP→SP) | Does lateness travel with the São Paulo → Rio route, or with the calendar? | Same-seller gap +21.4 pp in 2017 Q4–2018 Q1 vs +0.7 pp outside it (post hoc window; cause unobserved) |
| 05 | [Does the Focus Survey Beat a Naive Rule?](https://AndersonTavares0.github.io/applied-data-science/projects/focus-vs-naive) | BCB Focus & IBGE IPCA (24 targets, ODbL) | Does the Focus survey median beat two rules that need no survey? | Lower RMSE at every origin (rel. 0.48–0.96), but 0/7 distinct headline tests survive Holm; one pre-specified sensitivity crosses at 0.049 |
| 06 | [Did Leverage Predict a Fall in Interest Coverage?](https://AndersonTavares0.github.io/applied-data-science/projects/cvm-leverage) | CVM filings (235 paired firms, ODbL) | Did interest coverage fall more (2020–2025) at firms highly leveraged in 2020? | No evidence of a difference: Δ +0.44 (95% CI −0.63 to 1.46, p = 0.106); 139 of 374 firms leave the panel |
| 07 | [Pipeline Reliability & Reproducibility](https://AndersonTavares0.github.io/applied-data-science/projects/pipeline-reliability) | Synthetic CI fixture (`ubuntu-24.04`) | How reproducible and recoverable is the verification pipeline on fresh runners? | 10/10 rebuilds (95% CI 69.2%–100%, median 31.07 s, 1 SHA-256); 5/5 detection & recovery across 3 fault scenarios (95% CI 47.8%–100% each) |
| 09 | [Edge SLM Viability & Risk Decision Study](https://AndersonTavares0.github.io/applied-data-science/projects/slm-viability) | Real GTX 1050 Ti telemetry + hypothetical *VarejoSul* Ops SME | Does a 4 GB local SLM beat budget cloud APIs, and when do chains/chatbots fail? | At 21.75M tokens/mo, `gemini-2.5-flash-lite` is $3.30 vs $83.57 local (cloud won 10,000/10,000 draws); strict JSON Schema 30/30 vs 18/30 (Wilson 95% CIs 88.6–100% vs 42.3–75.4%); security suites unmeasured (`ready`); telemetry pinned from [`llm-research-bench`](https://github.com/AndersonTavares0/llm-research-bench) |

*Study 08 (`projects/08-pix-descriptive/`) is implemented in the repository and paused upstream on the BCB Olinda API.*

## Why the result is credible

- **Leakage and time discipline (Olist, P01–P04).** Project 02 enforces an explicit checkout-time feature allow-list in code and tests, matures training labels three months before the cutoff, and reports rolling-origin evaluation alongside the single holdout.
- **Internal pre-specification, multiple testing, and attrition (public data, P05–P06).** Hypotheses, benchmarks, and sensitivity rules are committed in `docs/decisions/` before computing results; Project 05 applies Holm correction across horizons and Project 06 reports all 139/374 panel exits by baseline leverage group.
- **Fresh-runner reproducibility and fault injection (engineering, P07).** A raw layer keeps every column as `TEXT`, staging casts safely via macros, CI runs `dbt build` on a synthetic fixture with backup/restore drills and `mock_provider` Terraform validation, and `study-reliability.yml` measures 25 clean-runner rebuild and fault-injection trials with exact Clopper–Pearson intervals.
- **SHA-256-pinned hardware telemetry and explicit evidence tiers (applied AI, P09).** Upstream GPU measurements from [`llm-research-bench`](https://github.com/AndersonTavares0/llm-research-bench) are verified by SHA-256, dated tariffs are explicit, modeled/extrapolated figures are separated from measured ones, and unmeasured security suites are marked `ready` rather than assumed safe.
- **Negatives and licences stay visible.** Every study states its limits — no-go verdicts, selected corpora, post hoc windows, synthetic fixtures, and hypothetical workloads — while Olist data (CC BY-NC-SA) is never committed and BCB/CVM data (ODbL) is attributed ([decision 0012](docs/decisions/0012-open-data-licences-and-attribution.md)).

## Stack

| Layer | Tools |
|---|---|
| Warehouse and modelling | PostgreSQL, dbt, SQL |
| Analysis and evaluation | Python 3.12, pandas, scikit-learn, statsmodels, scipy |
| Text | scikit-learn LDA, custom Portuguese normalisation, compositional tests |
| Site | React 19, TypeScript, Vite, Tailwind, Recharts, Lucide |
| Delivery | GitHub Actions, GitHub Pages, static JSON data contract, Terraform (`mock_provider`), ephemeral Prometheus/Grafana |

## Run it

Requires [uv](https://docs.astral.sh/uv/), Docker, and Node.js 22.

```bash
git clone https://github.com/AndersonTavares0/applied-data-science.git
cd applied-data-science
cp .env.example .env
uv run python tasks.py doctor      # toolchain and environment
uv run python tasks.py setup       # dependencies, database, dataset
uv run python tasks.py load        # CSVs -> the raw schema
uv run python tasks.py dbt-build --olist  # Olist models and tests
uv run python tasks.py test        # Python tests

# With the public data and the AI snapshots loaded too, `pipeline` runs everything:
uv run python tasks.py focus       # Banco Central and IBGE (needs network)
uv run python tasks.py cvm         # CVM filings (needs network)
uv run python tasks.py slm-load    # pinned AI measurements
uv run python tasks.py pipeline    # load -> dbt build -> charts -> train/topics -> tests
uv run python tasks.py slm-analyze # regenerate Project 09 Edge SLM viability report
uv run python tasks.py db-backup-verify  # dump, SHA-256, restore into throwaway DB, verify mart row counts
```

Build the site:

```bash
cd web
npm ci
npm run dev        # http://localhost:5173/applied-data-science/
npm run build      # typecheck + production bundle in web/dist
npm run preview
```

Regenerate the site data after rebuilding all required marts and report artefacts with `uv run python tasks.py web-export`. `uv run python tasks.py web-build` builds from the repository root.

To refresh Projects 01–03 from the Olist data alone, run `setup` and then:

```bash
uv run python tasks.py load
uv run python tasks.py dbt-build --olist
uv run python tasks.py train
uv run python tasks.py topics
uv run python tasks.py web-export --project p01 --project p02 --project p03
```

The dataset is about 126 MB and is not committed. CI needs no local dataset: it runs ruff, the Python test suite, a dbt parse, a synthetic-fixture `dbt build` plus SLM snapshot `dbt build` in a Postgres service container and a backup/restore drill, a `terraform` job (`mock_provider` + observability config validation), and the frontend typecheck/build with dist SEO/link verification from committed JSON. The 25-trial reliability study runs on demand via `.github/workflows/study-reliability.yml`.

## Repository map

```
projects/01-retail-analytics/   E-commerce Performance & Fulfillment Analytics
  dbt_project/                   staging, marts, 99 Olist data tests (11 singular)
  src/retail/                    config, dataset manifest, download, load
  scripts/                       download, load, chart generation
  tests/                         Python tests, no network or database

projects/02-late-delivery/      Late-Delivery Risk Prediction & Temporal Validation
  src/late_delivery/             feature contract, temporal splits, evaluation
  scripts/train_model.py         model selection, metrics, figures
  reports/                       metrics, feature importance, artifacts
  tests/                         contract, split, metric and pipeline tests

projects/03-voice-of-customer/  Customer Complaint Topic Modeling & Comparative Analysis
  src/voice/                     normalisation, LDA, proportion tests
  scripts/analyze_reviews.py     topics, prevalence, coherence, stability
  reports/                       scope, terms, prevalence, groups, k-sensitivity
  tests/                         pure Python, no network or database

projects/04-route-or-period/    Within-seller route and post hoc episode analysis
projects/05-focus-vs-naive/     Focus survey median against naive IPCA benchmarks
projects/06-cvm-leverage/       Leverage and interest-coverage panel study
projects/07-pipeline-reliability/  Pipeline reliability & reproducibility study
  src/reliability/                 7-stage harness, fault injectors, fingerprint, stats
  infra/terraform/                 AWS IaC module + mock_provider tests
  observability/                   ephemeral Prometheus + Grafana stack
  reports/                         committed 25-trial summary JSON and raw CSV
  tests/                           offline unit tests, no network or database

projects/08-pix-descriptive/    Pix descriptive study (implemented; paused on BCB Olinda API)
projects/09-slm-viability/         Edge SLM viability & risk decision study (MIT bridge from llm-research-bench)
  data_snapshot/                   SHA-256 verified upstream telemetry and dated 2026 tariff table
  src/slm_viability/               ingest, Pareto, M/G/1 capacity, TCO Monte Carlo, LOO-CV ML, decision rubric
  scripts/analyze.py               runs full decision engine and writes reports/slm_viability.json
  reports/                         committed slm_viability.json report artifact
  tests/                           offline unit tests, no network or database

web/                            published React site
  src/data/                     committed JSON exports of tested marts
  src/content/                  typed EN/PT copy
  src/components/charts/        Recharts data plates
  src/home/, src/story/         home and the step-by-step project pages
  src/pages/                    technical reports, about
  scripts/export_data.py        the only database step the site needs

docs/                           metrics, decisions, data dictionary, architecture, runbooks/, ci-fixture.md
data/                           downloaded input, never committed
tasks.py                        the analysis entry point
```

## Documentation

| | |
|---|---|
| [Architecture](docs/architecture.md) | how the pieces fit, and why they are separated |
| [Metrics](docs/metrics.md) | what every published number means — and does not mean |
| [Data dictionary](docs/data-dictionary.md) | every table and column, with grain and caveats |
| [dbt docs](https://AndersonTavares0.github.io/applied-data-science/dbt-docs/) | the model lineage, descriptions and tests of every project (metadata only, no data) |
| [Decisions](docs/decisions/) | the evidence behind each methodological choice |
| [Contributing](docs/CONTRIBUTING.md) | the workflow, and what a complete change looks like |

The decision log is the best place to see the reasoning: why raw columns stay text, why the order is the analysis grain, why late delivery is measured in whole days, why labels must mature, and why the first “better” model was withdrawn.

## Licence and data

Code is MIT. The Olist dataset is **CC BY-NC-SA 4.0**: non-commercial, share-alike, and not redistributed here. See [acknowledgements](docs/acknowledgements.md) for provenance and attribution.
