# Project 01 — Retail Analytics on Olist

**Question.** Which factors measured in the records are associated with customer
satisfaction and repeat purchase in this marketplace? Marketing spend, loyalty
enrolment and discounts are not in the data, so they could not be tested.

**Status.** Complete and published. The report and the one-page decision memo are
live at <https://AndersonTavares0.github.io/applied-data-science/>.

---

## The argument

Olist is a marketplace: it does not own inventory, it connects sellers to buyers.
That makes **delivery performance** the product's core promise. This project
measures how that promise holds up, and what happens to the customer when it
does not.

Four questions, each answered with SQL against a tested model:

1. **Where does revenue come from?** Order volume, basket size, and the
   seasonality of a Brazilian marketplace (including the November spike).
2. **Who are the customers?** RFM segmentation over
   `customer_unique_id` — not `customer_id`, which is per-order and would make
   every customer look like a one-time buyer.
3. **Do they come back?** Monthly cohort retention. The headline finding is
   brutal: repeat purchase is close to nonexistent in this dataset.
4. **Is delivery performance associated with satisfaction?** Yes, observationally:
   late orders average 2.27 stars against 4.29 on time, and lateness is concentrated
   in the crossing between São Paulo and Rio (Project 04 shows most of the excess in
   a post hoc window, 2017 Q4 to 2018 Q1). Delivery-time distributions, the late rate
   by lane, and the relationship between `review_score` and lateness. The data do not
   establish that lateness is the strongest factor in the marketplace or rule out
   seller variation.

Deliverables: the [report](../../site/reports/01-retail-analytics/01-business-analytics.qmd)
and a [one-page decision memo](../../site/reports/01-retail-analytics/00-executive-memo.qmd).

---

## Architecture

```
raw CSVs (126 MB, git-ignored)
        │  scripts/load_raw.py      ← every column loaded as TEXT
        ▼
PostgreSQL  schema: raw
        │  dbt
        ▼
analytics_staging   stg_*    views  — cast, rename, normalise
        │
        ▼
analytics_marts     dim_*, fct_*, mart_*   tables — what a business user queries
```

**Why every raw column is TEXT.** Casting belongs in one visible, reviewable,
tested place. It also prevents the classic silent bug where the zip-code prefix
`01001` becomes the integer `1001` and every geographic join quietly breaks.

---

## Layout

| Path | What it is |
|---|---|
| `scripts/download_data.py` | Downloads the nine CSVs from a revision-pinned mirror and validates them |
| `scripts/load_raw.py` | Loads the CSVs into the `raw` schema, all columns as TEXT |
| `src/retail/config.py` | Settings resolved from environment variables / `.env` |
| `src/retail/datasets.py` | The dataset manifest — expected files, sizes, row minimums |
| `src/retail/io.py` | Download, validate, load, verify |
| `dbt_project/models/staging/` | One typed, renamed view per raw table |
| `dbt_project/models/marts/` | The star schema |
| `dbt_project/tests/` | Singular tests for business rules SQL cannot express declaratively |
| `tests/` | Python tests for the data layer |
| `site/` | The published report and decision memo (Quarto project at the repository root of the site) |

---

## Running it

```bash
uv run python tasks.py db-up      # start PostgreSQL
uv run python tasks.py data       # download + validate (once, ~126 MB)
uv run python tasks.py load       # into the `raw` schema
uv run python tasks.py dbt-build --olist  # models + tests
uv run python tasks.py test       # Python tests
```

Or the whole thing: `uv run python tasks.py pipeline`.

---

## Data quality

Data quality is enforced, not assumed:

| Layer | Check | Fails the build when... |
|---|---|---|
| Download | exact byte size per file | a download is truncated |
| Download | minimum row count per file | a file is a partial export |
| dbt | `unique` / `not_null` on primary keys | keys stop being keys |
| dbt | `accepted_values` on `order_status`, `payment_type` | a new category appears |
| dbt | singular tests | a payment is negative, a delivery predates its purchase, a review score falls outside 1–5 |
| pytest | manifest and validator behaviour | the contract in `datasets.py` is broken |

---

## Limitations

Stated now, before the numbers, because they shape how the numbers should be read:

- **The dataset is a snapshot (2016-09 to 2018-10), not a live feed.** Anything
  about 2018 holiday behaviour is one observation, not a trend.
- **`customer_unique_id` is the closest thing to a person, and it is imperfect**
  — it is derived, so a customer who changes their details may appear twice.
- **Review scores are near-census; written comments are not.** 98,673 of 99,441
  orders carry a score (768 do not), but only 57.57% of late orders and 39.07% of
  on-time orders carry a comment. The complaint corpus in Project 03 is selected by
  outcome and its shares describe complainers, not all customers.
- **No cost, margin, or return data.** "Revenue" throughout means gross
  merchandise value as recorded in the payment table.
- **Delivery timestamps can be missing** for orders that were not delivered, and
  those orders are excluded from delivery-time statistics rather than imputed.
