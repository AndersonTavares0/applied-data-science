# Critical audit of `docs/research/`

**Status:** Audit notes, not a published report. Compiled 2026-12-29 against repository `main` (`7f27c74`).  
**Files audited:**
- `docs/research/brazilian-digital-economy.md` (compiled 2026-12-10; cited as **BDE**)
- `docs/research/next-project-candidates.md` (compiled 2026-12-11; cited as **NPC**)

Tags follow repository convention: **[repo]** = verified directly in this repository; **[NOT VERIFIED]** = not re-confirmed at a primary source by curl in this audit.

---

## Executive summary

Both research documents in `docs/research/` are historical provenance for decisions `0010`–`0012`, and two things changed since they were written:

1. **Focus and CVM are already built.** Neither is a "candidate" anymore: Focus is **Project 05** (`projects/05-focus-vs-naive/`) and CVM is **Project 06** (`projects/06-cvm-leverage/`), both with decision records (`0010`, `0011`, `0012`, `0014`), dbt models, tests, and weekly GitHub Actions workflows (`refresh-focus.yml`, `refresh-cvm.yml`).
2. **Target roles changed.** NPC ranked candidates for *"data engineering / analytics engineering internships"*. PR `#74` updated the site to target **junior infrastructure, cloud and DevOps roles**. Under that goal, the highest-return next steps **inside this repository** are operationalising and hardening the existing stack rather than adding more macro/NLP studies.

---

## 1. Status of earlier candidates **[repo]**

| Item in `docs/research/` | Old label | Current status | Evidence |
|---|---|---|---|
| Focus survey vs naive IPCA | BDE "07" / NPC Rank 1 | **Shipped as Project 05.** 24 annual targets (2002–2025), 4 origins, Holm-corrected tests → no evidence of a difference. Weekly CI check (`refresh-focus.yml`). | `docs/decisions/0010-focus-scorecard-design.md`, `projects/05-focus-vs-naive/` |
| CVM listed-company financials | NPC Rank 2 | **Shipped as Project 06.** Panel n = 235 (2020–2025), Δ +0.44, 95% CI [−0.63, 1.46], permutation p = 0.106 → no evidence of a difference. Weekly CI check (`refresh-cvm.yml`). | `docs/decisions/0011`, `0014`, `projects/06-cvm-leverage/` |
| ODbL attribution policy | BDE 0.2 open question | **Decided and documented.** Aggregates only; ODbL notices in `docs/acknowledgements.md` and project READMEs. | `docs/decisions/0012-open-data-licences-and-attribution.md` |
| Pix descriptive | BDE "05" | **Pre-specified, not built.** Descriptive scope and OData/reconciliation gates recorded in `0015` before any extraction. | `docs/decisions/0015-pix-descriptive-design.md` |
| Selic pass-through | BDE "06" | **Not built.** SGS 432 used only as context in Project 06. | `docs/decisions/0011` |
| Local LLM vs LDA (P03 appendix) | NPC Rank 3 | **Not built.** Low marginal return for infra/cloud/DevOps roles; kept deferred. | `projects/03-voice-of-customer/` |

---

## 2. Open assumptions from NPC/BDE: resolved vs still open **[repo]**

- **Resolved:** CVM balance-sheet identity checked across all 7,087 company-years in the current mart (2020–2025, `con` + `ind`); fails in 5/7,087 (`tests/assert_cvm_balance_sheet_balances.sql` warns on those 5 and fails on a 6th). Repeated/conflicting CVM accounts (4 company-years in 2023) handled explicitly via `ambiguous_accounts`.
- **Resolved in code, pending live rerun:** CVM attrition by baseline leverage (`0014`) and Focus 4th sensitivity (`approx_release_dates` in `score.py`) are coded and unit-tested, waiting for a local/live DB refresh to update committed JSON artefacts.
- **Still open / `[NOT VERIFIED]`:** Focus `baseCalculo` (0 vs 1) formal meaning in BCB metadata; IBGE IPCA release dates before 2017; IBGE calendar/SIDRA licence statements; Pix OData units/on-us gap/`QT_PES_*` definitions.

---

## 3. Concrete improvements inside this repository (ranked)

1. **Operationalise the existing weekly refresh workflows (`refresh-focus.yml`, `refresh-cvm.yml`)**
   - Fix the **PostgreSQL major-version drift**: `docker-compose.yml` runs `postgres:18`, while both refresh workflows run `postgres:16`.
   - Emit structured run telemetry (HTTP status, latency, row counts, latest source `Data` / `last-modified`, dbt pass/warn/fail counts) as a CI artifact.
   - Add explicit freshness SLO checks (e.g., Focus `Data` age ≤ 14 days) and a concise failure runbook (`docs/runbooks/refresh-failure.md`).
2. **Harden `docker-compose.yml` and add a CI-verified backup/restore drill**
   - Pin Postgres image digest, add resource limits (`mem_limit`, `cpus`), and tune healthchecks.
   - Script `pg_dump` → checksum → restore into an ephemeral container → run `dbt test` on the synthetic CI fixture, measuring and recording restore time (RTO).
3. **Only after (1) and (2): decide whether to build Pix (Project 07)**
   - Decision `0015` already fixes the descriptive scope and mandatory reconciliation gates before looking at numbers.
   - Skip Selic pass-through replication, a 3rd Tested Claim, and the P03 LLM appendix: diminishing returns relative to strengthening the operational reliability of the existing 6-study stack.
