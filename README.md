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

**Applied Data Science** is a portfolio of reproducible studies on real data. Each one has a written case study, committed figures, reproducible SQL, and an explicit account of what the data cannot support.

**Three collections, eight published studies**

- **Olist e-commerce operations** (studies 01 to 04): 99,441 orders from September 2016 to October 2018, nine related tables. One thread: *late delivery is where the observed review-score gap concentrates.* The studies measure the association, predict lateness, read the complaint text and test whether the gap survives sellers and time (a post hoc episode split).
- **Tested claims** (studies 05 and 06): Brazilian public data (Banco Central, IBGE, CVM) where the rules, groups and tests were written into the repository **before** any result (an internal pre-specification recorded in git, not an external registry entry). Both ended in "no evidence of a difference", and both are published as such.
- **Reliability & ML Systems** (studies 07 and 09; study 08 Pix is built in-repo and paused pending upstream BCB Olinda stability): study 07 is a pre-specified descriptive case study measuring how reproducibly and recoverably this repository's own verification pipeline runs on fresh GitHub-hosted `ubuntu-24.04` runners, paired with mocked Terraform IaC checks and an ephemeral Prometheus/Grafana stack; study 09 bridges SHA-256 verified physical GTX 1050 Ti telemetry from [`AndersonTavares0/llm-research-bench`](https://github.com/AndersonTavares0/llm-research-bench) into Pareto viability, M/G/1 queueing, TCO Monte Carlo, and `Go / Conditional / No-Go` edge SLM decisions.

**What it shows**

- A raw layer that keeps every column as text, staging that casts safely, and a dbt project of tested models, run in CI on a small synthetic fixture on every pull request.
- Scheduled GitHub Actions refreshes of the public-data sources (the two refresh badges above show the last run), a `terraform` CI job validating the AWS IaC module with `mock_provider` and observability configs, and a dedicated `study-reliability.yml` workflow for 25-trial reproducibility and fault-injection drills. A refresh reloads and tests the data; the published study results are computed once and are not recalculated by it.
- Decision records written before results (`docs/decisions/`), metric definitions in one place (`docs/metrics.md`), and a limitations section on every study.
- Licences handled on purpose: the Olist data is CC BY-NC-SA and is never committed; the Banco Central and CVM data are ODbL and credited (decision 0012).

