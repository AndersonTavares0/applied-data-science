"""Download CVM open data: the annual DFP zips and the company registry.

Stdlib only. Every request goes through `download`, the one place the trust boundary
lives: https only, a single allow-listed host, no redirects, a timeout and a size cap.
URLs are built from constants plus an integer year, never from free-form input. Files
land in a git-ignored directory and are written atomically.
"""

from __future__ import annotations

import urllib.error
import urllib.request
import zipfile
from collections.abc import Callable
from pathlib import Path
from urllib.parse import urlsplit

ALLOWED_HOSTS = frozenset({"dados.cvm.gov.br"})
TIMEOUT_SECONDS = 120
MAX_ZIP_BYTES = 64 * 1024 * 1024  # the largest year is ~13 MB
MAX_CAD_BYTES = 16 * 1024 * 1024  # the registry is ~1.5 MB
CHUNK = 1024 * 1024

YEARS = tuple(range(2020, 2026))  # fixed by decision 0011: fiscal 2020 to 2025
DFP_URL = "https://dados.cvm.gov.br/dados/CIA_ABERTA/DOC/DFP/DADOS/dfp_cia_aberta_{year}.zip"
CAD_URL = "https://dados.cvm.gov.br/dados/CIA_ABERTA/CAD/DADOS/cad_cia_aberta.csv"

Download = Callable[[str, Path, int], None]


class CollectError(RuntimeError):
    """A response was missing, oversized, redirected or not what we expected."""


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):  # type: ignore[no-untyped-def]
        return None  # a redirect could leave the allow-list; surface it as an HTTPError


def check_url(url: str) -> None:
    parts = urlsplit(url)
    if parts.scheme != "https" or parts.hostname not in ALLOWED_HOSTS or parts.username:
        raise CollectError(f"refusing to fetch {url!r}: not https on an allowed host")


def download(url: str, dest: Path, max_bytes: int) -> None:
    """Stream `url` to `dest` through a temp file; never leaves a partial `dest`."""
    check_url(url)
    request = urllib.request.Request(url, headers={"User-Agent": "applied-data-science-cvm/1.0"})
    opener = urllib.request.build_opener(_NoRedirect)
    part = dest.with_name(dest.name + ".part")
    size = 0
    try:
        with opener.open(request, timeout=TIMEOUT_SECONDS) as response, part.open("wb") as out:
            while chunk := response.read(CHUNK):
                size += len(chunk)
                if size > max_bytes:
                    raise CollectError(f"response from {url} exceeds {max_bytes} bytes")
                out.write(chunk)
        part.replace(dest)
    except (urllib.error.URLError, TimeoutError) as error:
        raise CollectError(f"request failed for {url}: {error}") from error
    finally:
        part.unlink(missing_ok=True)


def safe_member_names(archive: zipfile.ZipFile) -> list[str]:
    """Entry names, refusing any that could escape a directory (zip slip).

    The loader reads members in memory by exact name and never extracts, but a
    hostile name is still a reason to distrust the whole archive.
    """
    names = archive.namelist()
    for name in names:
        parts = name.replace("\\", "/").split("/")
        if name.startswith(("/", "\\")) or ".." in parts or (parts[0].endswith(":")):
            raise CollectError(f"unsafe entry name in zip: {name!r}")
    return names


def collect_all(
    out_dir: Path, fetch: Download = download, years: tuple[int, ...] = YEARS
) -> dict[str, int]:
    """Fetch every source into `out_dir`. Returns the size in bytes of each file."""
    out_dir.mkdir(parents=True, exist_ok=True)
    sizes = {}
    for year in years:
        dest = out_dir / f"dfp_cia_aberta_{int(year)}.zip"
        fetch(DFP_URL.format(year=int(year)), dest, MAX_ZIP_BYTES)
        if not zipfile.is_zipfile(dest):
            dest.unlink(missing_ok=True)
            raise CollectError(f"{dest.name}: not a zip file")
        with zipfile.ZipFile(dest) as archive:
            safe_member_names(archive)
        sizes[dest.name] = dest.stat().st_size
    cad = out_dir / "cad_cia_aberta.csv"
    fetch(CAD_URL, cad, MAX_CAD_BYTES)
    sizes[cad.name] = cad.stat().st_size
    return sizes
