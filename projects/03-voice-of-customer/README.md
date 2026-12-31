# Project 03 — Customer Complaint Topics

**Question.** What do written low-star complaints discuss, and how does their
topic mix differ between late and on-time delivered orders?

**Status.** Complete and published at the [case study](https://AndersonTavares0.github.io/applied-data-science/projects/voice-of-customer).

## Result and scope

Among 9,139 usable written 1–2 star comments, delivery timing and waiting account
for 57.3% of complaints from late orders and 24.8% from on-time orders. Product
topics account for 47.9% of on-time complaints and 7.7% of late complaints. These
are shares within a selected corpus. Late orders are more likely to receive a
written comment and a low star rating.

The refreshed LDA fit folds accents and uses the curated Portuguese stopword
list. Six topics retain separate quality and return themes. Mixed cases include
a topic with terms for both full non-receipt and missing items; counting it as
delivery would give 80.9% vs 43.3%. Four topics and
full-weight aggregation preserve the broad delivery/product contrast, while
the exact assignment changes across seeds. The earlier analyst's 30-complaint
audit belongs to the previous fit and its sample cannot be reconstructed. The
refreshed labels were reviewed against leading terms, without a new row-level
human audit.

## Reproduce

From the repository root, after `db-up`, `data`, `load` and `dbt-build --olist`:

```bash
uv run python tasks.py topics
uv run python tasks.py test
```

The script writes the scope, topic, prevalence and sensitivity artefacts to
`reports/`. No raw review text is committed. See
[`docs/metrics.md`](../../docs/metrics.md#review-complaint-topics-project-03) and
[decision 0008](../../docs/decisions/0008-review-corpus-and-topic-model.md)
for the sampling choices and
[decision 0019](../../docs/decisions/0019-relabel-refit-complaint-topics.md)
for the refreshed topic mappings.

## Blind review of the current fit

The [Portuguese coding guide](AUDIT.md) describes the two-reader protocol.
After the same database setup, `uv run python tasks.py topics-audit` prepares
two blank coding sheets for the same 192 complaints and a separate model key
under the ignored `data/p03-audit/`. Only the six-topic fit is required.
Once two people have independently coded their sheets,
`uv run python tasks.py topics-audit --score` reports agreement offline.
Preparing the sheets leaves the published results and audit status unchanged.
