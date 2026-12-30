"""Collect Banco Central do Brasil Pix open data (`Pix_DadosAbertos`) as raw JSON rows.

Stdlib only. Every request passes through `_fetch_bytes`, which enforces the
trust boundary: https only, a fixed host allow-list, no redirects, a timeout,
and a response size cap. URLs are built from constants plus percent-encoded
parameters, never from free-form input.
"""

from __future__ import annotations

import json
import time
import urllib.error
import urllib.request
from collections.abc import Callable
from pathlib import Path
from urllib.parse import quote, urlsplit

ALLOWED_HOSTS = frozenset({"olinda.bcb.gov.br"})
TIMEOUT_SECONDS = 60
MAX_RESPONSE_BYTES = 64 * 1024 * 1024
PAGE_SIZE = 10_000
MAX_PAGES = 200
MAX_RETRIES = 2
RETRYABLE_STATUS_CODES = frozenset({429, 502, 503, 504})

BASE_URL = "https://olinda.bcb.gov.br/olinda/servico/Pix_DadosAbertos/versao/v1/odata"

# Table name -> Olinda OData FunctionImport name.
OLINDA_RESOURCES: dict[str, str] = {
    "pix_national": "EstatisticasTransacoesPix",
    "pix_municipality": "TransacoesPixPorMunicipio",
}

# Exact FunctionImport parameter names verified from live `$metadata` XML.
# Note the casing difference between `Database` (national) and `DataBase` (municipal).
OLINDA_FUNCTION_PARAMS: dict[str, str] = {
    "EstatisticasTransacoesPix": "Database",
    "TransacoesPixPorMunicipio": "DataBase",
}

Fetch = Callable[[str], object]


class CollectError(RuntimeError):
    """A response was missing, oversized, redirected, or malformed."""


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):  # type: ignore[no-untyped-def]
        return None  # a redirect could leave the allow-list; surface it as an HTTPError


def check_url(url: str) -> None:
    """Reject any URL outside the HTTPS allow-list or carrying userinfo."""
    parts = urlsplit(url)
    if parts.scheme != "https" or parts.hostname not in ALLOWED_HOSTS or parts.username:
        raise CollectError(f"refusing to fetch {url!r}: not https on an allowed host")


def _fetch_bytes(url: str, *, accept: str) -> bytes:
    check_url(url)
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": "applied-data-science-pix/1.0",
            "Accept": accept,
        },
    )
    opener = urllib.request.build_opener(_NoRedirect)
    last_error: Exception | None = None
    for attempt in range(MAX_RETRIES + 1):
        try:
            with opener.open(request, timeout=TIMEOUT_SECONDS) as response:
                body = response.read(MAX_RESPONSE_BYTES + 1)
            break
        except urllib.error.HTTPError as error:
            last_error = error
            if error.code in RETRYABLE_STATUS_CODES and attempt < MAX_RETRIES:
                time.sleep(2**attempt)
                continue
            raise CollectError(f"request failed for {url}: {error}") from error
        except (urllib.error.URLError, TimeoutError) as error:
            last_error = error
            if attempt < MAX_RETRIES:
                time.sleep(2**attempt)
                continue
            raise CollectError(f"request failed for {url}: {error}") from error
    else:  # pragma: no cover - loop always breaks or raises
        raise CollectError(f"request failed for {url}: {last_error}") from last_error
    if len(body) > MAX_RESPONSE_BYTES:
        raise CollectError(f"response from {url} exceeds {MAX_RESPONSE_BYTES} bytes")
    return body


def fetch_json(url: str) -> object:
    """Fetch and decode a JSON response from an allowed host."""
    body = _fetch_bytes(url, accept="application/json")
    try:
        return json.loads(body)
    except ValueError as error:
        raise CollectError(f"response from {url} is not JSON") from error


def fetch_text(url: str) -> str:
    """Fetch a UTF-8 text response (e.g., OData `$metadata`) from an allowed host."""
    body = _fetch_bytes(url, accept="application/xml, text/xml, text/plain")
    try:
        return body.decode("utf-8")
    except UnicodeDecodeError as error:
        raise CollectError(f"response from {url} is not valid UTF-8") from error


