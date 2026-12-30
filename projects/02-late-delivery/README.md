# Project 02 — Late-Delivery Risk Prediction

**Question.** At checkout, can order risk be ranked using only information
available when the order is placed?

**Status.** Complete and published at the [case study](https://AndersonTavares0.github.io/applied-data-science/projects/late-delivery).

## Result

The temporal holdout contains 32,150 orders purchased from April through August
2018 that have an observed delivery timestamp and therefore an observable label.
The feature contract uses cyclic month/day encodings and leaves missing product
measurements as NaN for median imputation. The selected logistic model reaches
ROC AUC 0.723 and average precision 0.109. At 10% review capacity it finds 27.8%
of late orders at 12.3% precision. The
same orders were scored by three earlier designs, so the holdout is not untouched.
Mean rolling-origin AUC is 0.613. The result is a modest ranking signal and a **no-go for production** without a cost
model and prospective pilot.

The target is lateness among orders delivered with a timestamp, not lateness
among every order placed. The 2,965 orders without an observed delivery
timestamp are excluded; their outcomes are not imputed. Training labels mature
three months before each cutoff to avoid selecting training orders by delivery
speed. The holdout covers one short period, and monthly and rolling-origin
performance varies.

## Reproduce

From the repository root, after `db-up`, `data`, `load` and `dbt-build --olist`:

```bash
uv run python tasks.py train
uv run python tasks.py test
```

The report artefacts are in `reports/`; the model itself is not committed. The
feature allow-list and temporal split are tested without a database. See
[`docs/metrics.md`](../../docs/metrics.md#late-delivery-model-project-02) and
[decision 0007](../../docs/decisions/0007-temporal-holdout-and-feature-allow-list.md)
for definitions and design rationale.
