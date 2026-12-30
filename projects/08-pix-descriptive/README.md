# Project 08 — Pix Descriptive Analysis

How did monthly Pix transaction volume, value, and average ticket evolve across
person-to-person (P2P), person-to-business (P2B), and business-to-business (B2B)
flows in Brazil, and how concentrated is activity across municipalities?

This study is strictly descriptive. It makes no causal claim about substitution
of TED, DOC, boletos, cards, or cash, and no inference about individual-level
financial inclusion from aggregate counts. The pre-specification and mandatory
verification gates are recorded in
[decision 0015](../../docs/decisions/0015-pix-descriptive-design.md).

## Verification gates

Before publishing any chart or headline figure:

1. Confirm exact units (raw counts vs thousands, BRL vs BRL millions) against
   the BCB OData `$metadata` and a live cross-check sample.
2. Reconcile municipality-level totals against national monthly totals and
   surface any residual or `N/D` bucket share explicitly.
3. Confirm whether on-us (intra-institution) transactions are included or
   excluded in each Olinda resource; never pool SPI-only and total-Pix series.
4. Confirm the formal definition of `QT_PES_*` before computing any per-user
   metric.

## Reproduce

```bash
uv run python tasks.py db-up
uv run python projects/08-pix-descriptive/scripts/collect_and_load.py --start-ym 202011
uv run python tasks.py dbt-build
uv run python projects/08-pix-descriptive/scripts/export_input.py --out data/pix/mart_export.json
uv run python projects/08-pix-descriptive/scripts/analyze.py --input data/pix/mart_export.json
uv run python tasks.py test
```

`analyze.py` writes `reports/pix_summary.json`; only tested aggregates are
exported. Collector and analyzer tests are 100% offline.

## Sources and licence

Pix transaction statistics (`EstatisticasTransacoesPix` and
`TransacoesPixPorMunicipio`) are from the Banco Central do Brasil open data
portal (`Pix_DadosAbertos`), licensed under **ODbL 1.0**:

> Banco Central do Brasil — Pix_DadosAbertos (ODbL 1.0)

Raw files are downloaded on demand into git-ignored `data/pix/` and are never
committed to this repository.
