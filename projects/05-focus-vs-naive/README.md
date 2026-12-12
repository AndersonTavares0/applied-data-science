# Project 05: Focus versus a naive benchmark (data layer)

Does the Banco Central's Focus survey forecast Brazilian IPCA better than a naive rule?
This directory holds the data layer only: collection, raw loading, and offline tests. The
scoring rules were fixed beforehand in
[decision 0010](../../docs/decisions/0010-focus-scorecard-design.md). No error metric is
computed here.

```bash
uv run python tasks.py db-up
uv run python tasks.py focus        # collect + load into the `raw` schema (needs network)
uv run python tasks.py dbt-build    # staging, dim_ipca_release, fct_ipca_forecast_vs_actual
uv run pytest projects/05-focus-vs-naive
```

| Source | Raw table |
|---|---|
| Focus annual IPCA (`ExpectativasMercadoAnuais`) | `raw.focus_annual` |
| Focus monthly IPCA (`ExpectativaMercadoMensais`, singular) | `raw.focus_monthly` |
| SGS 433, monthly IPCA (values are strings) | `raw.sgs_433` |
| IBGE release calendar, product 9256 | `raw.ibge_calendar_9256` |

The dbt models live in the shared project under `projects/01-retail-analytics/dbt_project`
(`stg_focus_*`, `stg_sgs_ipca`, `stg_ibge_ipca_release`, `dim_ipca_release`,
`fct_ipca_forecast_vs_actual`). The singular test `assert_no_benchmark_lookahead` fails if a
naive benchmark uses an IPCA figure released on or after the forecast origin.

## Known limitations

- **`baseCalculo` is unverified.** The service metadata does not say what 0 and 1 mean. It is
  kept as a column in every model and the mart carries both values; nothing assumes a meaning.
- **Release dates before 2017 are approximated** as day 10 of the following month, because the
  IBGE calendar API starts in 2017. The mart flags every approximated date.
- **Few independent targets.** The mart has one row per year, origin and baseCalculo, but only
  about two dozen distinct years.
- SGS daily windows over 10 years are rejected by the API; the collector requests 9-year chunks.
- Olinda ignores `+` as a space; the collector percent-encodes.

## Data licence and attribution

Focus expectations and SGS series come from the Banco Central do Brasil open data portal,
licensed under the Open Data Commons Open Database License (ODbL 1.0,
<https://opendatacommons.org/licenses/odbl/1-0/>). Contains information from Banco Central
do Brasil (Expectativas de Mercado, SGS), made available under the ODbL. The IBGE release
calendar is public information from IBGE. The raw data are downloaded on demand into
`data/focus/` (git-ignored) and are not redistributed in this repository; derived databases
published from them must carry the same attribution and licence.
