# Project 06 — CVM Leverage and Interest Coverage

Did interest coverage fall more between fiscal 2020 and 2025 at listed companies that were
highly leveraged in 2020? The report compares the median company-level change in the bottom
and top leverage terciles. Its point estimate is +0.44, in the opposite direction from the
hypothesis, but the 95% interval (-0.63 to 1.46) includes zero and the permutation p-value is
0.106: no evidence of a difference.

The panel contains 235 companies. Of 374 non-financial companies with a filing, 127 lack a
filing in one or both of the two years and 12 more have filings in both but no interest coverage
defined in both (139 of 374 leave). Attrition is broken out by baseline leverage group
across all four stages in `reports/cvm_leverage.json` and `web/src/data/p06.json`
(`low`, `middle`, `high`, `no_baseline_leverage`). The placebo uses name A–M vs N–Z
(160 vs 74 = 234 of 235 companies); 2W ECOBANK S.A. is excluded because its name starts
with a digit. Attrition can bias the surviving panel if it relates to leverage. The
question, population, groups and tests are specified in
[decision 0011](../../docs/decisions/0011-cvm-leverage-and-interest-coverage-design.md).

```bash
uv run python tasks.py db-up
uv run python tasks.py cvm          # download + load into the `raw` schema (needs network)
uv run python tasks.py dbt-build    # stg_cvm_*, fct_company_year and their tests
uv run python projects/06-cvm-leverage/scripts/export_input.py data/cvm/cvm_input.json
uv run python projects/06-cvm-leverage/scripts/analyse.py data/cvm/cvm_input.json
uv run python tasks.py test
```

`export_input.py` reads `fct_company_year` from the database into the input table `analyse.py`
expects. `data/` is git-ignored, so the file is not committed. The report goes to
`reports/cvm_leverage.json`.

| Source | Raw table |
|---|---|
| DFP balance sheet, assets (`BPA_con`, `BPA_ind`), 2020 to 2025 files | `raw.cvm_bpa` |
| DFP balance sheet, liabilities and equity (`BPP_con`, `BPP_ind`) | `raw.cvm_bpp` |
| DFP income statement (`DRE_con`, `DRE_ind`) | `raw.cvm_dre` |
| Company registry `cad_cia_aberta.csv` | `raw.cvm_cad` |

Statement tables carry `source_year` and `source_file`. Only the six accounts the project uses
are loaded (`1`, `2`, `2.01.04`, `2.02.01`, `3.05`, `3.06.02`), and the registry keeps
company-level columns only (the responsible-person columns are dropped). The mart
`fct_company_year` has one row per company x fiscal year x scope (`con` or `ind`).

## Known limitations

- **The balance identity fails in 5 of 7,087 company-years** (assets vs liabilities plus equity,
  tolerance 1 currency unit): Itapebi 2021 ind (330m against 700m), Datora 2021 ind (28 thousand),
  Syn 2022 con and RGE Sul 2021 ind (1 thousand each, rounding), Banco Modal 2022 con (330, cents in
  assets). They are filing errors, kept in the data and listed in
  `tests/assert_cvm_balance_sheet_balances.sql`; the test warns on those 5 and fails on a 6th.
  Consolidated 2025 has no failure, matching the exploratory check.
- **The source repeats lines.** 4 company-years (2023, con and ind) have an account repeated with
  different values; those accounts are NULL (`ambiguous_accounts`).
- **Some companies are not in the registry or have no sector** (2 to 6 per year and scope); their
  `is_financial_or_holding` is NULL, so a filter `not is_financial_or_holding` drops them.
- **The registry sector is the current one**, not the sector at the time.
- **Gross debt is NULL, not 0,** for a company that reports neither loan account.
- **The excluded sector list** (`macros/cvm_sectors.sql`) treats every `Emp. Adm. Part...` sector
  as a holding, wider than the literal string in decision 0011.

## Data licence and attribution

The statements and the registry come from the Comissao de Valores Mobiliarios (CVM) open data
portal, <https://dados.cvm.gov.br>, licensed under the Open Data Commons Open Database License
(ODbL 1.0, <https://opendatacommons.org/licenses/odbl/1-0/>). Contains information from CVM,
made available under the ODbL. The files are downloaded on demand into `data/cvm/` (git-ignored)
and are not redistributed in this repository; derived databases published from them must carry
the same attribution and licence.
