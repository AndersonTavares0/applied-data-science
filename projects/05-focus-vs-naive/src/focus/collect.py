"""Collect Banco Central and IBGE open data as raw JSON rows.

Stdlib only. Every request goes through `fetch_json`, which is the one place the
trust boundary lives: https only, a fixed host allow-list, no redirects, a
timeout and a response size cap. URLs are assembled from constants plus
percent-encoded parameters, never from free-form input.
"""

from __future__ import annotations

import json
import urllib.error
import urllib.request
from collections.abc import Callable
from datetime import date
from pathlib import Path
from urllib.parse import quote, urlsplit

ALLOWED_HOSTS = frozenset({"olinda.bcb.gov.br", "api.bcb.gov.br", "servicodados.ibge.gov.br"})
TIMEOUT_SECONDS = 60
MAX_RESPONSE_BYTES = 64 * 1024 * 1024
PAGE_SIZE = 10_000
MAX_PAGES = 100  # 1M rows; the monthly resource is ~120k today
# Daily SGS windows over 10 years are rejected; chunk everything to stay clear.
SGS_WINDOW_YEARS = 9

OLINDA = "https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata"
SGS = "https://api.bcb.gov.br/dados/serie/bcdata.sgs"
IBGE_CALENDAR = "https://servicodados.ibge.gov.br/api/v3/calendario"

# Name -> output file. The monthly entity really is singular ("Expectativa").
OLINDA_ENTITIES = {
    "focus_annual": "ExpectativasMercadoAnuais",
    "focus_monthly": "ExpectativaMercadoMensais",
}
SGS_IPCA_MONTHLY = 433
IBGE_IPCA_PRODUCT = 9256

Fetch = Callable[[str], object]


class CollectError(RuntimeError):
    """A response was missing, oversized, redirected or not what we expected."""


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):  # type: ignore[no-untyped-def]
        return None  # a redirect could leave the allow-list; surface it as an HTTPError


def check_url(url: str) -> None:
    parts = urlsplit(url)
    if parts.scheme != "https" or parts.hostname not in ALLOWED_HOSTS or parts.username:
        raise CollectError(f"refusing to fetch {url!r}: not https on an allowed host")


def fetch_json(url: str) -> object:
    check_url(url)
    request = urllib.request.Request(
        url, headers={"User-Agent": "applied-data-science-focus/1.0", "Accept": "application/json"}
    )
    opener = urllib.request.build_opener(_NoRedirect)
    try:
        with opener.open(request, timeout=TIMEOUT_SECONDS) as response:
            body = response.read(MAX_RESPONSE_BYTES + 1)
    except (urllib.error.URLError, TimeoutError) as error:
        raise CollectError(f"request failed for {url}: {error}") from error
    if len(body) > MAX_RESPONSE_BYTES:
        raise CollectError(f"response from {url} exceeds {MAX_RESPONSE_BYTES} bytes")
    try:
        return json.loads(body)
    except ValueError as error:
        raise CollectError(f"response from {url} is not JSON") from error


def olinda_url(entity: str, skip: int) -> str:
    # Olinda decodes %20 but not '+', so build the query by hand.
    query = {
        "$format": "json",
        "$filter": "Indicador eq 'IPCA'",
        "$orderby": "Data,DataReferencia,baseCalculo",
        "$top": str(PAGE_SIZE),
        "$skip": str(skip),
    }
    encoded = "&".join(f"{quote(k, safe='$')}={quote(v, safe=',')}" for k, v in query.items())
    return f"{OLINDA}/{quote(entity, safe='')}?{encoded}"


def olinda_rows(entity: str, fetch: Fetch = fetch_json) -> list[dict]:
    rows: list[dict] = []
    for page in range(MAX_PAGES):
        payload = fetch(olinda_url(entity, page * PAGE_SIZE))
        batch = payload.get("value") if isinstance(payload, dict) else None
        if not isinstance(batch, list):
            raise CollectError(f"{entity}: response has no 'value' list")
        rows.extend(batch)
        if len(batch) < PAGE_SIZE:
            return rows
    raise CollectError(f"{entity}: more than {MAX_PAGES} pages, refusing to continue")


def sgs_windows(start_year: int, end: date, span: int = SGS_WINDOW_YEARS):
    """Disjoint (start, end) date windows of at most `span` years."""
    year = start_year
    while year <= end.year:
        last = min(year + span - 1, end.year)
        yield date(year, 1, 1), (end if last == end.year else date(last, 12, 31))
        year = last + 1


def sgs_url(series: int, start: date, end: date) -> str:
    fmt = "%d/%m/%Y"
    return (
        f"{SGS}.{int(series)}/dados?formato=json"
        f"&dataInicial={quote(start.strftime(fmt), safe='')}"
        f"&dataFinal={quote(end.strftime(fmt), safe='')}"
    )


def sgs_rows(
    series: int, start_year: int, end: date | None = None, fetch: Fetch = fetch_json
) -> list[dict]:
    rows: list[dict] = []
    for start, stop in sgs_windows(start_year, end or date.today()):
        batch = fetch(sgs_url(series, start, stop))
        if not isinstance(batch, list):
            raise CollectError(f"SGS {series}: expected a list for {start}..{stop}")
        rows.extend(batch)
    return rows


def ibge_calendar_rows(product: int = IBGE_IPCA_PRODUCT, fetch: Fetch = fetch_json) -> list[dict]:
    payload = fetch(f"{IBGE_CALENDAR}/{int(product)}?qtd=1000")
    if not isinstance(payload, dict) or not isinstance(payload.get("items"), list):
        raise CollectError("IBGE calendar: response has no 'items' list")
    if payload.get("totalPages", 1) != 1:
        raise CollectError("IBGE calendar: more than one page, raise `qtd` or add paging")
    return payload["items"]


def collect_all(
    out_dir: Path, fetch: Fetch = fetch_json, *, start_year: int = 2000, today: date | None = None
) -> dict[str, int]:
    """Fetch every source and write `<name>.json` into `out_dir`. Returns row counts."""
    datasets = {name: olinda_rows(entity, fetch) for name, entity in OLINDA_ENTITIES.items()}
    datasets["sgs_433"] = sgs_rows(SGS_IPCA_MONTHLY, start_year, today, fetch)
    datasets["ibge_calendar_9256"] = ibge_calendar_rows(fetch=fetch)
    out_dir.mkdir(parents=True, exist_ok=True)
    for name, rows in datasets.items():
        if not rows:
            raise CollectError(f"{name}: no rows returned")
        (out_dir / f"{name}.json").write_text(json.dumps(rows), encoding="utf-8")
    return {name: len(rows) for name, rows in datasets.items()}
