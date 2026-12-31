# AGENTS.md

Instructions for AI coding agents working in this repository. The rules below are
the rules the project actually follows — they are not suggestions, and breaking
one is a bug.

## What this repository is

Applied Data Science — a portfolio of eight published reproducible studies (plus Study 08 on Pix, implemented and paused upstream on the BCB Olinda API):

- **Olist e-commerce operations (Projects 01–04):** In this marketplace, late delivery is where the observed review-score gap concentrates, and lateness is concentrated on the crossing between São Paulo and Rio, mostly in two quarters (2017 Q4 to 2018 Q1, a window chosen after reading the series). The data localise the problem; they do not identify the cause, benchmark lateness against every other factor, or rule out seller variation. Project 01 **measures** the association, Project 02 **predicts** lateness at checkout, Project 03 **analyses** complaint text, and Project 04 **describes** whether the gap is the route or the period.
- **Brazilian public data with internal pre-specification (Projects 05–06):** Project 05 tests the Banco Central Focus survey median against naive IPCA rules with Holm adjustment; Project 06 tests whether 2020 corporate leverage predicted a 2020–2025 drop in interest coverage using CVM filings, reporting panel attrition explicitly.
- **Pipeline reliability & applied AI economics (Projects 07 & 09):** Project 07 measures clean-runner reproducibility and fault-injection recovery on a synthetic CI fixture (with mocked Terraform IaC and ephemeral observability); Project 09 pairs SHA-256-pinned GPU telemetry (`llm-research-bench`) with a hypothetical SME workload to evaluate 4 GB local SLMs against cloud APIs.

The audience is a hiring manager who will give it two minutes. Optimise for
credibility, not for volume of code.

## Layout

| Path | What lives there |
|---|---|
| `tasks.py` | The only entry point, on purpose. Portable and stdlib-only |
| `projects/01-retail-analytics/` | Olist ingestion (`src/retail/`, `scripts/`), shared dbt project (`dbt_project/`), copy/data tests |
| `projects/02-late-delivery/` | Checkout-time risk model, temporal splits, evaluation |
| `projects/03-voice-of-customer/` | Portuguese complaint normalisation, LDA, compositional tests |
| `projects/04-route-or-period/` | Within-seller route vs post hoc episode analysis |
| `projects/05-focus-vs-naive/` | Focus survey vs naive IPCA benchmark scorecard |
| `projects/06-cvm-leverage/` | CVM leverage and interest-coverage panel study |
| `projects/07-pipeline-reliability/` | 7-stage reliability harness, mocked Terraform IaC, ephemeral observability |
| `projects/08-pix-descriptive/` | Pix descriptive study (implemented; paused on BCB Olinda API) |
| `projects/09-slm-viability/` | Edge SLM viability & risk study (SHA-256 pinned telemetry + decision engine) |
| `web/` | The published React + TypeScript site, built to `web/dist` |
| `web/src/data/` | Committed JSON exports of the tested marts; the site's data contract |
| `web/src/story/projects/` | One file per project page: copy in Portuguese and English, and its figures |
| `web/src/content/` | Copy of the technical reports (`/projects/<slug>/report`) |
| `docs/` | Architecture, metric definitions, data dictionary, decision log, runbooks |
| `docs/CONTRIBUTING.md` | The workflow, and what a complete change looks like |
| `data/` | Downloaded CSVs. Git-ignored. Never committed |

The reasoning behind the code lives in `docs/`. Read the decision log before
changing how something is measured — a choice that looks surprising is usually
there because the data disagreed with the obvious approach.

## Commands

Never invoke the underlying tools directly. Go through the task runner, which
loads `.env` and sets `PYTHONPATH`:

