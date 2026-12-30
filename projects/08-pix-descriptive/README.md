# Project 08 — Pix Descriptive Analysis

How did monthly Pix transaction volume, value, and average ticket evolve across
person-to-person (P2P), person-to-business (P2B), and business-to-business (B2B)
flows in Brazil, and how concentrated is activity across municipalities?

This study is strictly descriptive. It makes no causal claim about substitution
of TED, DOC, boletos, cards, or cash, and no inference about individual-level
financial inclusion from aggregate counts. The pre-specification and mandatory
verification gates are recorded in
[decision 0015](../../docs/decisions/0015-pix-descriptive-design.md).

## Live status: Blocked upstream (2026-12-30)

**26 offline tests pass in CI; live refresh is blocked upstream.** The collector,
raw loader, 64-bit dbt staging/mart models, singular reconciliation tests,
26 offline unit tests, and the manual GitHub Actions workflow
(`.github/workflows/refresh-pix.yml`, scheduled trigger disabled while upstream
is unstable) are implemented, **but publication remains paused** because the BCB
Olinda transaction FunctionImports are currently returning upstream `500`/`504`
errors. No figures, charts, or `p08.json` are published until a live run clears
all four gates below.

Diagnostic evidence recorded on `2026-12-30 UTC`:

| Endpoint / check | Result | Notes |
|---|---|---|
| `Expectativas/.../ExpectativasMercadoAnuais?$top=1` (control) | `HTTP 200` (<1 s) | Confirms `olinda.bcb.gov.br` is reachable and healthy |
| `Pix_DadosAbertos/.../PixUsuariosCadastradosDICT?$top=1` (control) | `HTTP 200` (<1 s) | Confirms non-FunctionImport Pix EntitySet responds normally |
| `Pix_DadosAbertos/.../$metadata` | `HTTP 200` (<1 s) | Confirmed FunctionImport parameter names: `Database` (national) vs `DataBase` (municipal) |
| `EstatisticasTransacoesPix` without FunctionImport param (Actions `#52753697179`) | `HTTP 400` | Fixed in PR `#95` |
| `EstatisticasTransacoesPix(Database=@Database)?@Database='202012'&$filter=AnoMes eq 202012` (Actions `#52755342962`) | `HTTP 500` | OData syntax accepted; upstream BCB backend failed internally |
| Direct probes on `202011`, `202012`, `202401`, `2024-01` (`$top=1..2`, with/without `$filter`) | `HTTP 504` / timeout (15–45 s) | Azure Application Gateway v2 timeout on both national and municipal FunctionImports |
| `_EstatisticasTransacoesPix` & `_TransacoesPixPorMunicipio` EntitySets | `HTTP 500` | `"Erro desconhecido"` |

To re-test once BCB stabilizes the upstream service:

```bash
gh workflow run refresh-pix.yml --ref main -f months=202012
```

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
