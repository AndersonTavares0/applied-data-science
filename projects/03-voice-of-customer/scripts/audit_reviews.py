#!/usr/bin/env python3
"""Generate local blind coding sheets or score the completed pair offline."""

from __future__ import annotations

import argparse
from pathlib import Path

import pandas as pd
from voice.audit import prepare_audit, score_audit

DESTINATION = Path(__file__).resolve().parents[3] / "data" / "p03-audit"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--score", action="store_true", help="Compare two completed coding sheets")
    args = parser.parse_args()
    if args.score:
        agreement, kappa, pairs, by_stratum = score_audit(DESTINATION)
        print(f"Blind coders, balanced sample only (n={pairs.to_numpy().sum()})")
        print(f"Observed agreement: {agreement:.1%}")
        print("Cohen's kappa:", "undefined" if kappa is None else f"{kappa:.3f}")
        print(pairs.to_string())
        print(by_stratum.to_string())
        return

    if DESTINATION.exists():
        raise SystemExit("data/p03-audit already exists. Keep the sheets and key together.")
    from analyze_reviews import REPORT_DIR, fit_primary, load_orders

    corpus, *_ = fit_primary(load_orders())
    prevalence = pd.read_csv(REPORT_DIR / "topic_prevalence.csv")
    n = prepare_audit(corpus, prevalence, DESTINATION)
    print(f"Prepared two blank sheets of {n} cases in data/p03-audit/. Keep key.csv private.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError) as exc:
        raise SystemExit(str(exc)) from None
