# 0019 — Review topic labels and groups after refitting

**Status:** Accepted  
**Date:** 2026-12-30  
**Updates:** [0008](0008-review-corpus-and-topic-model.md) for topic labels,
group assignments and the scope of the historical audit.

## Situation

With accent folding and the revised Portuguese stopword list, the old
six-topic labels no longer match the fitted terms. The original anchor check
stopped the refresh when topic 0 no longer contained `qualidade`. Numeric topic
IDs have no meaning across fits, including between six and four topics.

## Decision

Review the most heavily weighted terms for each fit before comparing topic
shares by outcome. In the six-topic fit, group delivery timing and waiting/carrier
complaints as delivery timing and waiting. Group quality/refund and wrong item/return
as product. A separate topic mixes complete non-receipt and missing items, so
leave it in the mixed group alongside general purchase complaints. Apply the same
principle in the four-topic fit, which combines the product themes but still
has a topic that mixes receipt and completeness. Verify anchors for both fits
before writing reports. The leading terms are committed in `topic_terms.csv` and
`topic_terms_k4.csv`.

## Consequences

The group is not called "non-receipt" because the topic holding most full
non-receipt complaints is in the mixed group. Moving that topic changes the
levels, not the direction; `docs/metrics.md` gives both alternatives. The
waiting/carrier topic is the weakest delivery label: its terms also include
partial shipments, and its share barely differs by outcome. The matching four-topic theme
also mixes in general purchase terms, so that fit is a coarse check, not an
independent confirmation.

The group shares describe this labelling of the refreshed fit and cannot be
compared to the previous shares as a change in customer behaviour. The earlier
30-complaint audit belongs to the previous partition. The refreshed labels have
been reviewed against the top terms and have no new row-level human audit.
Keep the corpus selection, overlapping themes and analyst judgement visible.
