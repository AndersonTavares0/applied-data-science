# Metrics

Every number in the report, defined once. Where two of these could reasonably be
computed differently, the difference is stated — because that difference is
usually the reason two people disagree about the same dataset.

All monetary values are in Brazilian reais (R$), as recorded in the source.

---

## Revenue (recorded payment value)

**Public label.** The website calls this **recorded payment value**, not realized revenue.

**Definition.** The sum of `payment_value` across every payment row for an order,
aggregated to the order first, then summed by month. Computed in
`mart_revenue_monthly.revenue_brl`.

**This is gross merchandise value as recorded by the payment system.** It is not
profit, not margin, and not net of anything — this dataset contains no cost data,
no returns and no refunds.

**It includes orders that were later cancelled or marked unavailable**, because a
payment was recorded for them. That is 1,234 of 99,441 orders — about 1.2% of orders and 1.7% of recorded payment value. The report states
this rather than implying that "revenue" means delivered-and-kept revenue.

**It includes freight**, which is what the customer actually paid. Where freight
must be excluded, `mart_category_revenue.revenue_brl` uses item price only — see
below.

---

## Order value

**Definition.** `fct_orders.order_value` — the same payment total as above, at the
order grain. NULL for orders with no payment row (there is exactly one such order
in this dataset).

**A missing amount is not a zero amount.** Leaving it NULL keeps it out of
averages instead of pulling them down with an order that was never paid.

---

## Average order value

**Definition.** `mart_revenue_monthly.avg_order_value_brl` = mean `order_value`
across the orders in that month.

**Read it as an average over orders placed, not over orders completed.** A month
with many cancellations still counts those orders in the denominator.

---

## Category revenue

**Definition.** `mart_category_revenue.revenue_brl` = the sum of item `price` for
that category. Built from items, never from orders.

**Freight is excluded, deliberately.** One shipment can carry items from several
categories and the freight is charged once for the whole order, so there is no
honest way to attribute it per category. Spreading it with an invented rule would
produce a number that looks precise and is not.

**Categories therefore do not sum to total revenue.** The R$ 2,417,228.42 gap
between R$ 13,591,643.70 of category item value and R$ 16,008,872.12 of recorded
payments is mostly freight (R$ 2,251,909.54); the remaining R$ 165,318.88 includes
R$ 162,591.95 from 775 orders that carry a payment but no item line. This is
expected, not a bug.

**Missing categories are explicit.** A blank or whitespace-only
`product_category_name` becomes NULL in staging and is labelled `uncategorized`
in `fct_order_items`/`mart_category_revenue`; that bucket holds 1,451 orders,
1,603 items and R$ 179,535.28 of item value. It is visible rather than an empty
category string or a silent drop.

**Three of the 74 categories have no English translation.** They keep their
Portuguese names rather than being folded into "unknown", so their revenue stays
visible and checkable.

---

## Late delivery

**Definition.** `fct_orders.is_late` — TRUE when the delivery date is later than
the promised date. `fct_orders.days_late` is the difference **in whole days**:
negative is early, `0` is on the promised day, positive is the number of days
late.

**Counted in whole days, and this is the least obvious definition here.** Every
one of the 99,441 estimates in the source is stored at exactly `00:00:00` — a date
sitting in a timestamp column — while all 96,476 actual deliveries carry a real
time. Comparing instants would judge a customer's delivery against a precision the
promise never had: 1,292 orders that arrived on the promised day, at 00:03 for
instance, would be counted as late. Full reasoning and the measurement are in
[decision 0003](decisions/0003-lateness-in-whole-days.md).

**No delivery timestamp is its own outcome, and it is not "on time" or one
experience.** Orders cancelled or unavailable (1,228), still open at the end of
the snapshot (1,729), and delivered with an incomplete timestamp (8) have
`is_late = NULL`. They are kept as separate buckets rather than dropped, because
for the customer they are not on time, but collapsing a refund with a parcel
still in transit would be wrong. Project 02 separates these statuses explicitly
when it decides which labels are mature.

---

## Late percentage

**Definition.** `mart_late_delivery_by_state.late_pct` = late orders ÷ delivered
orders × 100, for that state.

**The denominator is deliveries, not orders.** An order without a delivery
timestamp cannot be late.

**It is NULL, not 0, where nothing was delivered.** A state with no deliveries
must not be able to rank as "perfect" by arithmetic accident. The
`delivered_orders` count is published next to the rate so a reader can tell a real
8% from a 1-in-12.

---

## Lane

**Definition.** A lane is a pair of states, `seller_state` to `customer_state`, in
`mart_late_delivery_by_lane`. `SP -> RJ` means the seller is in São Paulo and the
customer is in Rio de Janeiro. A lane is not a distance and not a route: the state
is the finest geography the dataset carries.

**Only orders with one seller state are counted.** Multi-seller orders are
common — 1,278 orders contain items from more than one seller — but only 509 of
the 96,476 delivered orders have sellers in more than one state. Those 509 have no
single lane and are left out; a multi-seller order whose sellers share a state
keeps that lane. No other delivery figure is affected.

Both counts come from the staging tables and can be recomputed with:

```sql
with sellers as (
    select i.order_id,
           count(distinct i.seller_id) as sellers,
           count(distinct s.state)     as states
    from analytics_staging.stg_order_items i
    join analytics_staging.stg_sellers s using (seller_id)
    group by i.order_id
)
select count(*) filter (where sellers > 1) as multi_seller,           -- 1,278
       count(*) filter (where states > 1
                        and f.delivered_to_customer_at is not null)
           as delivered_multi_state                                   -- 509
from sellers join analytics_marts.fct_orders f using (order_id);
```

Until 2026-12-31 the documentation and the site said 1,285 and 65. Those figures
were wrong; the mart always excluded the right orders, so no rate changed.

**Handling and transit are split, and that split is the point of the table.**
`avg_handling_days` is purchase to carrier and `avg_transit_days` is carrier to
customer. Handling sits near three days on every lane with enough volume, so a
seller dispatches on schedule whatever the destination; the differences between
lanes are in transit.

**`late_pct_if_promise_plus3` and `late_pct_if_promise_plus7` are
counterfactuals.** They report the share of that lane's orders that would have been
late had the promise been three or seven days longer, computed as the share with
`days_late >= 4` and `days_late >= 8` respectively, because `is_late` means
`days_late >= 1`. A longer promise can never make more orders late, which is what
`assert_promise_counterfactuals_are_monotone` enforces. These numbers move the
measurement and not the parcel: the promise is set by Olist, so they say what the
record would show, never what the customer would experience.

