# Project 05 — Focus Survey versus Naive IPCA Benchmarks

Does the median in the Banco Central do Brasil's Focus survey forecast annual
IPCA more accurately than two benchmarks that use no survey?

The scorecard compares 24 annual targets (2002–2025) at four forecast origins.
Focus has lower RMSE at every origin, but none of the eight headline cells
survives the Holm correction. The two January benchmark rows coincide, so the
eight-cell family contains seven distinct tests; Holm is still applied to the
pre-specified eight-cell family. One pre-specified sensitivity (without 2015 and
2021) crosses at Holm 0.049 and is reported beside the headline, not as the
headline. The effective sample varies by sensitivity: for
example, the 2000–2025 sensitivity has 25 scored targets, not 26, and
`baseCalculo = 1` has only 12. The missing year is 2000. The loaded IPCA series
starts in January 2000 (`start_year` in `src/focus/collect.py`), so both
benchmarks are empty at all four 2000 origins and the scorer skips them. `baseCalculo` is undocumented by the source
service, so neither value is assigned an interpretation.

The specification is in [decision 0010](../../docs/decisions/0010-focus-scorecard-design.md),
an internal pre-specification recorded in git before scoring, not an external
registry entry. The fourth pre-specified sensitivity, approximating release
dates in every year as day 10 of the following month, is reported beside the
other three sensitivities.

## Reproduce

```bash
uv run python tasks.py db-up
uv run python tasks.py focus        # collect + load (needs network)
uv run python tasks.py dbt-build
uv run python projects/05-focus-vs-naive/scripts/export_input.py focus_input.json
uv run python projects/05-focus-vs-naive/scripts/score.py focus_input.json
uv run python tasks.py test
uv run python tasks.py web-export   # requires the other site source marts too
```

The scorer writes `reports/focus_scorecard.json`; only aggregates are committed.
The web export presents effective tested sample sizes, not the number of
configured target years. Collector tests use offline fixtures. See
[`docs/metrics.md`](../../docs/metrics.md#forecast-error-project-05) for metric
definitions and the case study for results and limitations.

## Sources and licence

Focus expectations and SGS 433 are from the Banco Central do Brasil open data
portal, licensed under ODbL 1.0. The IBGE release calendar is public information.
Raw files are downloaded on demand into ignored `data/focus/` and are not
redistributed here. Attribution is in
[`docs/acknowledgements.md`](../../docs/acknowledgements.md).
