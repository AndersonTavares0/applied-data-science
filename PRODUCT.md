# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary:** technical hiring managers and tech leads evaluating candidates for data/ML engineering and reliability roles. They arrive from a CV, GitHub or LinkedIn, often on mobile, with about two minutes to decide whether the work is credible and worth opening.
- **Secondary:** engineers and analysts who want to inspect the evidence, reproduce a number or read the limitations.
- **Owner:** Anderson Tavares, presented as a data science student focused on data/ML engineering and reliability, without inflated seniority.

## Product Purpose

The public portfolio of Anderson Tavares. It shows, with evidence anyone can check, how he thinks: the question, what was done, what was found and what the data cannot say. Success is a visitor who can retell one project, and its main limit, after three minutes.

## Positioning

Eight projects, each told as a chain of four or five steps ([decision 0021](docs/decisions/0021-projects-as-reasoning.md)). The home page is the real dbt graph with the list of projects beside it. Two lead: **São Paulo–Rio delays** (analysis) and **Pipeline from scratch** (engineering). Each page has a summary, a detailed reading and a technical report.

What neighbouring portfolios cannot truthfully copy is the combination of real operational data, SHA-256-pinned hardware telemetry, dbt/Python pipelines, explicit evidence tiers (`measured`, `partial`, `ready`, `scenario`), pre-specified rules recorded in ADRs and limitations carried beside every headline.

## Operating Context

- Evaluated in a hiring context, typically in the first two minutes of a portfolio review and then by deeper technical inspection.
- Bilingual: English is the default; Portuguese is available at `/pt` with content parity.
- Existing and linked artifacts: committed JSON exports, reports, ADRs, methodology docs, dbt docs, GitHub repository and reproducible commands.
- Study 08 (Pix) is paused upstream and not published; it appears only as a status note.
- Study numbers remain as identifiers; old project URLs must keep working as compact records or chapter anchors.

## Capabilities and Constraints

- Static React + TypeScript + Vite site published on GitHub Pages from `web/dist`; base path `/applied-data-science/`.
- Data and analytics layer: PostgreSQL + dbt + Python; committed JSON artifacts are the site's data contract.
- Preserve existing data/analytics pipelines, schemas and contracts except where a real correctness or protocol failure requires a change.
- **No new physical hardware measurements:** GPU/bancada-dependent work is declared as a limitation, never simulated as measured data.
- External prices/tariffs require dated primary sources before entering a published scenario.
- Language: English default, Portuguese parity; no unqualified overclaims ("100% certainty", "eliminates"), and scenario/measured evidence must stay separated.
- Addresses of earlier versions (`/archive`, `/method`, `/collections/*`) lead to the current pages.
- All changes arrive by pull request; CI must be meaningful and not merely green.

## Brand Commitments

- Name: **Applied Data Science**; author: **Anderson Tavares**.
- Voice: direct, technical, candid about limits, zero hype; Portuguese and English are equally polished.
- No slogans, no oversized name, no job-seeking message. The author's name is a signature, not a headline.
- Never invent data, credentials, seniority, testimonials or business results.

## Evidence on Hand

- Olist studies 01–04: committed `p01`–`p04` artifacts, dbt models/tests, Python pipelines, reports and ADRs.
- Studies 05–06: committed scorecards/reports, input export scripts and ADRs.
- Study 07: CI reliability reports, trial data, harness, Terraform mock and observability checks; historical trials were collected under a stricter invalid-run rule to be qualified.
- Study 09: SHA-256-pinned `llm-research-bench` snapshots at commit `d4fbafa`, separate `system_metrics` and empirical trial records, committed report and `p09.json`, queueing/Pareto/TCO/ML code and ADRs.
- Study 08: collector, dbt models and 26 offline tests are merged, but no report, web artifact or published numbers exist; BCB Olinda endpoints are unstable.
- Absences not to fabricate: wall-meter power measurements, a real company ticket log, measured defensive cybersecurity suites, a real two-node cluster benchmark, a larger Portuguese fertility corpus, and new physical trials.

## Product Principles

1. **Question first, reasoning in view.** Each step answers one question and leaves one finding. Reading only those tells the project.
2. **Evidence status travels with the claim.** Every number is traceable to a committed artifact and carries its scope and limitation.
3. **Reproducible by construction.** Published figures have scripts/SQL/tests behind them; if a number cannot be traced, fix the artifact or remove the claim.
4. **Engineering proves execution after the narrative.** Pipeline, tests and provenance substantiate the case rather than replacing it.
5. **No combined score.** Projects differ in domain, unit and sample, so their results are never merged.

## Accessibility & Inclusion

- Target WCAG AA: keyboard access, visible focus, semantic headings, non-color-only encoding, alternative data tables/summaries for charts, `prefers-reduced-motion`.
- Mobile-first legibility: chart labels no smaller than 11–12px, touch targets at least 44px where practical, no horizontal-scroll traps on essential tables.
- Bilingual English/Portuguese parity with locale-aware number and date formatting.