**No carrier is identified.** A lane says where the delay concentrates. It cannot identify
who creates it, and narrowing it to a carrier or a warehouse needs data this
dataset does not carry.

---

## Within-seller route gap (Project 04)

**Definition.** For sellers in São Paulo, the gap is `late rate on orders to Rio de
Janeiro` minus `late rate on orders to São Paulo`, computed for each seller on its
own orders and then averaged across sellers, in percentage points. It comes from
`mart_seller_route_quarter` through `projects/04-route-or-period/src/route_period/estimate.py`.

**Why per seller.** A route can look late only because the sellers who use it are
late. Comparing each seller with itself removes that. Each seller counts once, so a
large seller cannot decide the result; `weighted_gap_pp` weights by the seller's Rio
orders and is reported next to it as a check.

**A seller needs at least 10 delivered orders to each state.** The threshold is on
each side, not on the total, because a seller with 400 São Paulo orders and 3 Rio
orders has no usable Rio rate. The count of qualifying sellers is always reported.

**The interval resamples sellers.** Orders from one seller are not independent, so
the 95% interval is a percentile bootstrap over sellers (2,000 draws, seed 7), not
over orders.

**Only single-seller orders are counted.** An order with items from more than one
seller has no single seller to hold responsible and is left out of the mart.

**The episode is post hoc.** The window 2017Q4 to 2018Q1 was chosen after reading
the quarterly series, so the in-episode and outside-episode split is descriptive.
Quarters are by purchase date, and the reference period starts in 2017Q1 because
2016 has too few orders to give a rate.

**It locates, it does not explain.** The gap is large only inside the episode, and
the data carry no carrier, no volume of parcels in transit and no event log. They
cannot say why those two quarters were late.

---

## Forecast error (Project 05)

**Definition.** For one target and one origin, the error is `forecast - realised`, in
percentage points of annual IPCA. The "Focus forecast" is the median of market
analysts' expectations for calendar-year IPCA compiled in the Banco Central do Brasil
Focus survey (`ExpectativasMercadoAnuais`); it is not a forecast produced by the
Banco Central itself. A positive mean error means the forecast was too high on
average. RMSE is the square root of the mean squared error, MAE the mean absolute
error, and relative RMSE is the Focus RMSE divided by the benchmark's. A ratio below 1
means Focus was closer.

**The target is calendar-year IPCA compounded from the monthly series (SGS 433)**, not
the figure quoted in a press release, so every number reproduces from the source.

**One forecast per target and origin.** The origin is the first survey date on or after
the 15th of January, April, July or October. Neighbouring survey dates for the same
target are near duplicates, so using all of them would inflate the sample size without
adding information. The effective sample is the number of scored years. The 2000 to 2025
sensitivity scores 25 years, not 26: the loaded IPCA series starts in January 2000, so both
benchmarks are empty at every 2000 origin and that year is skipped.

**A benchmark may use only what was published before the origin.** A monthly value counts
as published on its IBGE release date. Before 2017 that date is approximated as the 10th
of the following month and the approximation is flagged wherever it matters.

**The test is Diebold-Mariano with the Harvey-Leybourne-Newbold correction, with Holm
across the eight pre-specified cells.** The two January benchmark rows coincide
by construction, so the eight cells contain seven distinct tests, not eight
independent ones; Holm is still applied to the pre-specified eight-cell family.
The rules, the scored years and the sensitivities are in
`docs/decisions/0010-focus-scorecard-design.md`, an internal pre-specification
recorded in git before any error was computed (not an external registry entry).
One pre-specified sensitivity (without 2015 and 2021) crosses at Holm 0.049; it is
reported beside the headline, not as the headline verdict.

**Which panel value is used is not verified.** `baseCalculo` has no description in the
service metadata. The default value is used and the other is reported as a sensitivity. The fourth
sensitivity approximates every release date as day 10 of the following month,
replacing the IBGE calendar where one exists, under the same no-lookahead rule.

**It does not show why a forecast is better or worse.** Beating a naive rule is not
evidence of rationality or of information efficiency.

---

## Review score

**Definition.** `review_score`, an integer 1–5, left by the customer.

**Aggregates use `avg()` and are reported to three decimals**, because scores are
integers and a two-decimal average hides a real difference between 4.296 and
4.30.

**Review scores are near-census; written comments are selected.** 98,673 of 99,441
orders carry a review score, so 768 have none; averages describe the scored orders,
not a perfectly complete census. A written comment is much rarer and selected by
outcome: 57.57% of late orders and 39.07% of on-time orders carry one, and 42.04%
against 7.22% carry a low-star comment. Project 03 models the selected complaint
corpus, not the population of all orders.

**One review per order is used in `fct_orders`, not all of them.** 99,224 review
rows cover 98,673 distinct orders, so a direct join would inflate order counts,
and 768 orders have no review at all. Where an order has more than one review, the
**latest** is used — chosen over the maximum, which would systematically flatter
the result. See [decision 0002](decisions/0002-aggregate-to-the-order-grain.md).

**The distribution is bimodal** — 57,328 fives against 11,424 ones — which is why
`pct_review_score_le2` accompanies every average. A mean of 4.3 is consistent with
both a happy marketplace and a polarised one.

---

## Active customer

**Definition.** A distinct `customer_unique_id` that placed at least one order in
the period.

**The person, not the order.** `customer_id` is assigned per order, so counting it
would make every customer look new every time they returned. See
[decision 0004](decisions/0004-the-customer-is-customer-unique-id.md).

---

## Repeat-purchase rate

**Definition.** Customers with more than one order ÷ all customers.

**Measured: 3.12%** — 2,997 of 96,096 people. This is the project's least
comfortable finding and it is stated as a headline rather than buried: the
overwhelming majority of this marketplace's customers buy once.

**It is a floor, not a ceiling.** `customer_unique_id` is derived by the source
system and imperfect; a person who changes their details may be counted twice,
which would make retention look better, not worse.

---

## Cohort retention

**Definition.** `mart_cohort_retention.retention_pct` = customers from a cohort who
ordered again in a given month ÷ the size of that cohort × 100. The cohort is the
month of a customer's **first** order; `month_offset` is how many months later
they returned.

**Offset 0 is 100% by construction** — it is the acquisition month itself. It is
not a finding, and it is asserted by a test, because an offset-0 that is *not*
100% means the cohort logic is broken rather than that the business changed.

