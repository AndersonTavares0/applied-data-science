#!/usr/bin/env python3
"""Summarize exported Pix dbt marts into the canonical `pix_summary.json` artifact.

uv run python projects/08-pix-descriptive/scripts/analyze.py --input data/pix/mart_export.json
uv run python projects/08-pix-descriptive/scripts/analyze.py --input IN.json --out OUT.json
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(HERE / "src"))

from pix_analyze.summarize import summarize_pix  # noqa: E402

DEFAULT_OUT = HERE / "reports" / "pix_summary.json"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, required=True, help="Exported mart JSON path")
    parser.add_argument(
        "--out",
        type=Path,
        default=DEFAULT_OUT,
        help=f"Output summary JSON path (default: {DEFAULT_OUT})",
    )
    args = parser.parse_args(argv)

    payload = json.loads(args.input.read_text(encoding="utf-8"))
    summary = summarize_pix(payload)

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(summary, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"wrote {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
