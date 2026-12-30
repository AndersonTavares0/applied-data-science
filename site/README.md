# Quarto archive (frozen)

**Status:** Historical archive — **not deployed** and **not maintained**.

This directory preserves the original Quarto (`.qmd`) versions of the first studies for historical reference. Some prose and older exploratory numbers here predate later revisions (for example, the post hoc episode framing in Project 04 and the observational copy updates in Decision `0013`, and the refreshed Project 02 and 03 results).

## Canonical sources

- **Published site:** [`web/`](../web/) (React + TypeScript + Tailwind, built from tested JSON exports in `web/src/data/`).
- **Metric definitions:** [`docs/metrics.md`](../docs/metrics.md).
- **Decision log:** [`docs/decisions/README.md`](../docs/decisions/README.md).
- **Pipeline & reproduction:** [`README.md`](../README.md#run-it).

Do not update numbers or copy here when changing a study; update the SQL/Python pipeline, regenerate the tested exports, and update `web/` and `docs/` instead.