**Offsets are counted on the calendar**, not in days, so a 30-day month cannot
create an off-by-one; offset 1 can mean anything from 28 to 62 days after the
first order. The table includes a zero-activity row for every cohort and offset
the snapshot can observe, so a cohort with no returns stays in the denominator.
Long offsets therefore use only older cohorts: offset 12 is estimated from
31,243 eligible customers in 13 cohorts, not all 96,096.

**Counted in distinct people**: a customer who ordered twice in one month is one
retained customer, not two.

---

## RFM

**Definition.** Each customer scored 1–5 on Recency and Monetary with `ntile(5)`,
plus a count-based Frequency score and a segment label. In `mart_rfm`.

**Direction of the scores, which is the trap.** Recency is *days since* the last
order, so smaller is better and the scores are ordered descending — `r_score = 5`
is the **most recent** customer. Frequency and Monetary are ascending, so 5 is the
best. Getting one of these backwards produces a working model with no error
message that quietly ranks the best customers as the worst.

**The snapshot date is the day after the last order in the data**, so no customer
can have a negative recency.

**Ties are broken by `customer_unique_id`.** Recency and spend have many tied
values, and `ntile` splits a tie across buckets in whatever order the database
happens to return the rows. Without a tiebreaker the same data gave segment counts
that differed by a few customers between runs. Ordering by `customer_unique_id`
after the score makes the buckets reproducible; it is an arbitrary but fixed rule,
not a claim that one tied customer is better than another.

**`f_score` is the order count capped at five**, not an `ntile`: 1 order scores
1, 2 scores 2, and 5+ scores 5. 96.9% of customers ordered exactly once, so an
`ntile` would split that tied mass arbitrarily and invent high-frequency
customers. The capped count keeps the score monotone and makes the segment rule
interpretable; it is still close to uninformative here, and that flatness *is*
the finding.

---

## Orders vs order items

**Two grains exist and mixing them is the most likely way to get a wrong total.**

- `fct_orders` — one row per order. Use it for counts of orders, order value and
  delivery outcomes.
- `fct_order_items` — one row per item. Use it for anything about products,
  categories or sellers.

An order with four items appears once in `fct_orders` and four times in
`fct_order_items`. Summing freight from the items table while counting orders from
the orders table would count the freight once per item.

---

## Late-delivery model (Project 02)

**Question.** At the moment an order is placed, how well can its risk of arriving
late be ranked using only information that exists at checkout?

**Target.** `mart_order_features.is_late`, the same whole-day definition used in
Project 01. An order needs an observed delivery timestamp to have a label. The
2,965 orders without one are excluded from training and evaluation; they are not
all “never delivered” (1,107 shipped, 619 cancelled, 609 unavailable, 314
invoiced, 301 processing, 8 delivered with an incomplete timestamp, and a few
earlier statuses).

**Population and split.** Training uses orders purchased before **2018-01-01**
and delivered before **2018-04-01**; test orders are purchased on or after
**2018-04-01** and have an observed label (32,150 orders, 4.42% late). The split
is temporal and non-overlapping: a random split would put the same months on both
sides and leak period-specific backlog into the score.

**Label maturity, and why the training window stops early.** A training order
must have an observable label before the test cutoff. A naive rule — purchase
before April, keep only delivered orders — looks correct but selects on delivery
speed: it drops the orders still in flight on 1 April, which are a much
higher-late-rate tail and would all disappear from training. The exact naive-rule
count and rate are not stored in the committed metrics artifact, so they are not
quoted as a number here. Training therefore stops three months before the cutoff.
That leaves **43,691 mature training orders, 5.61% late**. Seven orders purchased
before January but delivered after April are excluded from training; all seven
were late. January–March 2018 (20,628 orders, 12.89% late) is a retrospective
descriptive slice only; it is not used to fit the selected model or to choose
between models.

**Model selection.** Rolling origin at **2017-07-01, 2017-10-01 and
2018-01-01**. At each origin the model is fitted only on labels matured three
months before that date and scored on the next three months. Every order in the
test window with an eventual label is scored; no late order is dropped for
arriving after the horizon. Mean average precision selects logistic regression
(**0.122 vs 0.107**). The January–March slice is descriptive only and is not the
selection criterion. The selected model is refit on all 43,691 training orders
and scored once per run on the April–August holdout. Both models are still reported
on the holdout as a sensitivity check; they are not used to re-select.

**Feature policy.** The model uses an explicit allow-list in
`late_delivery.features.FEATURES`: cyclic month and day-of-week (sine/cosine)
encodings, purchase hour and weekend flag, promised days, customer and seller
state, the same-state flag, order composition and payment terms. Month and day
are not linear integers in the model contract. Missing product measurements stay
NULL/NaN for the median imputer instead of being coerced to zero; counts stay at
zero where zero is the true count. Anything observed after checkout — approval,
carrier hand-off, delivery date, delivery duration, days late, review score,
order status — is forbidden. `order_status` and `delivered_to_customer_at` exist
in the mart only to enforce label maturity. A new mart column is not a model
feature until it is added to the allow-list on purpose. The committed
`model_metrics.json` and `feature_importance.csv` were regenerated on the pinned
Olist revision with the current cyclic and missing-value feature contract.

**Metrics.**

- **ROC AUC** — probability that a randomly chosen late order scores above a
  randomly chosen on-time order. Insensitive to the base rate, useful for
  comparing rankers, not for choosing a threshold.
- **Average precision (AP)** — area under the precision–recall curve. With a 4.4%
  base rate this is the honest summary of ranking quality; a constant score has
  AP equal to the base rate.
- **Brier score** — mean squared error of the predicted probability. It measures
  calibration and discrimination together, so it is only meaningful if the
  predicted probability is meant to be believed.
- **Capacity precision, recall and lift** — at 5%, 10% and 20% of test orders,
  the share of flagged orders that were late, the share of all late orders
  captured, and precision divided by the test base rate. This is the operational
  framing: a fixed review budget, not a fixed probability threshold.
- **Bootstrap interval** — percentile interval over 500 resamples of the test
  rows, reported for AUC, AP, Brier and the top-decile metrics. It describes
  sampling noise within this holdout, not regime change between periods.
- **Calibration intercept and slope** — a logistic regression of the outcome on
  the predicted logit. Slope measures whether the ranking is stretched; intercept
  measures whether the level is shifted.
