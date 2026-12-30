#!/usr/bin/env python3
"""Load the synthetic Focus/SGS/IBGE, CVM and Pix fixtures into `raw` (CI only).

    uv run python tasks.py dbt-ci

Each project's own loader does the loading, so CI tests that code too. The only
thing built here is what git should not hold: the CVM loader reads ISO-8859-1
CSVs inside one zip per year, so the reviewable UTF-8 fixtures are packed into
that layout in a temporary directory. See docs/ci-fixture.md.

DESTRUCTIVE: the loaders replace their `raw` tables, so this refuses to run
unless POSTGRES_DB ends in `_ci`.
"""

from __future__ import annotations

import csv
import io
import sys
import tempfile
import zipfile
from collections import defaultdict
from pathlib import Path

PROJECTS = Path(__file__).resolve().parents[2]
for project in (
    "01-retail-analytics",
    "05-focus-vs-naive",
    "06-cvm-leverage",
    "08-pix-descriptive",
):
    sys.path.insert(0, str(PROJECTS / project / "src"))

from cvm.collect import YEARS  # noqa: E402
from cvm.load import ENCODING, SCOPES, STATEMENTS, member_name  # noqa: E402
from cvm.load import load_raw as load_cvm  # noqa: E402
from focus.load import load_raw as load_focus  # noqa: E402
from pix.load import load_raw as load_pix  # noqa: E402
from pix.load import read_frames as read_pix  # noqa: E402
from retail.config import get_settings  # noqa: E402
from retail.io import build_engine  # noqa: E402

FOCUS_FIXTURE = PROJECTS / "05-focus-vs-naive" / "tests" / "fixtures" / "ci"
CVM_FIXTURE = PROJECTS / "06-cvm-leverage" / "tests" / "fixtures" / "ci"
PIX_FIXTURE = PROJECTS / "08-pix-descriptive" / "tests" / "fixtures" / "ci"


def pack_cvm(source: Path, out_dir: Path) -> None:
    """Write the zips and registry the CVM loader expects, one zip per year in `YEARS`.

    A row goes to the member its own columns name: the DT_REFER year and the scope in
    GRUPO_DFP. A row no member claims is an error, not a silently smaller fixture.
    """
    members: dict[tuple[str, str, int], list[list[str]]] = defaultdict(list)
    headers: dict[str, list[str]] = {}
    for statement in STATEMENTS.values():
        with (source / f"{statement}.csv").open(encoding="utf-8", newline="") as handle:
            header, *rows = csv.reader(handle, delimiter=";")
        headers[statement] = header
        for row in rows:
            scope = {"DF Con": "con", "DF Ind": "ind"}[row[header.index("GRUPO_DFP")][:6]]
            year = int(row[header.index("DT_REFER")][:4])
            if year not in YEARS:
                raise ValueError(f"{statement}.csv: {year} is outside the study years")
            members[statement, scope, year].append(row)

    for year in YEARS:
        with zipfile.ZipFile(out_dir / f"dfp_cia_aberta_{year}.zip", "w") as archive:
            for statement, header in headers.items():
                for scope in SCOPES:
                    buffer = io.StringIO()
                    writer = csv.writer(buffer, delimiter=";", lineterminator="\r\n")
                    writer.writerows([header, *members[statement, scope, year]])
                    archive.writestr(
                        member_name(statement, scope, year), buffer.getvalue().encode(ENCODING)
                    )
    registry = (source / "cad.csv").read_text(encoding="utf-8")
    (out_dir / "cad_cia_aberta.csv").write_bytes(registry.encode(ENCODING))


def main() -> int:
    settings = get_settings()
    if not settings.postgres_db.endswith("_ci"):
        print(f"[REFUSED] {settings.postgres_db!r} does not end in '_ci'", file=sys.stderr)
        return 1

    loaded = load_focus(FOCUS_FIXTURE)
    with tempfile.TemporaryDirectory() as tmp:
        pack_cvm(CVM_FIXTURE, Path(tmp))
        loaded |= load_cvm(Path(tmp))
    loaded |= load_pix(build_engine(settings), read_pix(PIX_FIXTURE))
    for table, count in loaded.items():
        print(f"  load  raw.{table:<22}{count:>6,} rows")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
