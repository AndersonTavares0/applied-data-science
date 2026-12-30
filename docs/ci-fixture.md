# CI fixture: dbt on synthetic data

CI runs `dbt build` (models **and** tests) on every pull request, without the real data.
The Olist dataset is CC BY-NC-SA and is never committed, so the input is a hand-written
synthetic fixture in `projects/01-retail-analytics/tests/fixtures/ci/`: 8 orders, 8 customers,
2 sellers, every id prefixed `synthetic-`. Nothing in it comes from the real dataset.

Reproduce locally against a throwaway database (never the project's own):

```bash
docker run -d --name ds-ci -e POSTGRES_USER=portfolio -e POSTGRES_PASSWORD=portfolio \
  -e POSTGRES_DB=olist_ci -p 55432:5432 postgres:18
POSTGRES_PORT=55432 POSTGRES_DB=olist_ci uv run python tasks.py dbt-ci
```

`dbt-ci` replaces the `raw` tables, so it refuses to run unless `POSTGRES_DB` ends in `_ci`.
It loads the fixture through the normal loader (`load_raw.py --source`), runs `dbt build`, then
`dbt docs generate`.

## What the fixture exercises

| Case | Where |
|---|---|
| Order with no review | `synthetic-order-04`, `-05`, `-07` |
| Order with two reviews (the latest must win) | `synthetic-order-06` |
| Late delivery, on-time delivery | `-02`, `-08` late; `-01`, `-03`, `-04`, `-06` on time |
| Canceled and in-transit orders (empty timestamps) | `-05`, `-07` |
| Multi-item order, multi-seller order | `-01`; `-03` |
| Split payment; order with no payment row | `-03`; `-07` |
| Repeat customer by `customer_unique_id` (two `customer_id`s) | `synthetic-person-01` |
| Empty-string cells, including a product with every attribute empty | orders, reviews, `synthetic-prod-03` |
| Duplicate rows per zip prefix in geolocation | prefix `00101` |

## What is not tested here

Projects 05, 06, 08 and 09 (Focus, SGS, IBGE, CVM, Pix, Edge SLM) read raw tables the fixture
does not provide. The build excludes their models and everything downstream (`CI_EXCLUDE` in
`tasks.py`): `stg_cvm_*`, `stg_focus_*`, `stg_sgs_ipca`, `stg_ibge_ipca_release`,
`stg_pix_transactions`, `stg_pix_municipality`, `stg_slm_models`, `stg_slm_benchmarks`,
`stg_slm_sweeps`, `stg_slm_cost_tariffs`, `dim_ipca_release`, `fct_ipca_forecast_vs_actual`,
`fct_company_year`, `mart_pix_*`, `mart_slm_*`. This also skips their tests, including the
`assert_cvm_*` and `assert_no_benchmark_lookahead` tests, and the CVM, Pix, and SLM unit tests
(dbt reads the column list of the real relations, which do not exist here). They still run in
`uv run python tasks.py dbt-build` on the real database.

No Olist test needed weakening: none of them has a row-count or value-range threshold, so
nothing else is skipped. A tiny fixture proves the models are *correct on the edge cases above*;
it says nothing about the real data's volume, distributions or the numbers in the reports.

## Publishing the dbt docs

CI uploads `index.html`, `catalog.json` and `manifest.json` as the `dbt-docs` artifact only.
Nothing is deployed. To publish later, add a job that downloads that artifact and deploys it with
`actions/deploy-pages` (needs `pages: write` and `id-token: write` on that job only, and Pages
set to "GitHub Actions" in the repository settings), restricted to pushes on `main`.