Start with the live site: [applied-data-science](https://AndersonTavares0.github.io/applied-data-science/).

The published site is a static React application in [`web/`](web/); the original Quarto reports remain in [`site/`](site/) as an archive but are no longer deployed. Docker container and volume names, and the dbt profile/schema, keep the original `ds-portfolio` / `portfolio` identifiers so existing local environments keep working.

## At a glance

| | |
|---|---|
| Dataset | Olist, 99,441 orders, Sep 2016–Oct 2018 |
| Recorded payment value | R$ 16.0M — payment records, **not** realized revenue after refunds |
| Late deliveries | 6.77% (6,535 / 96,476 delivered orders) |
| Prediction holdout | 32,150 orders; ROC AUC 0.723; average precision 0.109 |
| Complaint corpus | 9,139 written 1–2★ complaints from delivered orders |
| Site | React 19 + TypeScript + Tailwind, EN/PT, light/dark, GitHub Pages |

## The studies

| # | Study | Question | Headline |
|---|---|---|---|
| 01 | [E-commerce Performance & Fulfillment Analytics](https://AndersonTavares0.github.io/applied-data-science/projects/retail-analytics) | Which factors are associated with satisfaction and repeat purchase? | 96.9% of customers buy once; lateness concentrates on one crossing, mostly in two quarters |
| 02 | [Late-Delivery Risk Prediction & Temporal Validation](https://AndersonTavares0.github.io/applied-data-science/projects/late-delivery) | Can orders be ranked at checkout without leaking the future? | Modest ranking signal; **no-go** as a production queue |
| 03 | [Customer Complaint Topic Modeling & Comparative Analysis](https://AndersonTavares0.github.io/applied-data-science/projects/voice-of-customer) | What do late and on-time customers complain about? | Delivery timing and waiting: 57.3% of late vs 24.8% of on-time complaints |
| 04 | [Is Late Delivery the Route or the Period?](https://AndersonTavares0.github.io/applied-data-science/projects/route-or-period) | Does lateness travel with the São Paulo → Rio route, or with the calendar? | Same-seller gap +21.4 pp in 2017 Q4–2018 Q1, +0.7 pp outside it |

A second collection, on Brazilian economic data, is not about Olist:

| # | Study | Question | Headline |
|---|---|---|---|
| 05 | [Does the Focus Survey Beat a Naive Rule?](https://AndersonTavares0.github.io/applied-data-science/projects/focus-vs-naive) | Does the Focus survey median compiled by the Banco Central beat two rules that need no survey? | Lower RMSE at every origin (relative 0.48 to 0.96), but no headline test cell survives the Holm correction with 24 targets (7 distinct tests in 8 cells); one pre-specified sensitivity crosses at 0.049. Data: Banco Central do Brasil and IBGE, open (ODbL) |
| 06 | [Did Leverage Predict a Fall in Interest Coverage?](https://AndersonTavares0.github.io/applied-data-science/projects/cvm-leverage) | Among non-financial listed companies, did interest coverage fall more between 2020 and 2025 at those that were highly leveraged in 2020? | No evidence of a difference (n = 235): the point estimate is +0.44, the opposite direction, with a 95% interval of -0.63 to 1.46 (p 0.106) that includes zero. Data: CVM open data (ODbL) |

A third collection examines operational reliability and ML systems engineering (Project 08 Pix is built in-repo and paused pending upstream BCB Olinda stability):

| # | Study | Question | Headline |
|---|---|---|---|
| 07 | [Pipeline Reliability & Reproducibility](https://AndersonTavares0.github.io/applied-data-science/projects/pipeline-reliability) | How reproducible and recoverable is this repository's verification pipeline on fresh runners? | 10/10 verification-pipeline rebuilds on the synthetic fixture (median 31.07 s, 1 unique SHA-256); 5/5 detection and recovery across 3 fault scenarios (wide CIs; synthetic-fixture case study) |
| 09 | [Edge SLM Viability & Risk Decision Study](https://AndersonTavares0.github.io/applied-data-science/projects/slm-viability) | Does a 4 GB local SLM beat budget cloud APIs, and when do multi-agent chains or chatbots fail? | At *VarejoSul Ops* (`21.75 M` tok/mo), `gemini-2.5-flash-lite` (`$3.30/mo`) beats Local Edge 4h ops (`$83.57/mo`) with `P(Edge wins) = 0.0%` (10,000 draws); `pt-BR` fertility tax reaches `+111.8%` (`SmolLM2`) vs `+22.7%` (`Gemma-4:E2B`) |

Every page is also available in Portuguese: [pt/](https://AndersonTavares0.github.io/applied-data-science/pt/).

## What the studies found

### 01 · E-commerce Performance & Fulfillment Analytics

- **Recorded payment value is R$ 16.0M.** That is the gross value in the payment table, including freight and 1,234 cancelled/unavailable orders that still had a payment record. It is not realized revenue: there is no refund, cost or margin data.
- **Almost every customer in this window bought once.** 93,099 of 96,096 customers placed exactly one order (96.88%); 2,997 ever placed a second (3.12%). Ordering again in the next calendar month is **0.48%**, not a 30-day retention rate, and the 25-month window truncates later returns, so this describes the window rather than proving nobody returned.
- **Lateness is 6.77%** (6,535 / 96,476 delivered orders). Late orders average 2.27 stars against 4.29 for on-time orders.
- **The lane matters as a description, not a proven cause.** São Paulo → Rio is late 14.17% of the time against 4.66% within São Paulo, pooled over 25 months; Project 04 shows the gap falls mostly in 2017 Q4 to 2018 Q1. The data localise the problem to the crossing; they do not identify the carrier, the hand-off, or the cause, and seller quality is not ruled out. The report recommends investigating the crossing, not blaming sellers.
- **RFM is reported but weak.** With 96.9% of customers ordering once, frequency is a count capped at five, not a meaningful quintile.

### 02 · Late-Delivery Risk Prediction & Temporal Validation

- **Checkout data can rank late orders.** On 32,150 temporal holdout orders, logistic regression reaches ROC AUC **0.723** (95% bootstrap interval 0.711–0.737) and average precision **0.109** (0.099–0.121). At 10% review capacity it captures 27.8% of late orders at 12.3% precision, **2.78×** the 4.42% base rate.
- **Labels must mature before training.** The mature training set is 43,691 orders at 5.61% late. A cutoff that kept only already-delivered orders would drop the much higher-late-rate tail still in flight.
- **The model underestimates the rate.** The mean prediction is 3.38% against 4.42% observed, with calibration slope 1.01 and intercept +0.33. The score is a ranking, not a risk percentage.
- **The holdout has been reused.** Three earlier committed designs scored AUC 0.724, 0.708 and 0.685 on the same orders, and the current feature encoding came after the 0.685 result. Mean rolling-origin AUC, the check that does not use this holdout, is **0.613** (0.605 before the change), so 0.723 may be optimistic.
- **No-go for deployment.** Logistic regression wins rolling-origin selection on average and the paired holdout comparison, but boosting is slightly ahead at the most recent origin. Yield varies by month, and a production decision requires intervention costs and a prospective pilot.

### 03 · Customer Complaint Topic Modeling & Comparative Analysis

- **Delivery complaints are more common among late orders.** Delivery timing and waiting make up **57.3%** of late complaints and **24.8%** of on-time complaints. Product topics account for **47.9%** of on-time complaints and **7.7%** of late complaints. A topic mixing full non-receipt with missing items stays in the mixed group. Counting it as delivery gives 80.9% vs 43.3%.
- **The corpus is selected.** Late orders are 6.8% of deliveries and 29.7% of written low-star complaints. Written comments come from 57.6% of late orders and 39.1% of on-time orders. The comparison describes complaints within this corpus. It is not a customer survey and carries no causal claim.
- **The broad contrast survives alternative summaries.** It appears with four topics and when summing all topic weights. The exact partition varies by seed (mean adjusted Rand index 0.192). Six topics were kept for interpretation; coherence peaks at four or five. The refreshed labels were reviewed against top terms, and the earlier human audit does not validate the new labels.

### 04 — Is Late Delivery the Route or the Period?

- **Within the same sellers, the gap concentrates in a post hoc episode.** Comparing São Paulo → Rio against within-São Paulo orders from the same sellers, the lateness gap is **+21.4 pp** inside 2017 Q4–2018 Q1 versus **+0.7 pp** outside it.
- **Not a clean route-versus-period test.** The two-quarter window was chosen after reading the time series (a post hoc episode split). Other destinations also worsened during that period, so the data localise the spike to that crossing and window without isolating the carrier, hand-off, or underlying cause.

### 05 — Does the Focus Survey Beat a Naive Rule?

- **Lower RMSE, no Holm-adjusted rejection.** Across 24 annual IPCA targets (2002–2025), the Focus survey median compiled by the Banco Central posts lower RMSE at every horizon than the naive rules (relative RMSE **0.48 to 0.96**).
- **No evidence of a difference after correction in the headline.** The eight headline cells contain seven distinct tests (the two January benchmarks coincide) and 0 reject under the Holm adjustment across 24 targets, so the study does not reject the null of equal accuracy. One pre-specified sensitivity (without 2015 and 2021) crosses at Holm 0.049; it is reported beside the headline, not as a headline result. Rules and tests were written as an internal pre-specification recorded in git before any result was computed.

### 06 — Did Leverage Predict a Fall in Interest Coverage?

- **No evidence of a difference in the paired panel.** Among **235** paired non-financial listed companies (2020 to 2025), the point estimate is **Δ +0.44** (the opposite direction of a fall), with a 95% confidence interval of **−0.63 to 1.46** (p = **0.106**) that includes zero.
- **Attrition is reported explicitly.** **139 of 374** companies leave the panel between the two years (127 lack a filing in one of the two years and 12 have filings in both). Attrition is broken out by baseline leverage group across all four stages in the report and site export. As in Project 05, the rules and tests were committed as an internal pre-specification recorded in git prior to running the comparison.

### 07 — Pipeline Reliability & Reproducibility

- **Verification-pipeline reproducibility on the synthetic fixture (RQ1, n = 10).** On fresh `ubuntu-24.04` runners with caches disabled (run `52748210516`, commit `c75d0bb`), **10/10** verification-pipeline rebuilds on the synthetic fixture succeeded (exact Clopper–Pearson 95% CI **69.2%–100%**) in a median **31.07 s** (IQR **12.90 s**, range **27.48–43.83 s**) and emitted **1 unique SHA-256** artifact fingerprint (`9ee0c035…50a3e3`).
- **Controlled fault drills (RQ2, n = 5 × 3 scenarios).** All 3 fault scenarios — truncated backup dump (`S1`), fixture schema/value break (`S2`), and stale Focus survey date (`S3`) — were detected **5/5** and recovered **5/5** (95% CI **47.8%–100%** each; median detection **0.36 s**, **11.63 s**, **0.33 s**; median recovery **0.74 s**, **10.16 s**, **0.33 s**).
- **Protocol deviation, environment, and scope.** Initial run `#52747211762` (`806252c`) hit `Permission denied` on `root`-owned `dump.pg` in all 5 `S1` trials during prep; fixed in PR `#91` (`--user uid:gid`) and re-run cleanly. Its raw artifacts were not retained/committed, so it is not independently auditable from the repository. The committed 25-trial matrix was obtained under the stricter invalidity rule (any scenario exception invalidated a trial) and was not re-run after the harness was tightened to invalidate only preparation failures and record post-injection exceptions as valid outcomes; no post-injection exception occurred in the committed trials. The committed environment recorded the `psql` client 16.16; the service container was `postgres:18`. The harness now records `select version()` from the server, image tag/id and CPU/RAM separately. These are descriptive synthetic-fixture case-study measurements, not DORA metrics; Terraform checks use `mock_provider` (no live AWS), and Prometheus/Grafana is ephemeral.

### 09 — Edge SLM Viability & Risk Decision Study

- **VarejoSul Ops TCO (`21.75 M` tok/mo, 15,000 tickets/mo).** Budget cloud (`gemini-2.5-flash-lite`) costs **$3.30/mo** versus **$83.57/mo** for Local Edge at 4h/mo ops (**$13.57/mo** even at 0h/mo sunk ops); cloud won all **10,000 baseline Monte Carlo draws** (`P(Edge wins) = 0.0%`, `seed = 42`; MC P10–P90 `$27.87–$140.76` at VarejoSul volume). The burdened 4h single-node break-even against `gemini-2.5-flash-lite` is **668.10 M tok/mo** — above a single `GTX 1050 Ti`'s 70% daemon capacity ceiling (**330.4 M tok/mo**). Above that ceiling the scenario scales nodes: at `500 M` tok/mo it uses **2 nodes** (`$144.71/mo` edge 4h vs `$75.86/mo` Gemini and `$113.79/mo` GPT-4o-mini); the extrapolation is recorded in [decision 0018](docs/decisions/0018-p09-critical-review-corrections.md).
- **`pt-BR` tokenizer fertility tax.** Portuguese token inflation is **+111.8%** on `SmolLM2:1.7B` (`2.33` vs `1.10` tok/word) versus **+22.7%** on `Gemma-4:E2B` (`1.35` tok/word). Under the `3840 MiB` safe VRAM ceiling, `Gemma-4:E2B (MTP)` (`1510 MiB` peak, `34.3` effective PT words/s) sits at the Pareto knee.
- **Single-pass strict JSON vs multi-agent compounding.** Strict JSON Schema grammar hits **30/30** (`json_object` **18/30**, exact McNemar `p = 0.000488`; Wilson 95% CIs 88.6–100% vs 42.3–75.4%) and completion cap ≥ 512 cures truncation (**24/30 → 30/30**). Chaining 3 agents multiplies tokens ~3.5×; Beta-binomial Monte Carlo gives 21.6% point reliability (95% interval 7.5–43.6%) for `json_object` and 0.0014–2.9% / 1.3–29.2% for JSON-tool low/high, and OOMs if three 2B models co-reside (`4530 MiB > 4096 MiB`).
- **`n8n` + Cloud API vs custom ML, and chatbot `NO-GO`.** Below break-even without an air-gap ban, **`n8n` + deterministic rules + ZDR cloud API** is `GO` (zero GPU ops); custom local SLM is justified only under air-gap/LGPD zero-egress or post-break-even batch volume. Interactive multi-user chatbots ($C \ge 5$) are `NO-GO` on 4 GB edge (~39.8 s deterministic service×5 estimate; ~41.65 s empirical concurrency sensitivity, no measured p95) and all three defensive CWE/CVE/AppSec suites remain `ready` (unmeasured). Quality rework, ZDR cache and batch discounts are separate labelled scenarios; multi-node break-even estimates are extrapolations, not cluster benchmarks.
- **Provenance and scope.** Physical telemetry is snapshotted and SHA-256 verified with **six** pinned files from the MIT-licensed [`AndersonTavares0/llm-research-bench`](https://github.com/AndersonTavares0/llm-research-bench) (commit `d4fbafa025654a6822870e6da178a2d5ce38b504`, single `GTX 1050 Ti` 4096 MiB GPU). Primary `system_metrics.json` values (4 models, e.g. Gemma-4:E2B `1,510 MiB`) and the separate 10-trial empirical benchmark condition (`2,036.7 MiB`) are kept as distinct measured provenance, not conflated. *VarejoSul Ops* is a hypothetical decision scenario; LOO/LOGO Ridge (`n = 7`, constant `ctx_kv_mbit`) reports a conservative `495.22 MiB` OOM margin, the cascade oracle is exploratory on a separate RTX 3060 Ti, and defensive security tracks are unmeasured (`ready`).

## Why the result is credible

- **Leakage is treated as a design constraint.** Project 02 uses an explicit checkout-time feature allow-list; post-purchase fields are forbidden by contract and test.
- **Time is respected.** Training labels are matured three months before the cutoff, and rolling-origin evaluation is reported alongside the single holdout.
- **Uncertainty is part of the result.** Bootstrap intervals, calibration summaries, topic-share confidence intervals and seed refits are published with the estimates.
- **The negatives are visible.** The site states the no-go recommendation, the selected complaint corpus, the unstable topic boundaries, the 25-month window, and the missing carrier/cost data.
- **The pipeline is reproducible.** Raw CSVs are revision-pinned and never committed; PostgreSQL → dbt → Python → JSON → React is scripted end to end.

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
  src/pages/                    home, collection, case studies, about
  scripts/export_data.py        the only database step the site needs

site/                           Quarto archive, retained but not deployed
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