- **Paired bootstrap difference** — resample test rows with replacement, compute
  the metric for two scores on the same rows, and report the percentile interval
  of the difference. It answers whether one model beats another *within this
  holdout*; it does not describe period-to-period variation.
- **Rolling origin** — refit at 2017-07, 2017-10 and 2018-01 using only labels
  matured three months before each origin, then score the next three months with
  all eventual labels. This is the stability check a single holdout cannot
  provide.

**Results on the holdout.** Selected logistic: AUC 0.723 (0.711–0.737), AP 0.109
(0.099–0.121), Brier 0.0411, top-decile precision 12.3% (11.1–13.4%), recall
27.8% (25.7–29.9%) and lift 2.78× (2.57–2.99×). Precision falls as review
capacity increases: 14.6% at 5%, 12.3% at 10% and 10.3% at 20%. Boosting
scores AP 0.087 and top-decile recall 24.6%. The paired logistic-minus-boosting
AP difference is +0.0223 (95% interval +0.0127 to +0.0318) on this holdout.
Logistic also leads in rolling-origin mean AP (0.122 vs 0.107), although boosting
is slightly ahead at the 2018-01 origin (0.188 vs 0.185).

**The holdout has been reused.** The same 32,150 orders were scored by three
earlier committed designs, with logistic AUC 0.724 (`0f8aada`), 0.708 (`f42f6a2`)
and 0.685 (`ace0c86`). The cyclic and missing-value encodings were added after
the 0.685 result was known. Holdout AUC then rose 0.038 while mean rolling-origin
AUC rose 0.007 (0.605 to 0.613), and AUC on the descriptive January–March slice
fell from 0.710 to 0.661. The encodings were not chosen by their score, but 0.723
is a descriptive result that may be optimistic, not an untouched estimate.

**Calibration.** Mean logistic prediction is 3.38% against 4.42% observed.
Slope is 1.01 and intercept is +0.33. The top decile predicts 10.3% and observes
12.3%. Brier is 0.0411 against 0.0424 for a constant prediction. These measurements
describe delivered orders in the holdout and do not establish probability accuracy
for an individual order or a future regime.

Run `uv run python tasks.py train` to regenerate
`projects/02-late-delivery/reports/model_metrics.json`, the capacity table,
bootstrap intervals, monthly and rolling-origin results, and permutation
importance. The deployed report uses the export from these artifacts.

---

## Review complaint topics (Project 03)

**Scope.** One review per delivered order, the latest by
`review_created_at` (then `review_id`), matching `fct_orders`. A complaint is a
review scored **1 or 2 stars** whose comment retains at least two tokens after
normalisation. Of the 12,276 low-star reviews on delivered orders, 9,237 carry a
written comment and 9,139 survive the token filter (98 one-word verdicts are
dropped). The corpus therefore holds **9,139 complaints from 96,476 delivered
orders**, and **29.66%** come from late orders.

**The corpus is selected, not representative.** Late orders are much more likely
to be reviewed and much more likely to be reviewed badly:

| Outcome | Orders | With a comment | 1–2 star comments |
|---|---:|---:|---:|
| On time | 89,941 | 35,138 (39.07%) | 6,490 (7.22%) |
| Late | 6,535 | 3,762 (57.57%) | 2,747 (42.04%) |

Late orders are **6.8%** of deliveries but **29.66%** of the complaint corpus.
Every share below is therefore a share *of complaints*, not of orders or
customers. The report never converts one into the other.

**Model.** Latent Dirichlet Allocation with six topics, fit on the complaint text
alone. Delivery outcome is joined after fitting. The script uses unigrams and
bigrams, `min_df=20`, `max_df=0.5`, `random_state=0`, batch updates and 30
iterations. It folds accents so `nao` and `não` share a token, preserves negation,
and uses a curated Portuguese function-word list. Numeric fragments and tokens
shorter than three letters do not enter the vectoriser.

**Grouping and sensitivity.** Each complaint is assigned to the topic with the
highest weight. In the six-topic fit, delivery timing/non-arrival and
waiting/carrier form the delivery group. Quality/refund and wrong item/return
form the product group. The non-receipt/missing-items topic spans a whole
shipment and individual items, so it remains mixed alongside general purchase
complaints. The four-topic sensitivity also keeps the receipt/completeness topic
mixed. The assignments follow a review of top-weight terms, documented in
[decision 0019](decisions/0019-relabel-refit-complaint-topics.md). Both fits check
the reviewed anchors before generating output.

The seed comparison reports UMass coherence on the top ten terms for each k
from 4 to 10, at seeds 0–2. Six is retained for interpretation. The four-topic
fit combines quality and returns. Stability across seeds and the weight-based
group summaries are reported in `review_scope.json`. Hard assignment gives each
complaint one label even when its weight is spread across several topics.

**Results.** In the six-topic fit, delivery timing and waiting make up 57.3% of
late complaints and 24.8% of on-time complaints. Product accounts for 7.7%
and 47.9%, respectively, and mixed/general themes for 35.0% and 27.3%.
The levels depend on where the non-receipt/missing-items topic goes (23.6% of
late, 18.5% of on-time complaints): counted as delivery, that group becomes 80.9%
vs 43.3%; counted as product, product becomes 31.3% vs 66.4%. The direction holds
in both. The waiting/carrier topic on its own shows no clear difference (−0.8 pp,
95% interval −2.2 to +0.6, q = 0.28), so the delivery contrast comes from the
timing/non-arrival topic.
The four-topic sensitivity gives 61.5% vs 31.9% for delivery and 6.2% vs 42.0%
for product. Summing the six-topic weights preserves the direction: delivery
has 51.0% of late weight vs 26.4% of on-time weight and product has 12.8% vs
43.2%. Seed refits have mean adjusted Rand index 0.192 and mean top-term
Jaccard 0.344. For 24.8% of complaints the largest weight is below 0.5.
Seed-0 coherence peaks at k=5 and the three-seed mean peaks at k=4.

**Label audit.** The previous fit had a single-analyst audit of five complaints
per topic. It recorded 20 clear matches, 5 partial matches and 5 principally
about another theme. The sample file and case IDs were not committed, so these
counts are not independently reproducible. The audit belongs to that earlier
partition. The refreshed fit was reviewed by its top terms and has no new
row-level human audit or estimate of individual classification accuracy.

**Topic share.** `share_pct` = complaints assigned to a topic ÷ all 9,139
complaints. `late_share_pct` and `on_time_share_pct` use a different denominator
each: complaints from late orders (2,711) and complaints from on-time orders
(6,428). They therefore sum to 100% within each column, and the two columns
describe different populations.

