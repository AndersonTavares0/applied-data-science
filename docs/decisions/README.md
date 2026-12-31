# Decisions

One file per decision that would be expensive to rediscover, numbered in the
order they were made.

## What belongs here

A decision belongs here when a reasonable person looking at the code later would
ask "why is it done this way?" and the answer is not visible from the code itself.
Usually that means one of three shapes:

- **A measurement changed the design.** The data disagreed with the obvious
  approach, and the obvious approach is still the obvious one.
- **A trade-off was taken.** Something was given up on purpose.
- **A bug is now guarded.** Something broke once, and the guard looks
  unnecessary to anyone who did not see it break.

Bug fixes do not belong here — the commit message and the test cover those. What
belongs here is the reasoning that a test cannot express.

## The rule

**A record is never edited to reflect a new decision.** It is superseded: a new
record is added, and the old one gains a line at the top saying what replaced it.
A decision log that gets rewritten is a decision log that cannot be trusted about
anything older than the last change.

## Index

| # | Decision | Status |
|---|---|---|
| [0001](0001-raw-columns-stay-text.md) | Raw columns stay TEXT; casting happens once, in staging | Accepted |
| [0002](0002-aggregate-to-the-order-grain.md) | Fact tables aggregate to the order grain before joining | Accepted |
| [0003](0003-lateness-in-whole-days.md) | Lateness is measured in whole days | Accepted |
| [0004](0004-the-customer-is-customer-unique-id.md) | The customer is `customer_unique_id`, not `customer_id` | Accepted |
| [0005](0005-postgres-on-host-port-5433.md) | PostgreSQL runs on host port 5433 | Accepted |
| [0006](0006-a-lane-is-a-pair-of-states.md) | Lateness is measured per seller-state to customer-state lane | Accepted |
| [0007](0007-temporal-holdout-and-feature-allow-list.md) | The late-delivery model is judged on a temporal holdout with a feature allow-list | Accepted |
| [0008](0008-review-corpus-and-topic-model.md) | Complaints, not all reviews, and a compositional topic comparison | Accepted |
| [0009](0009-a-route-effect-must-survive-seller-and-period.md) | A route effect must survive a within-seller, within-period comparison | Accepted |
| [0010](0010-focus-scorecard-design.md) | The Focus scorecard is specified before it is scored | Accepted |
| [0011](0011-cvm-leverage-and-interest-coverage-design.md) | The CVM leverage question is specified before it is answered | Accepted |
| [0012](0012-open-data-licences-and-attribution.md) | Open data is credited in every produced work, and only aggregates are published | Accepted |
| [0013](0013-observational-copy-and-scenario-assumptions.md) | Copy states observations and scenario assumptions, not stronger claims | Accepted |
| [0014](0014-cvm-attrition-groups.md) | Assign CVM attrition using baseline leverage cutpoints | Accepted |
| [0015](0015-pix-descriptive-design.md) | Pix descriptive study is specified before any numbers are computed | Implemented (paused on BCB API) |
| [0016](0016-pipeline-reliability-study.md) | Pipeline reliability and reproducibility study is specified before measurements | Accepted |
| [0017](0017-slm-viability-study.md) | Edge SLM viability, TCO, multi-agent, and chatbot decision study is pre-specified | Accepted |
| [0018](0018-p09-critical-review-corrections.md) | Project 09 post-review corrections: multi-node TCO and conservative OOM margin | Accepted |
| [0019](0019-relabel-refit-complaint-topics.md) | Review topic labels and groups after refitting | Accepted |
| [0020](0020-two-anchor-cases-and-an-archive.md) | The portfolio is two anchor cases plus an archive | Superseded by 0021 |
| [0021](0021-projects-as-reasoning.md) | Each project is told as a chain of reasoning, with a report behind it | Accepted |

## Format

Each record has a status, a date, and three sections: what the situation was, what
was decided, and what it costs. The consequences section is the point — a decision
with no downsides has not been thought about.
