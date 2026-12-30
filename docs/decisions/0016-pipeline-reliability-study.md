# 0016. Pipeline reliability and reproducibility study is specified before measurements

**Status:** Accepted  
**Updated by:** [0020](0020-two-anchor-cases-and-an-archive.md) for the site grouping only (“Collection 03” is now Case 2).  
**Date:** 2026-12-30

## The situation

The repository is called *Applied Data Science* and claims that its studies are
reproducible from committed SQL and code. Market research
(`docs/research/2026-12-market-trends.md`) found that junior infrastructure,
cloud and DevOps roles in Brazil ask for Linux, Git, Docker, CI/CD, a cloud, and
increasingly Terraform/IaC, Kubernetes and observability evidence. The
repository already demonstrates a tested PostgreSQL/dbt/Python pipeline,
GitHub Actions CI, an offline data contract, a backup/restore drill and
scheduled refresh checks. It does not yet measure how reproducible and
recoverable that pipeline is, nor does it show an IaC or observability layer.

This record fixes the protocol for **Project 07 — Pipeline Reliability &
Reproducibility** before any measurement under the protocol is collected. Like
decisions `0010`, `0011` and `0015`, the point is to stop a flattering result
from being selected after seeing the data. The study is descriptive and
pre-specified; it does not test a causal hypothesis.

## The decision

### Identity and scope

- Project directory: `projects/07-pipeline-reliability/`.
- Site slug: `pipeline-reliability`, under a new third collection
  `reliability` — “Reliability & reproducibility” / “Confiabilidade e
  reprodutibilidade”.
- Object of study: **this repository's own verification pipeline** running on
  GitHub-hosted runners with synthetic fixtures. It is a case study of one
  repository, not a benchmark of production systems or other teams.
- Out of scope: Pix (`0015` remains queued), real production incidents,
  cloud account deployment, Kubernetes clusters, security penetration testing,
  developer/AI productivity and team metrics.

### Research questions and study type

**RQ1 — Reproducibility.** From a clean checkout on a fresh runner at a pinned
commit, does the reference verification pipeline complete successfully, what is
the distribution of its rebuild time, and do repeated trials produce the same
deterministic artifact fingerprint?

**RQ2 — Reliability.** Under three controlled, pre-specified faults injected
into the repository's existing verification loops, how often and how quickly
does the system detect the fault and recover to a verified good state?

The study is **descriptive, pre-specified and non-causal**. No null-hypothesis
significance tests, p-values or “elite DORA” labels will be reported. Any
comparison not listed here is exploratory and must be labelled as such.

### Unit of analysis, sample and schedule

- **Unit:** one fresh GitHub-hosted runner job (one trial). Steps inside a trial
  are not independent observations.
- **RQ1:** **10** independent verification-pipeline rebuilds on the synthetic fixture on fresh runners.
- **RQ2:** **5** independent fresh-runner trials for each of **3** fault
  scenarios, for **15** trials.
- **Total:** 25 fresh-runner trials, run from a dedicated study workflow after
  the implementation PR is committed. Fixed sample sizes; no optional stopping
  and no adding trials because a result looks interesting.
- A trial is invalid only if the runner fails to start or preparation
  (dependency installation, fixture mutation/seed, dump creation) fails
  **before** fault injection or the measured verification begins. The harness
  records those as `PreparationError`; any unexpected exception after injection
  is kept as a valid observed outcome (`detected=false, recovered=false`), not
  discarded. The committed 25-trial matrix was obtained under the earlier
  stricter rule (any scenario exception invalidated a trial) and was not re-run
  after this tightening; no post-injection exception occurred in it. Invalid
  trials and deviations are reported; a valid trial whose outcome is a failure
  (e.g. a rebuild fails, a fault is not detected) is data and is **not** dropped.

### Reference pipeline and measurement boundaries (RQ1)

A verification-pipeline rebuild trial on the synthetic fixture runs on a pinned `ubuntu-24.04` GitHub-hosted runner,
with dependency caches disabled for the primary measurement, from a clean
checkout at one pinned commit SHA. Runner image version, OS, CPU/memory,
Python/uv/Node/PostgreSQL/Terraform versions and the run ID are recorded.

The reference verification pipeline executes, in a fixed order:

1. dependency installation (`uv sync --locked`; `npm ci` in `web/`);
2. `uv run ruff check .` and `uv run ruff format --check .`;
3. `uv run pytest`;
4. `uv run python web/scripts/export_data.py --check --offline`;
5. dbt parse and the synthetic-fixture `dbt build` (`tasks.py dbt-ci`) against
   the `postgres:18` service;
6. `tasks.py db-backup-verify --via-docker`;
7. creation of the deterministic artifact fingerprint.

The exact script and stage boundaries are committed in the implementation PR
before the first trial. Any later change is a protocol deviation and is
reported.

**Primary outcomes for RQ1:**

- `rebuild_success`: all required stages exit 0 and expected outputs exist.
- `rebuild_seconds`: wall time from the timestamp immediately after checkout
  completes to the timestamp after the fingerprint is written. Runner queue,
  provisioning, checkout and post-job cleanup are excluded from this number and
  reported separately as context.
- `artifact_fingerprint`: SHA-256 over a canonical serialisation of
  `analytics_marts` tables from the synthetic fixture (table and column names
  plus rows sorted deterministically) and the committed `web/src/data/*.json`
  files. `fingerprint_unique_count` and whether every trial matches the
  precomputed reference fingerprint are reported. Timestamps, paths, run IDs and
  other non-deterministic metadata are excluded by construction.

