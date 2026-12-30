# Project 04 — Is Late Delivery the Route or the Period?

**Question.** Does the São Paulo-to-Rio late-delivery gap persist within sellers
and across time, or is it concentrated in a particular episode?

**Status.** Complete and published at the [case study](https://AndersonTavares0.github.io/applied-data-science/projects/route-or-period).

## Result and limits

For São Paulo sellers that ship to both destinations, the Rio-minus-São Paulo
late-rate gap is 21.36 percentage points inside 2017 Q4–2018 Q1 and 0.67 points
outside it. The outside interval includes zero. The episode was selected after
reading the quarterly series, and the sellers contributing inside and outside
the window differ; this is a descriptive, post hoc split, not a clean causal
test of route versus period.

Other destinations also had higher late rates during the episode. The result
therefore describes excess concentration on the corridor during the episode,
not proof that the route caused the delay, that the route has no persistent
effect, or that seller behaviour is ruled out. The dataset has no carrier,
warehouse or parcel-event identifiers.

## Reproduce

From the repository root, after `db-up`, `data`, `load` and `dbt-build --olist`:

```bash
uv run python tasks.py route
uv run python tasks.py test
```

The analysis reads the tested `mart_seller_route_quarter` mart and writes its
report artefact under `reports/`. See
[`docs/metrics.md`](../../docs/metrics.md#within-seller-route-gap-project-04),
[decision 0009](../../docs/decisions/0009-a-route-effect-must-survive-seller-and-period.md)
and the published case study for definitions and interpretation.