def _validate_ym(ym: int) -> tuple[int, int]:
    year, month = divmod(int(ym), 100)
    if year < 1900 or year > 9999 or not (1 <= month <= 12):
        raise ValueError(f"invalid YYYYMM value: {ym!r}")
    return year, month


def month_range(start_ym: int, end_ym: int) -> list[int]:
    """Generate inclusive calendar months as `YYYYMM` integers."""
    start_year, start_month = _validate_ym(start_ym)
    end_year, end_month = _validate_ym(end_ym)
    if (start_year, start_month) > (end_year, end_month):
        raise ValueError(f"start_ym ({start_ym}) must not exceed end_ym ({end_ym})")

    months: list[int] = []
    year, month = start_year, start_month
    while (year, month) <= (end_year, end_month):
        months.append(year * 100 + month)
        if month == 12:
            year += 1
            month = 1
        else:
            month += 1
    return months


def olinda_url(
    resource: str,
    *,
    anomes: int,
    top: int = PAGE_SIZE,
    skip: int = 0,
) -> str:
    """Build an Olinda OData URL with `%20` encoding and unquoted integer `AnoMes`."""
    _validate_ym(anomes)
    if top <= 0:
        raise ValueError(f"top must be positive, got {top!r}")
    if skip < 0:
        raise ValueError(f"skip must be non-negative, got {skip!r}")

    # Olinda OData V4 FunctionImports require `(Database=@Database)?@Database='YYYYMM'`
    # (or `DataBase` for municipal) to avoid HTTP 400, while `$filter=AnoMes eq YYYYMM`
    # enforces month subsetting because the BCB function parameter alone returns all months.
    # Olinda decodes %20 but rejects '+' and rejects quoted AnoMes strings in $filter.
    param = OLINDA_FUNCTION_PARAMS.get(resource)
    query: dict[str, str] = {}
    if param is not None:
        resource_path = f"{quote(resource, safe='')}({param}=@{param})"
        query[f"@{param}"] = f"'{int(anomes)}'"
    else:
        resource_path = quote(resource, safe="")
    query["$filter"] = f"AnoMes eq {int(anomes)}"
    query["$top"] = str(int(top))
    query["$skip"] = str(int(skip))
    query["$format"] = "json"
    safe_value = ",'"
    encoded = "&".join(
        f"{quote(k, safe='$@')}={quote(v, safe=safe_value)}" for k, v in query.items()
    )
    return f"{BASE_URL}/{resource_path}?{encoded}"


def olinda_rows(
    resource: str,
    *,
    anomes: int,
    fetch: Fetch = fetch_json,
    page_size: int = PAGE_SIZE,
    max_pages: int = MAX_PAGES,
) -> list[dict]:
    """Deterministically page through an Olinda entity set for one `AnoMes`."""
    rows: list[dict] = []
    for page in range(max_pages):
        url = olinda_url(resource, anomes=anomes, top=page_size, skip=page * page_size)
        payload = fetch(url)
        batch = payload.get("value") if isinstance(payload, dict) else None
        if not isinstance(batch, list):
            raise CollectError(f"{resource} ({anomes}): response has no 'value' list")
        rows.extend(batch)
        if len(batch) < page_size:
            return rows
    raise CollectError(f"{resource} ({anomes}): more than {max_pages} pages, refusing to continue")


def collect_all(
    out_dir: Path,
    *,
    months: list[int],
    fetch: Fetch = fetch_json,
) -> dict[str, Path]:
    """Collect national and municipality Pix datasets across `months` into `out_dir`."""
    if not months:
        raise ValueError("months must not be empty")
    for ym in months:
        _validate_ym(ym)

    out_dir.mkdir(parents=True, exist_ok=True)
    written: dict[str, Path] = {}
    for name, resource in OLINDA_RESOURCES.items():
        all_rows: list[dict] = []
        for ym in months:
            all_rows.extend(olinda_rows(resource, anomes=ym, fetch=fetch))
        if not all_rows:
            raise CollectError(f"{name}: no rows returned for months {months}")
        path = out_dir / f"{name}.json"
        path.write_text(json.dumps(all_rows), encoding="utf-8")
        written[name] = path
    return written
