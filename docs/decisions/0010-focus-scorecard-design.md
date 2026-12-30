# 0010. The Focus scorecard is specified before it is scored

**Status:** Accepted
**Date:** 2026-12-12

## The situation

Project 05 asks whether the Banco Central's Focus survey forecasts Brazilian inflation
better than a naive rule. The data are open (ODbL) and the question has an answer
either way, which is the reason to fix the rules first. With about two dozen
independent annual targets there is plenty of room to find a flattering result by
choosing the scoring years, the survey dates or the benchmark after seeing the errors.
This record is written before any error is computed. The background and endpoints are
in `docs/research/next-project-candidates.md`.

## The decision

**Target.** Calendar-year IPCA, compounded from the monthly series (SGS 433). Scored
years are 2002 to 2025, 24 targets. 2000 and 2001 are left out of the headline because
the survey panel was new, and are reported as a sensitivity. The choice of 2002 matches
the range in the earlier exploratory note and is disclosed as such.

**Forecast.** The Focus median for that year (`ExpectativasMercadoAnuais`, `Indicador =
'IPCA'`), taken at four origins: the first survey date on or after the 15th of January,
April, July and October. One forecast per target and origin. `baseCalculo = 0` is
used, because it is the value the API returns for the current panel. What `baseCalculo`
means is not documented in the service metadata, so it is **not verified**; `baseCalculo
= 1` is reported as a sensitivity.

**Benchmarks.** Two, both using only information published before the origin date:
(a) the last published 12-month IPCA, and (b) the previous calendar year's IPCA. A
value counts as published on its IBGE release date (calendar API from 2017); before 2017
release is approximated as day 10 of the following month, and that approximation is
flagged.

**Metrics.** RMSE, MAE, relative RMSE (Focus divided by benchmark) and mean error
(forecast minus realised), per origin.

**Test and decision rule.** Diebold-Mariano on squared-error differentials with the
Harvey-Leybourne-Newbold small-sample correction, per origin and benchmark. The family
is 8 cells (4 origins by 2 benchmarks), corrected with Holm at 0.05. The two January
benchmarks coincide by construction, so the family contains seven distinct tests, not
eight independent ones; Holm is still applied to the pre-specified eight-cell family. A result is
"Focus is better" only if relative RMSE is below 1 and the corrected test rejects.
Otherwise the report says "no evidence of a difference". It does not say Focus is worse
unless that direction is the one that is significant.

**Sensitivities, fixed now.** Without 2015 and 2021 (the two large inflation shocks);
2000 to 2025; `baseCalculo = 1`; release dates approximated for every year.

**Out of scope for the first release.** Monthly targets and the Selic and exchange-rate
expectations.

## Details fixed during implementation (before the first result was read)

- **Variance of the Diebold-Mariano statistic.** Bartlett-weighted HAC with
  `floor(n^(1/3))` lags (2 at n = 24). Each target is forecast once per origin, so the
  horizon is 1 and the textbook `h - 1 = 0` lags would ignore the serial correlation that
  persistent inflation shocks can produce. The HLN factor uses h = 1 and the p-value comes
  from t(n - 1), two-sided.
- **Mart grain.** `fct_ipca_forecast_vs_actual` carries both `baseCalculo` values
  (grain: target year x origin x `baseCalculo`) so the sensitivity needs no rebuild.
  `baseCalculo = 1` only exists from 2014.
- **January origin.** On the first survey date on or after 15 January the last published
  12-month IPCA is December's, which equals the previous calendar year's IPCA. The two
  benchmarks coincide at that origin by construction, so the eight-cell family contains
  seven distinct tests; Holm is still applied to the pre-specified eight-cell family.
- **Implemented later.** The "release dates approximated for every year" sensitivity was
  implemented by recomputing both benchmarks in the mart (`bench_*_approx` columns); it
  reports the same eight cells beside the other sensitivities.

## What it costs

- **Low power.** 24 targets per origin. A "no evidence of a difference" at twelve
  months is a likely and legitimate result, and it is published as such.
- **The scoring window is partly inherited.** 2002 comes from the exploratory note, not
  from a hypothesis fixed in a vacuum, and the headline says so.
- **Release dates before 2017 are approximate.** A mistake there can only move the
  benchmark by one observation, but it is a known weakness and has its own sensitivity.
- **`baseCalculo` is unexplained.** The headline depends on a field whose meaning the
  source does not state. The alternative value is reported next to it.
- **Eight tests, one correction.** Holm is conservative with few observations, which
  makes a real difference harder to declare.
- **Focus is not independent of policy.** Its expectations feed the central bank's
  decisions, so beating a naive rule says nothing about rationality or efficiency.
