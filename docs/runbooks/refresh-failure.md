# Runbook: Scheduled Open-Data Refresh Failures

Applies to `.github/workflows/refresh-focus.yml` (Mondays 06:17 UTC) and `.github/workflows/refresh-cvm.yml` (Mondays 06:43 UTC).

Both workflows load public ODbL sources into a throwaway `postgres:18` service container, run `dbt build` on the corresponding model lineage, and emit a JSON telemetry artifact (`refresh-focus-telemetry` / `refresh-cvm-telemetry`) plus a GitHub Actions job summary. Neither workflow commits data to the repository.

## Failure classes and triage steps

### 1. Network, TLS, or upstream HTTP 5xx during `Collect and load`
- **Symptom:** `tasks.py focus` or `tasks.py cvm` fails with timeout, connection reset, or HTTP 502/503/504 from `olinda.bcb.gov.br`, `api.bcb.gov.br`, `servicodados.ibge.gov.br`, or `dados.cvm.gov.br`.
- **Action:**
  1. Re-run the failed job once via `workflow_dispatch` (transient BCB/CVM outages are common on Monday mornings).
  2. If it fails twice, probe the endpoint manually with `curl -sI` to confirm whether the upstream portal changed URLs or is undergoing maintenance.

### 2. Focus freshness SLO breach (`age_days > 14`)
- **Symptom:** `Emit freshness telemetry and SLO check` exits non-zero because `max(survey_date)` in `analytics_staging.stg_focus_annual` is older than 14 days.
- **Action:**
  1. Inspect the uploaded `refresh-focus-summary.json` artifact for `latest_survey_date` and row counts.
  2. Check whether BCB delayed the weekly Focus bulletin (holidays or BCB strikes can delay releases beyond 7 days).
  3. Confirm the OData query pagination in `projects/05-focus-vs-naive/` did not truncate at the `$top` limit.

### 3. Upstream schema or accounting-identity test failure (`dbt build`)
- **Symptom:** `dbt build` fails a `not_null`, `unique`, `accepted_values`, or singular test (such as `assert_cvm_balance_sheet_balances.sql` or Focus lookahead checks).
- **Action:**
  1. **Do not weaken or silence the test.** A red build is preferable to a silently wrong number (`AGENTS.md`).
  2. Reproduce locally on `postgres:18` (`uv run python tasks.py db-up && uv run python tasks.py focus|cvm && uv run python tasks.py dbt-build`).
  3. If CVM published a new restated filing with an accounting imbalance, inspect the specific `(cd_cvm, fiscal_year, scope)` row and document it in `projects/06-cvm-leverage/README.md` or a new decision record if the rule changes.
