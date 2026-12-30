# 0013. Copy states observations and scenario assumptions, not stronger claims

**Status:** Accepted
**Date:** 2026-12-16

## The situation

Several published sentences read more strongly than the analyses behind them. The
project thesis called late delivery "the strongest signal" of dissatisfaction without
a multivariable benchmark against other factors, and that phrase was reused as a
premise in Projects 02 and 03. Project 01's "about 499 fewer low-star reviews" was
labelled an association, but the paragraph did not state the compositional and
score-propensity assumptions inside the calculation. It also described reviews as
self-selected, conflating scores (98,673 of 99,441 orders, near-census) with written
comments (57.57% of late orders against 39.07% of on-time orders). Project 06's
metadata stated the directional point estimate as a fact before the null verdict,
and attributed all 127 lost companies to a missing filing even though the panel
loses 139 of 374: 127 lack a filing in one of the two years and 12 have filings in
both without coverage defined in both. Project 05 promised a fourth sensitivity in
one place while another place said it was not implemented (it was implemented
later and is now reported beside the other sensitivities). The internal
pre-specification recorded in git was also sometimes called "pre-registered" without
saying it was not an external registry entry.

## The decision

- Published copy describes **associations in the observed records** unless a
  design supports a stronger statement. Project 01 no longer claims lateness is the
  "strongest signal" or that the marketplace is an "acquisition business";
  Projects 02 and 03 no longer reuse the superlative as a premise. The thesis in
  `AGENTS.md` and `README.md` follows the same rule.
- The 499-review figure is labelled an **illustrative scenario** with its
  arithmetic and assumptions stated in the copy and in `docs/metrics.md`: moving
  all Rio deliveries to São Paulo's observed late rate is a compositional shift,
  and multiplying by the low-score share difference assumes fixed composition and
  score propensities. It is not a causal forecast or an annual rate.
- Review scores and written comments are **described separately** everywhere:
  scores are near-census, comments are selected by outcome, and Project 03 models
  the selected corpus.
- The rules fixed in the repository before results are called an **internal
  pre-specification recorded in git**, not an external registration. Project 05's
  fourth sensitivity is implemented and reported beside the other sensitivities.
- Project 06's attrition is stated as **139 of 374**, with the 127 + 12 split, and
  its directional estimate is always paired with the interval including zero and
  the no-evidence verdict.

## What it costs

- Some headlines are longer and less punchy. The home title and meta description
  lose the superlative, and several paragraphs now carry an explicit scope sentence.
- The 499 scenario is no longer presented as a single memorable number without
  caveats; a reader who wants that number must read the assumptions with it.
- The Project 06 headline now carries the point-estimate direction and the null
  verdict together, which is less quotable than "coverage fell less".

## What it bought

The copy now matches the design and the committed artefacts. A reader can tell
which claims are observational, which are illustrative scenarios, which sample is
selected, and which analysis is confirmatory only in the internal git sense. Guard
tests in `projects/01-retail-analytics/tests/test_copy_numbers.py` keep the banned
claims, the 139/374 attribution, the scenario assumptions and the sensitivity
contradiction from returning silently.