**Difference and uncertainty.** `diff_pp` is `late_share_pct − on_time_share_pct`
in percentage points. Its 95% interval comes from an unpooled two-proportion
normal approximation; the p-value comes from a pooled two-sided z-test. Six
topics are tested together, so `q_value` is the Benjamini–Hochberg adjusted
p-value across those six tests. A topic is called over-represented only when the
interval excludes zero and `q_value` is small; the report also prints the
interval so a reader can see the size of the gap, not only its significance.

**What this does not measure.** The topic model describes *what the text is
about*, not sentiment: the star rating supplies the negative signal. A topic
being over-represented among late orders is an association between a delivery
outcome and the subject of a complaint. It is not evidence that lateness caused
that complaint, and the selected corpus makes even the association descriptive of
complainers rather than of all customers.

## Interest coverage and leverage (Project 06)

**Interest coverage** is EBIT divided by financial expenses, both from the consolidated
income statement: EBIT is account `3.05` and financial expenses are the negative of
account `3.06.02`. A company-year whose financial expenses are zero or positive has no
coverage and is left out of that year. The ratio can be negative and is heavily skewed, so
the project compares medians.

**Leverage** is gross debt divided by total assets: loans and financing, current (`2.01.04`)
and non-current (`2.02.01`), over account `1`.

**Restated filings.** For each company and fiscal year only the highest `VERSAO` is used,
and amounts are converted to currency units with `ESCALA_MOEDA`.

How the model (`fct_company_year`) applies these, where the decision left a gap:

- Only rows from the file of their own fiscal year (`ORDEM_EXERC` ULTIMO) are used; the
  PENULTIMO rows are kept in staging and ignored.
- For each company, scope (consolidated or individual) and year the latest period end wins
  (a few companies file a short transition period in the same year), then the highest `VERSAO`.
- An account a filing repeats with different values is ambiguous and left NULL, not guessed.
- Gross debt is NULL when neither `2.01.04` nor `2.02.01` is reported, not zero. It is also NULL
  when a filing repeats either account with different values. No filing does so today,
  so the rule changes no published number.
- Holdings are every registry sector starting `Emp. Adm. Part`, not only the plain
  `Emp. Adm. Participações`; the list is in `macros/cvm_sectors.sql`.

**The groups, the test and the placebo** are fixed in
`docs/decisions/0011-cvm-leverage-and-interest-coverage-design.md`, written before any
coverage figure was computed.

**Attrition is counted in two steps.** Of 374 non-financial companies with a filing,
127 lack a filing in one or both of the two years (leaving 247 with both) and 12 more have
filings in both but no coverage defined in both (leaving the 235-company panel), so
139 of 374 leave the panel.
For the attrition breakdown by leverage group, tercile cutpoints are calculated on the
235-company tested panel and applied to every company with a defined 2020 leverage,
including companies that later leave the panel. Companies without baseline leverage
are counted in an explicit `no_baseline_leverage` bucket; all four stages are in
`cvm_leverage.json` and `p06.json`'s `attrition.by_group`. This assigns dropouts
for description; it does not repair selection bias or make the tested groups
causal.

**Placebo and stratified medians.** The placebo splits company names A–M against
N–Z, which covers 234 of the 235 panel companies (160 vs 74); 2W ECOBANK S.A. is
excluded because its name starts with a digit, not an A–Z letter. For the
stratified baseline-coverage sensitivity, the reported group medians are weighted
within-stratum medians so that `median_high - median_low` reconciles with the
weighted stratified difference.

**It does not show that higher rates caused a fall in coverage.** It compares groups that
differ in many ways besides leverage, over two fiscal years, in a sample that loses the
companies that left the market; if missingness relates to leverage, the surviving panel
can be biased in either direction.

## Low reviews attributed to late delivery (Olist)

The "about 499 fewer one- and two-star reviews" figure is an **illustrative scenario**,
`940 x (62.39% - 9.27%)`, not a causal forecast or a prediction for any individual
parcel. 940 is the implied reduction in late orders if all 12,353 Rio deliveries had
São Paulo's observed 4.49% late rate rather than Rio's 12.10%
(`12,353 x (12.10% - 4.49%) ≈ 940`). It assumes the delivery composition and all
other conditions stay fixed under that counterfactual. 62.39% is the share of reviewed
late orders with a score of 2 or less over **all** late orders; 9.27% is the same share
for on-time orders. Multiplying 940 by that 53.12 percentage-point difference assumes
reassigned orders resemble the current late orders and that score propensities stay
fixed. Reproduce:

```sql
select is_late,
       count(*) filter (where review_score is not null)                      as reviewed,
       round(100.0 * count(*) filter (where review_score <= 2)
             / count(*) filter (where review_score is not null), 2)          as pct_score_le2
from analytics_marts.fct_orders
where is_late is not null
group by 1;
```

An earlier version used 49.36%, which is the rate of the "late: up to 7 days" bucket only, and
reported 377. The bucket rate understates the all-late rate, so the figure was corrected. It is a
cumulative association over the 25-month snapshot, not a causal or annual figure.

---

## Pipeline reliability & reproducibility (Project 07)

**Scope and protocol.** Fixed before measurement in
[decision 0016](decisions/0016-pipeline-reliability-study.md). Every observation
is one independent GitHub-hosted `ubuntu-24.04` runner job (one trial) executing
against this repository's synthetic-fixture verification pipeline with
`postgres:18` and dependency caches disabled.

**These are operational case-study measurements, not DORA metrics.** The study
is descriptive, pre-specified, and non-causal. No null-hypothesis significance
tests, p-values, or "elite DORA" labels are reported. Primary timings come from
monotonic clock timestamps inside `projects/07-pipeline-reliability/src/reliability/harness.py`,
not from scrape-resolution Prometheus samples.

**RQ1 — Reproducibility (`n = 10` verification-pipeline rebuilds on the synthetic fixture):**

- **`rebuild_success`** — boolean; TRUE when all 7 reference pipeline stages
  (`deps_install`, `lint`, `pytest`, `offline_contract`, `dbt_ci`,
  `backup_verify`, `fingerprint`) exit 0 and expected outputs exist.
- **`rebuild_seconds`** — wall time in seconds from immediately after checkout
  completes to immediately after the artifact fingerprint is written. Runner
  queue, provisioning, checkout, and post-job cleanup are excluded. Summarised
  nonparametrically by median, interquartile range (IQR), minimum, and maximum;
  per-stage durations are reported alongside the total.
