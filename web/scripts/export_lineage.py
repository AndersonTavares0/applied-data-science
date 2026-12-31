#!/usr/bin/env python
"""Export the dbt model lineage to the React site as committed JSON.

The website must build without PostgreSQL or a dbt invocation, so this script
parses the SQL model files directly (standard library only) and writes
`web/src/data/lineage.json`. The file is committed, and `--check` verifies that
it still matches the models without rewriting it.

    uv run python tasks.py web-lineage
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
MODELS_DIR = REPO / "projects" / "01-retail-analytics" / "dbt_project" / "models"
OUT = REPO / "web" / "src" / "data" / "lineage.json"

_BLOCK_COMMENT = re.compile(r"\{#.*?#\}", re.DOTALL)
_LINE_COMMENT = re.compile(r"--[^\n]*")
_REF = re.compile(r"\bref\(\s*['\"]([^'\"]+)['\"]\s*\)")
_SOURCE = re.compile(r"\bsource\(\s*['\"][^'\"]+['\"]\s*,\s*['\"]([^'\"]+)['\"]\s*\)")


def strip_comments(sql: str) -> str:
    """Remove Jinja `{# ... #}` blocks and SQL `--` line comments before parsing."""
    return _LINE_COMMENT.sub("", _BLOCK_COMMENT.sub("", sql))


def model_layer(model_id: str) -> str:
    """Map a dbt model name to its published lineage layer."""
    if model_id.startswith("stg_"):
        return "staging"
    if model_id.startswith(("fct_", "dim_")):
        return "core"
    if model_id.startswith("mart_"):
        return "mart"
    raise ValueError(f"model {model_id!r} does not match a known layer prefix")


def build_lineage(models_dir: Path | None = None) -> dict:
    """Return sorted nodes and upstream-to-downstream edges for every SQL model."""
    models_dir = models_dir or MODELS_DIR
    sql_files = sorted(models_dir.rglob("*.sql"))
    if not sql_files:
        raise FileNotFoundError(f"no dbt models found under {models_dir}")

    layers: dict[str, str] = {}
    edges: set[tuple[str, str]] = set()
    for path in sql_files:
        model_id = path.stem
        if model_id in layers:
            raise ValueError(f"duplicate model name {model_id!r}: {path}")
        layers[model_id] = model_layer(model_id)

        sql = strip_comments(path.read_text(encoding="utf-8"))
        for upstream in set(_REF.findall(sql)):
            edges.add((upstream, model_id))
        for table in set(_SOURCE.findall(sql)):
            source_id = f"raw.{table}"
            layers[source_id] = "raw"
            edges.add((source_id, model_id))

    return {
        "nodes": [{"id": node_id, "layer": layers[node_id]} for node_id in sorted(layers)],
        "edges": [{"from": source, "to": target} for source, target in sorted(edges)],
    }


def serialize(payload: dict) -> str:
    return json.dumps(payload, ensure_ascii=False, indent=1) + "\n"


def export_lineage(
    *,
    check: bool = False,
    models_dir: Path | None = None,
    out: Path | None = None,
) -> bool:
    """Write the lineage export, or compare it with the committed file under `--check`."""
    models_dir = models_dir or MODELS_DIR
    out = out or OUT
    serialized = serialize(build_lineage(models_dir))
    rel = out.relative_to(REPO) if out.is_relative_to(REPO) else out
    if check:
        if not out.exists():
            print(f"missing {rel}; run `python tasks.py web-lineage` to generate it")
            return False
        if out.read_text(encoding="utf-8") != serialized:
            print(f"drifted {rel}; run `python tasks.py web-lineage` to refresh it")
            return False
        print(f"ok {rel}")
        return True
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(serialized, encoding="utf-8")
    print(f"wrote {rel}")
    return True


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Export dbt model lineage for the React site.")
    parser.add_argument(
        "--check",
        action="store_true",
        help="Verify the committed lineage.json matches the models without writing.",
    )
    parser.add_argument(
        "--models-dir",
        type=Path,
        help="Read models from this directory instead of the dbt models tree.",
    )
    parser.add_argument(
        "--out",
        type=Path,
        help="Write to (or, with --check, compare against) this file instead of lineage.json.",
    )
    args = parser.parse_args(argv)
    return 0 if export_lineage(check=args.check, models_dir=args.models_dir, out=args.out) else 1


if __name__ == "__main__":
    raise SystemExit(main())
