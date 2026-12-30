# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary:** technical hiring managers and tech leads evaluating candidates for data/ML engineering and reliability roles. They arrive from a CV, GitHub or LinkedIn, often on mobile, with about two minutes to decide whether the work is credible and worth opening.
- **Secondary:** engineers and analysts who want to inspect the evidence, reproduce a number or read the limitations.
- **Owner:** Anderson Tavares, presented as a data science student focused on data/ML engineering and reliability, without inflated seniority.

## Product Purpose

Applied Data Science is Anderson Tavares's public portfolio. It exists to demonstrate, with reproducible evidence, that he can build and verify data/ML systems whose claims are traceable to code, artifacts and explicit limits. Success is a visitor understanding the thesis in about two minutes and opening one of the two anchor cases.

## Positioning

The portfolio is organised as **two anchor cases with a methodological archive**, not a collection of generic tests:

1. **Olist operations case** (studies 01–04): one connected decision story about delivery promises, delay, customer dissatisfaction, complaints, route versus period and the limits of prediction.
2. **Reliability & ML case** (studies 07 and 09): two independent modules — an operational verification/assurance layer and an edge-inference/TCO decision study — under a shared thesis of systems that prove their promises under constraint.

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
- New routes `/archive` and `/method`; all existing routes preserved.
- All changes arrive by pull request; CI must be meaningful and not merely green.

## Brand Commitments

- Name: **Applied Data Science**; author: **Anderson Tavares**.
- Voice: direct, technical, candid about limits, zero hype; Portuguese and English are equally polished.
- Existing editorial identity is to be **evolved, not replaced**; the site is a quiet evidence atlas rather than a SaaS dashboard or marketing landing page.
- Never invent data, credentials, seniority, testimonials or business results.

## Evidence on Hand

- Olist studies 01–04: committed `p01`–`p04` artifacts, dbt models/tests, Python pipelines, reports and ADRs.
- Methodological archive studies 05–06: committed scorecards/reports, input export scripts and ADRs.
- Study 07: CI reliability reports, trial data, harness, Terraform mock and observability checks; historical trials were collected under a stricter invalid-run rule to be qualified.
- Study 09: SHA-256-pinned `llm-research-bench` snapshots at commit `d4fbafa`, separate `system_metrics` and empirical trial records, committed report and `p09.json`, queueing/Pareto/TCO/ML code and ADRs.
- Study 08: collector, dbt models and 26 offline tests are merged, but no report, web artifact or published numbers exist; BCB Olinda endpoints are unstable.
- Absences not to fabricate: wall-meter power measurements, a real company ticket log, measured defensive cybersecurity suites, a real two-node cluster benchmark, a larger Portuguese fertility corpus, and new physical trials.

## Product Principles

1. **Decision and consequence first.** Open with the question, the finding and what it licenses; method and pre-specification are proof, not the headline.
2. **Evidence status travels with the claim.** Every number is traceable to a committed artifact and carries its scope and limitation.
3. **Reproducible by construction.** Published figures have scripts/SQL/tests behind them; if a number cannot be traced, fix the artifact or remove the claim.
4. **Engineering proves execution after the narrative.** Pipeline, tests and provenance substantiate the case rather than replacing it.
5. **Two cases, no artificial combined KPI.** Separate domains, samples and verdicts stay separate.

## Accessibility & Inclusion

- Target WCAG AA: keyboard access, visible focus, semantic headings, non-color-only encoding, alternative data tables/summaries for charts, `prefers-reduced-motion`.
- Mobile-first legibility: chart labels no smaller than 11–12px, touch targets at least 44px where practical, no horizontal-scroll traps on essential tables.
- Bilingual English/Portuguese parity with locale-aware number and date formatting.