- **`artifact_fingerprint`** — SHA-256 hex digest over a canonical serialisation
  of every base table in `analytics_marts` built from the synthetic fixture
  (table names, column names, and deterministically sorted rows) together with
  the committed `web/src/data/*.json` files. Timestamps, paths, run IDs, and
  other non-deterministic metadata are excluded by construction. Reported with
  `fingerprint_unique_count` and exact hash equality across trials.

**RQ2 — Controlled fault injection (`n = 5` trials per scenario × 3 scenarios):**

- **`detected`** — boolean; TRUE when the target verification command exits
  non-zero due to the injected fault (`S1_backup_integrity`,
  `S2_fixture_schema`, or `S3_freshness_slo`).
- **`detection_seconds`** — wall time in seconds from fault activation / state
  preparation completion to the failing verification command exiting non-zero.
  Fixture setup and fault preparation are excluded.
- **`recovered`** — boolean; TRUE when the recovery/restore command returns the
  system to a verified good state (exit 0).
- **`recovery_seconds`** — wall time in seconds from detection to the recovery
  command exiting 0 in a verified good state.

**Uncertainty (exact Clopper–Pearson 95% CI).** Success proportions
(`rebuild_success`, `detected`, `recovered`) are reported with exact
Clopper–Pearson 95% binomial confidence intervals. Because `n = 10` (RQ1) and
`n = 5` per scenario (RQ2) are small, even 10/10 (`69.2%–100%`) and 5/5
(`47.8%–100%`) produce wide intervals; these are ceiling-effect observations on
deterministic synthetic drills, not proof of production reliability.

**Invalid trials and deviations.** Per decision 0016, a trial is invalid only if
runner startup or environment/prep fails *before* fault injection or measured
verification begins; valid failures are kept as data. The harness now raises a
preparation-only `PreparationError` for prep failures and records any
post-injection exception as a valid outcome (`detected=false, recovered=false`).
The committed 25-trial matrix was obtained under the earlier stricter rule (any
scenario exception marked a trial invalid) and was not re-run afterwards; no
post-injection exception occurred in it. Run `#52747211762`'s `root`-owned
`dump.pg` prep error was fixed in PR `#91`; its raw trial artifacts were not
retained/committed, so it is reported only as a protocol deviation without an
independent repository audit trail. The committed matrix's `postgres` field holds
the `psql` client version (16.16); the service container was `postgres:18`.
`collect_environment()` now records client and server (`select version()`) versions
separately, image tag/id, and CPU/RAM, and the outcomes are described as
verification-pipeline rebuilds on the synthetic fixture, not production
reliability claims.

---

## Edge SLM viability & risk decision study (Project 09)

**Scope and provenance.** Pre-specified in
[decision 0017](decisions/0017-slm-viability-study.md); post-review
implementation corrections and the multi-node scenario assumption are recorded
in [decision 0018](decisions/0018-p09-critical-review-corrections.md).
Physical hardware
telemetry is snapshotted from the MIT-licensed repository
`AndersonTavares0/llm-research-bench` (pinned commit
`d4fbafa025654a6822870e6da178a2d5ce38b504`, NVIDIA GeForce GTX 1050 Ti,
4096 MiB GDDR5, 112 GB/s, `llama.cpp b12024`) and SHA-256 verified on every
load. All pinned upstream snapshots are SHA-256 verified on load:
`researchData.json` (`90f3a9f5…`), `system_metrics.json` (`c65733e7…`),
`empirical_slm_benchmark_results.json` (`17278333…`),
`quant-cascade-oracle-v1.json` (`110b7f17…`), `quant_comparison_results.json`
(`00a99687…`) and `mtp_ablation_results.json` (`8c059c54…`). Every published
number carries an explicit evidence tier:

- **`[MEASURED]`** — 7 evaluated SLMs (`0.5B–4.0B`), 5 Track A/C benchmarks
  (`bm-completion-cap`, `bm-constraint-format`, `bm-tool-calling`,
  `bm-kv-needle`, `bm-offload-layers`), and 21 physical sweep rows recorded on
  the single GTX 1050 Ti testbed. Primary top-level model telemetry is the
  `system_metrics.json` condition (verified field-for-field for the 4 models
  present there: Gemma-4:E2B `1510 MiB`, `468.2` prompt tok/s, `46.3` decode
  tok/s; the other 3 models come from `researchData.json` top-level records).
  The 10-trial `empirical_slm_benchmark_results.json` runs are a **separate
  measured condition** (`Gemma-4:E2B` peak `2036.69 MiB`, decode mean
  `43.35 tok/s`) and are reported only in their own labelled block with
  distributions and bootstrap 95% CIs — never mixed into the primary fields.
- **`[PARTIAL]`** — `bm-concurrency-slots` (`n = 3` repeated leases, non-equal
  per-slot context), `bm-hotpotqa-pilot` (`n = 15` items, 3/20 batches), and
  exploratory `quant-cascade-oracle-v1`. Used only as bounded directional
  evidence with explicit caveats.
- **`[UNMEASURED]` (`ready`)** — `bm-defensive-cwe` (24 cases),
  `bm-defensive-cve` (20 cases), and `bm-defensive-chatbot` (18 scenarios).
  Evaluator suites exist, but **no model has been measured on them**; they are
  never cited as safety scores and keep open-ended customer chatbots `NO-GO`.
- **`[SCENARIO]`** — Cloud API tariffs (dated `2026-12-30`), electricity
  tariffs, hardware CapEx/power envelope, Brazilian MLOps labor, queueing
  projections, and the hypothetical *VarejoSul Ops* workload (`15,000`
  tickets/month = `21.75 M` tokens/month).

**Portuguese tokenizer fertility tax (`pt_br_token_tax_pct`).**

- **Definition.** `(pt_br_fertility / en_us_fertility − 1) × 100`, measuring
  percentage token expansion for Brazilian Portuguese relative to US English
  (`en_us_fertility = 1.10` baseline).
- **Measured range.** `+22.73%` (`Gemma-4:E2B`, `1.35` tok/word) to `+111.82%`
  (`SmolLM2:1.7B`, `2.33` tok/word).

**Effective Portuguese throughput (`effective_pt_words_s`).**

- **Definition.** `generation_tok_s / pt_br_fertility` (Brazilian Portuguese
  words decoded per second).
