# 0015. Pix descriptive study is specified before any numbers are computed

**Status:** Proposed (pre-specification recorded before data extraction)
**Date:** 2026-12-29

## The situation

The Banco Central do Brasil (BCB) publishes monthly Pix transaction statistics as open
data (`Pix_DadosAbertos`, ODbL). Earlier research notes
(`docs/research/brazilian-digital-economy.md`, section 05) flagged that naive causal
questions ("did Pix kill TED/DOC or cards?") cannot be identified from aggregate monthly
series alone, and that the BCB OData service has specific query quirks and unresolved
accounting differences between SPI and on-us transactions.

This record fixes the descriptive scope, query contract, validation gates, and
non-causal boundaries **before** any table is loaded or any figure is computed, matching
the discipline of decisions `0010` and `0011`.

## The decision

**Question (strictly descriptive, no causal claim).** How did monthly Pix transaction
volume, value, and average ticket evolve across person-to-person (P2P), person-to-business
(P2B), and business-to-business (B2B) flows in Brazil, and how much does volume
concentrate by region/municipality over the observed period? No claim is made about
substitution of TED, DOC, boletos, or cards unless a separate reconciliation design is
pre-specified.

**Primary source and query contract.**
- Endpoint: BCB Olinda OData `Pix_DadosAbertos` (`EstatisticasTransacoesPix` and/or
  `TransacoesPixPorMunicipio`).
- Month filter rule: `$filter=AnoMes eq 202401` — `AnoMes` must be passed as an
  **unquoted integer**, not a string, and paginated deterministically with `$top` and
  `$skip` (avoiding the BCB `Database=@d` parameter quirk documented in
  `docs/research/brazilian-digital-economy.md`).
- Raw storage: every raw column lands in PostgreSQL `raw` as `TEXT` (decision `0001`),
  and casts happen only in dbt staging via `safe_cast` macros.
- Licence: ODbL (`docs/decisions/0012-open-data-licences-and-attribution.md`). Raw files
  are downloaded on demand, never committed to git; only tested aggregates are exported
  to `web/src/data/`.

**Mandatory verification gates before any chart is published.**
1. Confirm exact units (thousands vs raw counts, BRL vs BRL millions) directly against
   the BCB OData metadata and a cross-check sample.
2. Reconcile municipality-level totals against national monthly totals and document any
   suppression or residual gap explicitly as a dbt test (fail if residual exceeds a fixed
   tolerance).
3. Document whether on-us (intra-institution) transactions are included or excluded in
   the chosen resource; do not pool SPI-only and total-Pix series.
4. Confirm the formal definition of `QT_PES_*` (unique users vs active accounts/keys) in
   the BCB data dictionary before computing any per-user metric.

**What this study will not claim.**
- No causal effect of Pix on card, TED, DOC, or cash usage.
- No inference about individual-level financial inclusion from aggregate counts.
- No unverified extrapolation outside the downloaded `AnoMes` range.

## What it costs

- **Descriptive only.** Unlike decisions `0010` and `0011`, there is no null hypothesis
  test here; the credibility comes from ingestion discipline, reconciliation tests, and
  honest disclosure of BCB metadata gaps.
- **Blocked on source verification.** Several BCB field definitions and unit conventions
  remain `[NOT VERIFIED]` until the first live collector run inspects the metadata.
- **Lower priority than hardening existing pipelines.** Per
  `docs/research/2026-12-critical-review.md`, operationalising the existing Focus/CVM
  refreshes and container/backup drills takes precedence over adding a seventh study.

## Live verification status (2026-12-30)

- **Pipeline implemented (`PR #94`, `PR #95`):** collector, all-`TEXT` loader, 64-bit
  dbt staging/mart models (`safe_bigint`), singular reconciliation tests, 26 offline unit
  tests, and `.github/workflows/refresh-pix.yml` are merged in `main` under
  `projects/08-pix-descriptive/`.
- **Query contract clarification from live `$metadata`:** both
  `EstatisticasTransacoesPix` and `TransacoesPixPorMunicipio` are OData V4
  FunctionImports requiring `(Database=@Database)?@Database='YYYYMM'` and
  `(DataBase=@DataBase)?@DataBase='YYYYMM'` respectively, combined with
  `$filter=AnoMes eq YYYYMM` to prevent the BCB all-months parameter quirk.
- **Publication paused (blocked upstream):** while control endpoints on
  `olinda.bcb.gov.br` (`ExpectativasMercadoAnuais`, `PixUsuariosCadastradosDICT`,
  `$metadata`) return `HTTP 200` in under 1 s, both Pix transaction FunctionImports
  returned `HTTP 500` (Actions run `#52755342962`) or `HTTP 504` / timeouts across
  `202011`, `202012`, `202401`, and `2024-01`. Per the strict evidence rule, no numbers
  or charts are published until a live run completes all four gates.
