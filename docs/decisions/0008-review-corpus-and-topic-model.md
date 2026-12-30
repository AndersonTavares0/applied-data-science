# 0008. Read complaints, not all reviews, and compare their mix

**Status:** Accepted
**Updated by:** [0019](0019-relabel-refit-complaint-topics.md) for the refreshed topic labels and groups. The results and audit below describe the earlier fit.
**Date:** 2026-11-07

## The situation

The dataset holds 99,224 review rows, but only 40,968 carry a comment, and the
people who write one are not a random sample of buyers. Late orders are reviewed
far more often than on-time orders (57.57% against 39.07%) and are far more
likely to receive one or two stars (42.04% against 7.22%). A sentiment average
over all reviews would mostly restate the star rating, on a sample selected by
the outcome it is meant to explain.

Two smaller traps appeared while exploring the text. The Portuguese negation
`não` is the difference between `recebi` and `não recebi`; removing it as a
stopword merged "received" and "never received" into one topic. And 547 orders
have more than one review row — 551 extra rows in total — so joining reviews
directly to orders inflates every denominator.

## The decision

1. **One review per delivered order.** Use the latest review by
   `review_created_at`, then `review_id`, matching the rule already used by
   `fct_orders`. Restrict the corpus to delivered orders so the outcome label is
   defined.
2. **Read the complaints, not the praise.** Analyse only 1–2 star reviews with a
   comment of at least two normalised tokens. The star rating is the negative
   signal; the topic model describes what the complaint is about.
3. **Fit the topics without the outcome.** LDA sees only the complaint text.
   Delivery outcome is joined after fitting, so the topics cannot be chosen to
   separate late from on-time orders. Six topics was the initial analysis
   choice, not a coherence optimum established in advance. A later check found
   k=6 highest at seed 0 but k=4 highest on average across seeds 0–2 (mean
   −2.628 vs −2.739); k=4 merges product quality with returns. The candidate
   table is reported across seeds 0–2 so the instability is visible.
4. **Compare composition, with uncertainty.** Report each topic's share of late
   complaints and of on-time complaints, the difference in percentage points, a
   95% interval, and a Benjamini–Hochberg adjusted p-value across the six topics.
5. **Check the labels against the fitted model.** Each topic is labelled from its
   top terms, and the script fails if a topic no longer contains its anchor term,
   so a library upgrade cannot silently publish mismatched labels. Refits with
   four other seeds report ARI and top-term Jaccard; the report states that the
   exact partition is unstable even though the logistics/product contrast is not.

## What it costs

- **98 low-star comments are dropped**, 1.1% of the 9,237 low-star comments,
  because they retain fewer than two tokens after normalisation. Most are
  one-word verdicts ("ruim", "péssimo", "lixo"). A further 3,039 low-star reviews
  carry no written comment at all and never enter the corpus. The topic mix
  therefore describes written complaints, not every dissatisfied customer.
- **The corpus is selected by outcome.** 57.57% of late orders comment against
  39.07% of on-time orders. Topic shares describe complainers, and cannot be
  projected onto all customers or all orders.
- **Six topics is a useful summary, not the true number.** Six was the initial
  choice. UMass coherence is highest at k=6 at seed 0 but highest at k=4 on
  average across seeds 0–2; the
  difference is small relative to the seed spread. Perplexity is lower at k=8
  and is not used to claim an optimum. Refits with seeds 1–4 give mean ARI 0.258
  and mean top-term Jaccard 0.413; the broad delivery/product grouping
  survives, the exact boundaries do not.
- **The labels are subjective and the topics overlap.** "Delivery problem" and
  "Delay and long wait" both concern delivery; "Not received" and "Delay" share
  vocabulary. Hard assignment to the largest weight hides complaints that mix
  product and delivery issues: 22.7% have a largest weight below 0.5 and 31.7%
  have a second topic at or above 0.3. Aggregating full weights preserves the
  direction: delivery and non-receipt are 58.9% of late complaint weight vs
  22.8% of on-time; product topics are 24.9% vs 63.1%; the mixed delay topic is
  16.2% vs 14.1%. The delay topic is not counted as logistics because its
  manual audit was the weakest.
- **Individual labels are unreliable.** A stratified random sample of five
  complaints per topic (30 total, seed 20261107) was read by the analyst: 20
  clearly matched the assigned topic, 5 partly matched, and 5 were dominated by
  another theme. The delay topic was the weakest (three of five were mainly
  product complaints). This is not independent human coding, and it means the
  topic shares are usable as corpus-level description, not as a per-complaint
  classifier.
- **A bag of words does not understand a sentence.** Accent folding makes `nao`
  and `não` one token and keeps negation (`nao recebi`), but the model cannot
  represent scope, irony or which product a complaint refers to. The stopword list
  is a manually curated Portuguese function-word list (no seller names; fictional
  Game of Thrones house names from an earlier draft were removed). The artifacts
  were refreshed after that cleanup; see [0019](0019-relabel-refit-complaint-topics.md).
- **The 30-case audit is not independently reproducible.** The seed 20261107 is
  recorded, but the sampled complaint IDs/file were not committed, so the
  20/5/5 counts are one analyst's reading and cannot be reconstructed from the
  repository.
- **No causal claim.** A topic being more common among late orders is an
  association between a delivery outcome and the subject of a complaint. It does
  not show that lateness produced that complaint, and the selection above makes
  even the association descriptive of people who wrote reviews.

## What it bought

The complaints split cleanly along the line Project 01 drew from the delivery
side. Among late-order complaints, delivery problems are **+28.8 pp** more common
than among on-time complaints (39.8% against 11.0%), non-receipt is **+18.4 pp**
(25.9% against 7.5%), and delay is **+3.6 pp** (16.2% against 12.6%). All three
intervals exclude zero and all three adjusted p-values are below 0.001.

The on-time complaints are a different conversation: product quality or "not as
described" is **−21.1 pp** (5.6% against 26.7%), incomplete orders **−18.6 pp**,
and wrong item, defect or return **−11.1 pp**. So the answer to "is it the parcel
or the product?" is: it depends on whether the parcel arrived late. That is a
more useful result than an average sentiment score, and it is stated with the
selection caveat rather than instead of it.