- **Why not raw `tok/s`.** A tokenizer that splits Portuguese words into twice
  as many subwords inflates raw `tok/s` without delivering more readable words
  per second; `effective_pt_words_s` puts models on a common language-output
  unit.

**Pareto dominance under the `3840 MiB` safe ceiling.**

- **Feasibility constraint.** `vram_peak_mib <= 3840.0 MiB` on a 4096 MiB GPU,
  reserving `256 MiB` for OS and CUDA driver headroom (`vram_headroom_mib =
  4096 − vram_peak_mib`).
- **Dominance rule.** Exact Pareto rank peeling (`pareto_rank = 1` for
  non-dominated models) over three maximized objectives: `composite_quality`
  (unweighted mean of ARC-Challenge, HellaSwag, GSM8K-flex, and IFEval-strict),
  `effective_pt_words_s`, and `vram_headroom_mib`.
- **Utopia knee.** The feasible frontier model minimizing normalized Euclidean
  distance (`utopia_distance`) to the ideal point across the three objectives
  (`Gemma-4:E2B (MTP)`, `utopia_distance = 0.632`).

**M/G/1 queueing ceiling at 70% utilization.**

- **Service time.** `E[S] = input_tokens / prompt_eval_tok_s + output_tokens /
  generation_tok_s` (`1,200` input + `250` output tokens for *VarejoSul Ops*).
- **70% utilization cap.** Sustainable single-GPU throughput is capped at
  `ρ = 0.70` (`sustainable_req_per_hour_70pct = 0.70 × 3600 / E[S]`), scaled to
  monthly capacity over `720 h/mo` (24/7 daemon) and `198 h/mo` (business
  hours). For `Gemma-4:E2B (MTP)`, the 70% daemon ceiling is `330.4 M` tok/mo
  (`227,865` tickets/mo).
- **Queueing wait and KV slots.** Expected wait at `ρ = 0.70` uses the
  Pollaczek–Khinchine M/G/1 formula `W_q = (ρ / (1 − ρ)) × ((1 + C_s²) / 2) ×
  E[S]`. Concurrent KV-cache slot limits use the single-model sweep slopes
  (`113.0 KiB/tok` for `f16` vs `60.3 KiB/tok` for `q8_0`), labelled as a
  **transferred scenario assumption** for the other models rather than
  per-model measured concurrency. The 5-user chatbot latency
  (`service_time_s × 5`, about `39.81 s` for Gemma-4:E2B) is a deterministic
  screening approximation with **no p95** (`p95 = null`); the empirical-trial
  condition gives about `41.65 s` as a sensitivity range, and the concurrency
  sweep is partial (`n = 3` leases, non-equal context).

**TCO Monte Carlo break-even $M^*$ and LGPD / ANPD Res. 19/2024 rules.**

- **Monthly edge TCO.** `CapEx_mo + IdlePower_mo + ActivePower_mo + h_eng ×
  r_eng`, using `$0.19/kWh` taxed Brazil commercial electricity and `720 h/mo`
  as base. Engineering labor uses Brazil CLT loaded rate `r_eng = $17.50/hr`
  (`R$ 100/hr` base), reported for both `0 h/mo` (sunk/hobby ops) and `4 h/mo`
  (burdened enterprise ops). At the `21.75 M` tok/mo base, one node has
  `$7.50` CapEx, `$5.47` idle power and about `$0.60` active power: totals are
  `$13.57/mo` at 0 h/mo and `$83.57/mo` at 4 h/mo (fixed floors `$12.97` and
  `$82.97` before active power).
- **Utilization and multi-node scaling.** A single node's 100% physical
  capacity is `472.0 M` tok/mo (`330.4 / 0.70`), so active utilization is
  `(volume / nodes) / 472.0`. Above the measured `330.4 M` tok/mo 70% daemon
  ceiling, the scenario scales `nodes = ceil(volume / 330.4)`; CapEx and idle
  power scale linearly with `nodes`, and ops hours scale by
  `1 + 0.5 × (nodes - 1)`. At `500 M` tok/mo the model uses `2` nodes
  (`$144.71/mo` local 4 h/mo; `$157.13/mo` cascade 4 h/mo vs `$75.86/mo`
  Gemini and `$113.79/mo` GPT-4o-mini). This is a scenario extrapolation, not
  a benchmark on a two-node cluster.
- **Break-even $M^*$.** Closed-form single-node monthly token volume (millions
  of tokens, `82.76%` input / `17.24%` output split) at which local edge
  monthly TCO equals blended cloud API spend. At 4 h/mo ops: `60.61 M` vs
  `gpt-5.4-mini`, `414.75 M` vs `gpt-4o-mini`, `586.66 M` vs `claude-haiku-5-5`
  and `668.10 M` vs `gemini-2.5-flash-lite`; at 0 h/mo: `9.48 M`, `64.84 M`,
  `91.72 M` and `104.45 M` respectively. Every break-even except
  `gpt-5.4-mini` exceeds the single-node ceiling and is flagged
  `exceeds_single_node_ceiling = true`.
- **Monte Carlo sensitivity (`N = 10,000`, `seed = 42`).** Jointly samples API
  pricing, electricity tariff, CapEx range, and ops maintenance hours/rates.
  **Utilization is not a free draw**: it is derived from demand/capacity,
  `(volume / nodes) / 472.0`, and the consequence table is reported separately.
  Overall local-edge monthly cost quantiles at the base workload are `$27.87`
  (P10), `$82.79` (P50) and `$140.76` (P90). At `21.75 M` tok/mo, `P(Edge wins)`
  is `0.0%` against `gemini-2.5-flash-lite`, `claude-haiku-5-5` and
  `gpt-4o-mini` (`11.91%` vs `gpt-5.4-mini`); at `250 M` it rises to `12.78%`,
  `16.12%`, `26.42%` and `100%` respectively.
- **Multi-node break-even and explicit scenarios.** Closed-form $M^*$ remains
  explicitly single-node; numerical multi-node crossing estimates (unbenchmarked
  scenario extrapolation, searched above `330.4 M`) are reported alongside and
  are `655.4 M` for GPT-4o-mini (none for the other APIs within the `2000 M`
  search cap). Three explicit non-baseline scenario blocks are reported:
  (a) quality rework using the measured failure rate (unconstrained
  `json_object` 12/30 failures → `$10,582.20/mo` point estimate at 15k tickets
  × `$1.7637` SAC rework, CI `$6,505.57–$15,259.43`; strict JSON Schema 0/30
  failures, point `$0` with upper CI `$3,003.04`); (b) dated cloud discounts
  (50% batch — non-ZDR for PII, 90%/50% ZDR prompt caching at explicit
  cached-input shares); and (c) cascade local-share sensitivity at
  `50/80/90/95%`.
