# CI fixture: dbt on synthetic data

CI runs `dbt build` (models **and** tests) on every pull request, without the real data.
The inputs are small synthetic fixtures, one directory per project. Nothing in them comes from
a real dataset: ids are prefixed `synthetic-`, companies and cities are named `SYNTHETIC ...`,
and the inflation series is an invented pattern.

| Project | Fixture | Loaded by |
|---|---|---|
| 01 Olist (CC BY-NC-SA, never committed) | `projects/01-retail-analytics/tests/fixtures/ci/`: 8 orders, 8 customers, 2 sellers | `load_raw.py --source` |
| 05 Focus, SGS 433, IBGE calendar | `projects/05-focus-vs-naive/tests/fixtures/ci/`: 4 target years, 62 IPCA months | `focus.load` |
| 06 CVM filings and registry | `projects/06-cvm-leverage/tests/fixtures/ci/`: 6 companies, 13 registry rows | `cvm.load` |
| 08 Pix | `projects/08-pix-descriptive/tests/fixtures/ci/`: 3 months, 3 cities | `pix.load` |

`load_ci_fixtures.py` calls the real loaders of Projects 05, 06 and 08, so every raw column lands
as TEXT with empty strings, as in production. The CVM loader reads ISO-8859-1 files inside yearly
zips; the script packs the UTF-8 CSVs into that layout first.

Reproduce locally against a throwaway database (never the project's own):

```bash
docker run -d --name ds-ci -e POSTGRES_USER=portfolio -e POSTGRES_PASSWORD=portfolio \
  -e POSTGRES_DB=olist_ci -p 55432:5432 postgres:18
POSTGRES_PORT=55432 POSTGRES_DB=olist_ci uv run python tasks.py dbt-ci
POSTGRES_PORT=55432 POSTGRES_DB=olist_ci uv run python tasks.py ci-exports
```

`dbt-ci` replaces the `raw` tables, so it refuses to run unless `POSTGRES_DB` ends in `_ci`.
It loads the fixtures, runs `dbt build`, then `dbt docs generate`: 35 models, 211 data tests and
5 unit tests.

## What the fixtures exercise

### Project 01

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

### Project 05

| Case | Where |
|---|---|
| December released after the January origin: no previous-year benchmark, 12-month one falls back to November | December 2017, released 20 January 2018 |
| Release on the origin date itself is not yet usable | March 2018, released 16 April 2018 |
| Release date approximated as day 10 (no calendar entry) | IPCA months before December 2016 |
| Survey before the 15th, or later than the first one after it, must not become the origin | 2018 rows with medians of 99 and 98 |
| Survey for the next year; target year still open | medians of 97 and 96 |
| Both `baseCalculo` values; empty statistics; a deflation month | annual and monthly Focus; June |

### Project 06

| Case | Where |
|---|---|
| Restated filing (highest VERSAO wins); the superseded one does not balance | 901, 2020 |
| Previous-year (`PENÚLTIMO`) lines; an account the loader drops (1.01) | 901, 2020 |
| Transition period in the same year (latest period end wins, even with a lower VERSAO) | 906, 2024 |
| Repeated line with the same value; repeated line with two values (ambiguous, left NULL) | 905, 2023 |
| `UNIDADE` and `MIL` scales; both scopes | 902; 901 |
| Financial income instead of cost; no debt lines; zero assets and zero cost | 903; 903; 904 |
| Company missing from the registry; blank sector; one registry row per market | 905; 904; 901 |
| Every excluded sector, and a holding variant | registry rows 903, 906, 911 to 917 |

### Project 08

| Case | Where |
|---|---|
| Partial launch month | 202011 |
| Counts above the 32-bit limit | 202012 |
| Empty categories, including an empty `natureza`; zero count (no average ticket) | 202012 |
| Several rows per `natureza`; government payer with and without a `natureza` | 202401 |
| Unclassified municipality with no code or name; empty municipal counters | every month |
| Municipal totals below national ones, inside the 5% tolerance | 202011, 202401 |

## The export check

`tasks.py ci-exports` runs after `dbt-ci` on the same database. It writes to a temporary
directory, never to `web/src/data`, and fails when:

- a mart is empty, because every dbt test on it would have passed without testing anything;
- `export_data.py` for `p01` or `p05`, or the Project 05 scorecard built from `export_input.py`,
  differs from the committed file in **keys or types**. Values are not compared. An empty list, or
  a field that is NULL in every row, counts as a difference;
- the Project 06 export does not satisfy `analyse.py` or leaves the panel empty;
- the Project 08 summary built from its export has a NULL metric.

The published `states` and `lanes` tables hide groups under 1,000 and 250 deliveries. The check
lowers both limits to 1, otherwise the eight orders would leave those tables empty.

In `p05.json` only `errors` comes from the database. `origins` and `sensitivities` are read from
the committed scorecard, which is why the check also rebuilds a scorecard from the fixture.

## What is not tested here

- **Edge SLM (Project 09)** models are excluded from `dbt-ci` (`CI_EXCLUDE` in `tasks.py`). Their
  input is committed snapshots, not a fixture, and a later CI step, `tasks.py slm-dbt-ci`,
  builds and tests them. Between the two steps every model and every dbt test runs.
- **The Project 06 estimator** does not run on the fixture. It resamples companies within terciles
  and strata and needs more companies than a small fixture should have; its own tests cover it.
- **Published values.** The fixtures prove the models are *correct on the cases above*. They say
  nothing about the real data's volume, distributions or the numbers in the reports.

No test was weakened or skipped. One is stricter: `assert_cvm_balance_sheet_balances` tolerates
the five known inconsistencies in the real filings by warning about them, and in `dbt-ci` a test
that warns fails the build (`CI_WARNINGS`), because the fixture has no such filing.

`tasks.py dbt-build --olist` is separate: it uses `OLIST_EXCLUDE`, which leaves out Projects 05,
06, 08 and 09, for a local database that holds only the Olist tables.

## Publishing the dbt docs

CI uploads `index.html`, `catalog.json` and `manifest.json` as the `dbt-docs` artifact only.
Nothing is deployed. To publish later, add a job that downloads that artifact and deploys it with
`actions/deploy-pages` (needs `pages: write` and `id-token: write` on that job only, and Pages
set to "GitHub Actions" in the repository settings), restricted to pushes on `main`.