```bash
uv run python tasks.py doctor            # is the environment sane?
uv run python tasks.py db-up             # start PostgreSQL (Docker)
uv run python tasks.py data              # download + validate (~126 MB, once)
uv run python tasks.py load              # CSVs -> the `raw` schema
uv run python tasks.py dbt-build         # models AND tests
uv run python tasks.py dbt-ci            # synthetic-fixture dbt build (CI parity)
uv run python tasks.py focus             # Banco Central Focus + IBGE IPCA (network)
uv run python tasks.py cvm               # CVM corporate filings (network)
uv run python tasks.py slm-load          # load SHA-256-pinned SLM telemetry snapshots
uv run python tasks.py slm-analyze       # regenerate Project 09 viability report
uv run python tasks.py db-backup-verify  # pg_dump, SHA-256, throwaway restore & row-count check
uv run python tasks.py test              # Python tests
uv run python tasks.py pipeline          # load -> dbt-build -> charts -> train/topics -> test
uv run python tasks.py web-export        # marts -> web/src/data/*.json (needs the DB)
uv run python tasks.py web-build         # typecheck + build the React site
uv run python web/scripts/export_snippets.py  # refresh the code excerpts shown on the site
```

## Hard rules

1. **Never commit data or credentials.** `data/` and `.env` are git-ignored. The
   dataset is CC BY-NC-SA (non-commercial) and must not be redistributed here.
2. **`dbt build`, never `dbt run`.** `build` also runs the tests. A model that
   has never been tested against real data is not finished.
3. **Raw columns stay TEXT.** All casting happens in staging, through the macros
   in `macros/safe_cast.sql`. Never `cast(col as ...)` a raw column directly:
   the loader keeps empty cells as empty strings, so `cast('' as timestamp)`
   raises `invalid input syntax for type timestamp: ""`.
4. **Every model has a description; every key has a test.** `unique` +
   `not_null` for primary keys, `relationships` for foreign keys. A key that is
   not tested is a key you are guessing about.
5. **`customer_unique_id`, never `customer_id`, for anything about customers.**
   `customer_id` is per-order; using it makes every customer look like a
   one-time buyer.
6. **`stg_geolocation` is not deduplicated.** Aggregate before joining or you
   will multiply your rows.
7. **The database host port is 5433, not 5432.** A PostgreSQL installed natively
   on the machine owns 5432 and silently shadows the container's mapping.
8. **Do not silently drop a documented limitation** from a README or a report
   because it makes a result look worse.
9. **Never commit to `main` directly.** Every change arrives by pull request;
   `main` moves only by merging one. A branch is where CI runs before a change
   becomes permanent. That is why every change arrives by pull request. The workflow is in `docs/CONTRIBUTING.md`.
10. **A metric definition lives in `docs/metrics.md`, not in your head.** If a
    change alters what a number means, that document is part of the change.

## Python conventions

- `ruff` with line length 100; `E`, `F`, `W`, `I`, `UP`, `B`, `SIM` enabled.
- Type hints on public functions; docstrings explain *why*, not *what*.
- Project 01 is deliberately **not** an installable package (`[tool.uv] package
  = false`). Packaging arrives in Project 02. Do not add `[build-system]` here.
- Tests must not need the network or a database: use the `files=` override
  parameter that every function in `retail.io` accepts.

## Definition of done

- `uv run python tasks.py dbt-build` → `ERROR=0`
- `uv run ruff check . && uv run ruff format --check .` → clean
- `uv run pytest` → all passing
- `npm run typecheck && npm run build` in `web/` → passing
- Any new model has a description and tested keys
- Any new number in a report is reproducible from the committed SQL
- The change arrived by pull request, and CI passed before it was merged
- A changed metric definition was updated in `docs/metrics.md`
- A changed number or conclusion was updated on the project page and in its report, in both languages
- A change that was a *decision* rather than a fix has a record in `docs/decisions/`

Report a failure instead of routing around it. A silently wrong number is worse
than a red build.

## Project-scoped skills

`.agents/skills/` holds procedures specific to this repository:

- **`run-pipeline`** — bring the stack up, run it, and diagnose the failure modes
  that actually occur here.
- **`add-dbt-model`** — the conventions for adding or changing a model.
