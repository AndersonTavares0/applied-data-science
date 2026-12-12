# 0009. A route effect must survive a within-seller, within-period comparison

**Status:** Accepted
**Date:** 2026-12-10

## The situation

Projects 01 to 03 report that late delivery concentrates on São Paulo to Rio de
Janeiro: 14.17% against 4.66% on São Paulo to São Paulo. Decision 0006 measured it
per lane and the report read the lane as the answer. That pooled number mixes two
things it cannot separate. The sellers who use a lane may differ from the sellers on
another, and the 25 months are not one period: the late share is not constant over
time.

## The decision

Project 04 tests the lane claim in two ways before it is repeated: each seller is
compared with itself across destinations, and the same lane is compared with
itself across quarters. The table is `mart_seller_route_quarter` (grain: seller,
destination state, purchase quarter) and the estimator is a plain function with a
bootstrap over sellers.

The result changes the thesis. Within the same sellers the gap is +9.44 pp overall,
but +21.36 pp inside 2017Q4 to 2018Q1 and +0.67 pp outside it (95% interval from
-0.38 to 1.82). Outside the episode, São Paulo to Rio is as late as São Paulo to São
Paulo. Other destinations were late in the same quarters, with Rio the worst. The
claim is therefore "an episode that hit Rio hardest", not "a permanent bad route".

## What it costs

- **The episode window was picked after reading the data.** It is stated as post hoc
  everywhere it is used, and the split is descriptive. Fixing it in advance would
  have needed a hypothesis this dataset could not have given.
- **The sample shrinks.** 69 sellers qualify inside the episode and 108 outside, out
  of 182 overall. Sellers without enough orders to both states are left out.
- **Single-seller orders only.** Orders split across sellers are excluded.
- **The cause stays unknown.** There is no carrier, no parcel-volume series and no
  event log, so a strike, a peak-season backlog or a regional disruption cannot be
  told apart. The page says so.
- **It revises earlier copy.** Statements that read lateness as a property of the
  lane need the temporal qualification. The site copy and the READMEs are revised in the change that adds the Project 04 page. The Quarto archive under `site/` is kept as originally written and is not deployed, so its lane wording predates this decision.