- **LGPD & ANPD Res. 19/2024 compliance rule.** Cloud API paths handling
  Brazilian PII require a Data Processing Agreement (DPA), Zero Data Retention
  (ZDR) endpoints, and international transfer mechanisms under ANPD Resolution
  CD/ANPD No. 19/2024; asynchronous non-ZDR Batch APIs are disallowed for PII
  workloads and excluded from ZDR cloud baselines.

**Leakage-free LOGO-CV / LOO-CV + conservative OOM margin.**

- **Static allow-list.** `src/slm_viability/predict.py` predicts
  `vram_peak_mib` and `log(generation_tok_s)` (back-transformed with Duan's
  smearing estimator) strictly from pre-run static features (`parameters_b`,
  `quant_bits`, `context_length`, `kv_bits`, `ctx_kv_mbit = ctx × kv_bits /
  1e6`, `is_mtp`); no post-run telemetry is allowed as an input. Explicitly
  `n = 7` models and **`ctx_kv_mbit` is constant** across all 7 rows, so only
  three features vary; the estimator is qualified as a small-sample
  engineering approximation. The `ctxkv2` sweep uses the bilinear
  `ctx_kv_mbit` feature (`R² = 0.9950`).
- **Validation.** Leave-One-Out and family-grouped Leave-One-Group-Out CV
  (`4` model families) compare regularized `Ridge` against a naive
  out-of-fold mean baseline. VRAM: LOO `MAE = 224.91 MiB`, `R² = 0.8721`;
  LOGO `MAE = 228.22 MiB`, `R² = 0.8508` (vs naive `MAE = 555.21 MiB`).
  Decode throughput: LOO `MAE = 11.39 tok/s`, `R² = 0.5687`; LOGO
  `MAE = 9.53 tok/s`, `R² = 0.7352`. Out-of-fold metrics include 1,000-draw
  percentile bootstrap CIs to expose the small-sample spread.
- **Conservative OOM margin.** The recommended buffer is the maximum positive
  out-of-fold VRAM residual across LOO, LOGO and sweep CV (`495.22 MiB`; LOO
  max `453.46 MiB`, LOGO max `495.22 MiB`, sweep max `31.85 MiB`). The q95
  residuals remain reported as diagnostics (`394.24 MiB` LOO, `445.75 MiB`
  LOGO, `24.99 MiB` sweep). Added to Gemma-4:E2B's `1,510 MiB` peak, the
  conservative budget is `2,005.22 MiB <= 3,840 MiB`. Explicitly reported as
  a small-sample engineering estimator on one GTX 1050 Ti, not a universal
  hardware law.

**Reliability intervals and data-driven decision gates.**

- **Wilson 95% binomial intervals.** Measured rates are parsed from the
  benchmark summaries and reported with intervals: strict JSON Schema
  `30/30` (`p = 1.0`, Wilson `0.886–1.000`) vs `json_object` `18/30`
  (`0.600`, `0.423–0.754`); native tool calling `18/18` (`0.824–1.000`) vs
  JSON-mediated `2–8/18` (`0.111–0.444`, aggregating 1.9k, 3.8k and 7k
  contexts — not one homogeneous context); completion cap 512 `30/30` vs
  256 `24/30`. Multi-step reliability is propagated with 10,000 Beta draws;
  no `1.0^3 = 1.0` certainty is published (`3-step` strict-schema interval
  `0.662–1.000`, JSON-object `0.075–0.436`, JSON-tool low `0.000014–0.029`).
- **Decision gates.** Every scenario verdict is computed from the payload and
  explicit policy thresholds (`decision.py`), not hardcoded: scenario 1
  `NO-GO` unless local edge beats the cheapest cloud; scenario 2 `GO` only if
  schema rate, cap ≥ 512, cap-512 validity and VRAM+margin pass; scenario 3
  `CONDITIONAL` because 100–500 M beats the mid-tier reference but not the
  cheapest cloud and crosses the single-node ceiling; scenario 4 `NO-GO` when
  VRAM and chain reliability both fail; scenario 5 `NO-GO` on SLA and
  unmeasured defensive suites; scenario 6 `CONDITIONAL` until RQ-B3 router
  recall is audited; scenario 7 is **`GO` for n8n + deterministic rules + ZDR
  cloud API** below the cheapest-cloud break-even.

**Sweep sensitivity and exploratory cascade oracle.**

- **All 21 sweep rows summarized.** `ctxkv2` (`n = 6`) yields observed VRAM
  slopes; `offload2` (`n = 4`, Llama-3.2:3B) shows layer-offload VRAM/duration
  trade-offs; `concurrency` (`n = 3`, ctx 2048) and `h4` (`n = 6`, ctx 8192)
  show context-dependent concurrency gains; `kvquality` (`n = 2`, ctx 4096)
  compares f16/q8_0 duration and VRAM.
- **Quant cascade oracle.** Exploratory Q4_K_M vs Q8_0 on Qwen3-1.7B on a
  **separate RTX 3060 Ti 8 GiB host** (`local-rtx3060ti-8gib`), not the
  GTX 1050 Ti; `n = 100` fixed first-item subset per task, one greedy run per
  arm, packaging confounded with precision. ARC `acc` oracle `0.52` vs best
  arm `0.50` (`+0.02`), Clopper–Pearson 95% CI `41.8–62.1`, McNemar exact
  `p = 0.289`; HellaSwag oracle `0.45`, McNemar `p = 1.0`. The oracle is an
  upper bound with hindsight and is **not** a deployable router measurement;
  cross-model cascade replay is blocked.

**Web simulator and export parity.**

- `web/src/lib/slmDecision.ts` loads its economic/capacity constants directly
  from the committed `web/src/data/p09.json` `simulator_assumptions` block
  (generated from `tco.py` / `tariffs_2026.json`) rather than duplicating
  hardcoded numbers. Local/cascade recommendations require beating the
  cheapest cloud API (fixing the prior `economics_mid` bug), and the
  `> 330.4 M` branch compares cloud vs multi-node/cascade economically.
  Batch service time and deterministic interactive latency (`service_time_s ×
  users`, no p95) are separate labelled fields. A Python parity test executes
  the TypeScript evaluator via `sucrase-node` and compares it with the report.
