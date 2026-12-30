#!/usr/bin/env python3
"""Prove the database-backed exports run and keep their published structure (CI only).

    uv run python tasks.py ci-exports      # after `dbt-ci`, on the same *_ci database

Runs the real exporters against the synthetic fixture, into a temporary directory,
and compares the result with the committed files on keys and types. Values are not
compared: the fixture is invented, so its numbers mean nothing.
"""

from __future__ import annotations

import importlib.util
import json
import subprocess
import sys
import tempfile
from pathlib import Path
from types import ModuleType

ROOT = Path(__file__).resolve().parents[3]
PROJECTS = ROOT / "projects"
sys.path.insert(0, str(PROJECTS / "01-retail-analytics" / "src"))
sys.path.insert(0, str(PROJECTS / "06-cvm-leverage" / "src"))

from cvm_leverage.estimate import build_panel  # noqa: E402
from retail.config import get_settings  # noqa: E402
from retail.io import build_engine  # noqa: E402
from sqlalchemy import text  # noqa: E402

WEB_DATA = ROOT / "web" / "src" / "data"


def shape(value: object, path: str = "$", out: dict[str, set[str]] | None = None) -> dict:
    """Every path in a JSON document with the types seen there; array items share one path."""
    out = {} if out is None else out
    kinds = {dict: "object", list: "array", str: "string", bool: "boolean", type(None): "null"}
    out.setdefault(path, set()).add(kinds.get(type(value), "number"))
    if isinstance(value, dict):
        for key, item in value.items():
            shape(item, f"{path}.{key}", out)
    elif isinstance(value, list):
        for item in value:
            shape(item, f"{path}[]", out)
    return out


def shape_errors(fresh: object, committed: object) -> list[str]:
    """Structural differences that would break a reader of the committed file.

    A null in some rows is fine (small groups have undefined rates); a field that is
    null everywhere, or an array with no rows at all, proves nothing and is an error.
    """
    new, old = shape(fresh), shape(committed)
    errors = [f"missing {path}" for path in sorted(old.keys() - new.keys())]
    errors += [f"unexpected {path}" for path in sorted(new.keys() - old.keys())]
    for path in sorted(new.keys() & old.keys()):
        got, want = new[path] - {"null"}, old[path] - {"null"}
        if not got <= want or (want and not got):
            errors.append(f"{path}: got {sorted(new[path])}, committed has {sorted(old[path])}")
    return errors


def read_json(path: Path) -> object:
    return json.loads(path.read_text(encoding="utf-8"))


def load_module(path: Path) -> ModuleType:
    spec = importlib.util.spec_from_file_location(path.stem, path)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def script(project: str, name: str, *args: object) -> None:
    path = PROJECTS / project / "scripts" / name
    subprocess.run([sys.executable, str(path), *map(str, args)], check=True)


def empty_marts() -> list[str]:
    """Marts with no rows: every dbt test on them passed without testing anything."""
    with build_engine(get_settings()).connect() as conn:
        names = conn.execute(
            text("select tablename from pg_tables where schemaname = 'analytics_marts' order by 1")
        ).scalars()
        return [
            f"analytics_marts.{name} is empty"
            for name in names.all()
            if not conn.execute(text(f'select exists (select 1 from analytics_marts."{name}")'))
            .scalars()
            .one()
        ]


def web_exports(tmp: Path) -> list[str]:
    export = load_module(ROOT / "web" / "scripts" / "export_data.py")
    # The published tables hide low-volume states and lanes; the fixture has 8 orders.
    export.MIN_STATE_ORDERS = export.MIN_LANE_ORDERS = 1
    if export.main(["--project", "p01", "--project", "p05", "--out-dir", str(tmp)]) != 0:
        return ["export_data.py failed"]
    return [
        f"{name}: {error}"
        for name in ("p01.json", "p05.json")
        for error in shape_errors(read_json(tmp / name), read_json(WEB_DATA / name))
    ]


def focus_input(tmp: Path) -> list[str]:
    script("05-focus-vs-naive", "export_input.py", tmp / "focus.json")
    script("05-focus-vs-naive", "score.py", tmp / "focus.json", tmp / "scorecard.json")
    committed = PROJECTS / "05-focus-vs-naive" / "reports" / "focus_scorecard.json"
    errors = shape_errors(read_json(tmp / "scorecard.json"), read_json(committed))
    return [f"focus_scorecard.json: {error}" for error in errors]


def cvm_input(tmp: Path) -> list[str]:
    script("06-cvm-leverage", "export_input.py", tmp / "cvm.json")
    # The full `analyse` needs enough companies per tercile and stratum to resample, so
    # only its column contract and panel construction run here.
    analyse = load_module(PROJECTS / "06-cvm-leverage" / "scripts" / "analyse.py")
    panel, _ = build_panel(analyse.load(tmp / "cvm.json"))
    return [] if len(panel) else ["cvm export_input: no company reaches the analysed panel"]


def pix_input(tmp: Path) -> list[str]:
    script("08-pix-descriptive", "export_input.py", "--out", tmp / "pix.json")
    script("08-pix-descriptive", "analyze.py", "--input", tmp / "pix.json", "--out", tmp / "p.json")
    summary = read_json(tmp / "p.json")
    # No committed artifact to compare with (publication is paused), so require numbers.
    return [
        f"pix_summary.json: {section}.{key} is null"
        for section in ("latest_month_concentration", "reconciliation_summary")
        for key, value in summary[section].items()
        if value is None
    ]


def main() -> int:
    settings = get_settings()
    if not settings.postgres_db.endswith("_ci"):
        print(f"[REFUSED] {settings.postgres_db!r} does not end in '_ci'", file=sys.stderr)
        return 1
    with tempfile.TemporaryDirectory() as name:
        tmp = Path(name)
        errors = empty_marts()
        for check in (web_exports, focus_input, cvm_input, pix_input):
            errors += check(tmp)
    for error in errors:
        print(f"[FAILED] {error}", file=sys.stderr)
    if not errors:
        print("exports ok: p01, p05, and the Project 05, 06 and 08 analysis inputs")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
