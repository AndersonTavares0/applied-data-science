# Project 03 — Customer Complaint Topics

**Question.** What do written low-star complaints discuss, and how does their
topic mix differ between late and on-time delivered orders?

**Status.** Complete and published at the [case study](https://AndersonTavares0.github.io/applied-data-science/projects/voice-of-customer).

## Result and scope

Among the 9,139 usable written 1–2 star comments, delivery and non-receipt topics
make up 65.7% of comments from late orders and 18.5% from on-time orders. Product
topics show the reverse pattern. These are shares of a selected complaint
corpus, not rates among all customers: comments are much more common on late
orders, and low-star comments are selected further by rating.

The LDA model uses six topics as a granularity choice, not a proven optimum.
Seed refits show moderate topic stability; the broad delivery/product contrast
survives the four-topic sensitivity. Hard assignment hides mixed-topic
comments, so the report also compares full topic weights. The manual audit is
one analyst's small sample (20 clearly consistent, 5 partial, 5 dominated by
another theme) and does not estimate individual-label accuracy. Aggregate counts
are reported, but no row-level audit file is committed; individual judgments
cannot be independently reproduced here without source review text (the recorded
seed 20261107 does not replace the missing case IDs). Text normalisation now folds
accents so `nao` and `não` collapse to one token, and the stopword list is a
manually curated Portuguese function-word list with no seller names; the committed
topic artifacts predate those cleanups and need a database-backed `tasks.py topics`
refresh.

## Reproduce

From the repository root, after `db-up`, `data`, `load` and `dbt-build`:

```bash
uv run python tasks.py topics
uv run python tasks.py test
```

The script writes the scope, topic, prevalence and sensitivity artefacts to
`reports/`. No raw review text is committed. See
[`docs/metrics.md`](../../docs/metrics.md#review-complaint-topics-project-03) and
[decision 0008](../../docs/decisions/0008-review-corpus-and-topic-model.md)
for the sampling and modelling choices.