Secondary descriptive measurements: per-stage durations and runner/queue
context. They do not replace the primary outcomes.

### Fault scenarios and measurement boundaries (RQ2)

Each scenario uses a fresh runner and a fresh temporary database/worktree; no
real Olist/CVM data and no external API calls are involved. Each trial records
`detected` (boolean), `detection_seconds`, `recovered` (boolean) and
`recovery_seconds`. **Detection time** runs from fault activation/state
preparation completion to the failing verification command exiting non-zero.
**Recovery time** runs from detection to a recovery/restore command returning
the system to a verified good state (exit 0). Fixture setup and fault
preparation are excluded from both times; the exact scripts are fixed in the
implementation PR before the first trial.

1. **S1 — backup/restore integrity.** Build the synthetic fixture database, run
   the backup drill so a custom-format dump and checksum exist, then truncate
   the dump file by 50% after checksum recording and before restore
   verification. Detection is the existing verifier failing (checksum/restore or
   row-count failure). Recovery is a new clean `db-backup-verify` run reaching
   `status=ok` with matching table counts.
2. **S2 — synthetic-fixture schema/contract break.** In a temporary copy of the
   CI fixture, remove a required column (or set a value invalid under an
   existing dbt test) — the exact column/value is fixed in the implementation
   commit. Detection is `tasks.py dbt-ci` exiting non-zero on a parse/dbt test
   failure caused by that fault. Recovery is restoring the pinned fixture copy
   and rerunning `tasks.py dbt-ci` to success.
3. **S3 — freshness SLO breach.** Seed the Focus staging fixture with a latest
   `survey_date` older than 14 days, then run the freshness check extracted from
   the refresh workflow. Detection is the check exiting non-zero with an SLO
   breach. Recovery is setting the fixture's latest survey date to within the
   SLO window and rerunning the check to success.

The three scenarios are the three verification loops already documented in
`docs/architecture.md`; they are not a claim that these are the only failures
the system can experience.

### Analysis plan

- RQ1: exact Clopper–Pearson 95% interval for `rebuild_success` out of 10;
  median, interquartile range, minimum and maximum of `rebuild_seconds`, plus
  all 10 raw observations; number of distinct fingerprints and exact hashes.
- RQ2: for each scenario, exact Clopper–Pearson 95% intervals for detection and
  recovery success out of 5; median, IQR, min and max of detection and recovery
  times, reported for trials where the event occurred, with all raw
  observations published.
- n = 10 and n = 5 are chosen for feasibility and bounded CI cost, not for
  statistical power; the report will say the intervals are wide and the study
  is a single-repository case study.
- Raw per-trial results (CSV/JSON), scripts and the analysis code are committed
  in small artifacts under `projects/07-pipeline-reliability/reports/`;
  rejection of hypotheses and negative/ceiling results are reported as observed.

### Instrumentation and engineering acceptance criteria (not study outcomes)

- **Terraform/IaC:** a small AWS module (versioned, encrypted, public-access-
  blocked S3 artifact store; least-privilege IAM role/policy; CloudWatch log
  group) is validated with `terraform fmt -check`, `terraform validate` and
  `terraform test` using `mock_provider` (no AWS credentials, no `apply`). The
  tests are engineering evidence only; mocks do not prove the real AWS API
  accepts the configuration, and this limitation will be stated.
- **Observability:** structured JSON metrics and stage timings from the study
  harness, plus an ephemeral local Prometheus/Grafana demonstration in CI
  (no hosted service, no credentials). Primary timings come from monotonic
  timestamps in the harness, not from scrape-resolution Prometheus samples.
- **Recorded controls:** commit SHA, run IDs, runner image and tool versions,
  trial order, date/time in UTC, and any protocol deviations.

### Prior exposure and deviations

Before this protocol was written, the author viewed historical GitHub Actions
run durations on 2026-12-30 (CI total ~63 s; jobs ~34 s/15 s/51 s; Focus refresh
~217 s; CVM refresh ~57 s) while checking feasibility. These are context, not
study results; the protocol was not blinded to them and the final report will
say so. The implementation PR may fix mechanical details (script names, file
paths, exact fixture column/value, workflow job names) before the first trial;
all such details are committed and timestamped before measurement. Any change
after the first trial is a deviation reported with the results.

## What it costs

- **Generalisation is deliberately narrow.** One repository, one synthetic
  fixture, GitHub-hosted `ubuntu-24.04` runners and no production traffic or
  real incident history. Timings will not transfer to a laptop, another CI
  provider or a production service.
- **Small samples.** n = 10 and n = 5 yield wide intervals; the report will not
  claim precision or significance it does not have.
- **Faults are simulated.** Truncating a dump, removing a fixture column and
  backdating a survey are deterministic drills, not natural incidents. Recovery
  is scripted and may be faster than real remediation; detection may be easier
  than in a system without small fixtures.
- **Ceiling effects are possible.** Existing checks may detect every fault and
  every rebuild may pass; that is a legitimate result and will be reported as
  evidence about this pipeline's guards, not as proof of production reliability.
- **Terraform mocks are not a cloud deployment.** The module is unit-tested and
  syntax/plan-checked without credentials; real AWS acceptance, IAM policy
  limits and cost behaviour remain unverified.
- **Prometheus/Grafana is ephemeral.** The observability stack demonstrates
  instrumentation in CI; it is not a long-running monitored service.
- **No causal claim.** The study describes reproducibility and recovery under
  controlled conditions and does not show that adding Terraform or
  observability caused any outcome, nor that these practices improve hiring.
