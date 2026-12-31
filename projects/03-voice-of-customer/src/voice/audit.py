"""Prepare a balanced blind review and compare two independent human codings."""

from __future__ import annotations

import hashlib
from pathlib import Path

import pandas as pd
from sklearn.metrics import cohen_kappa_score

PER_CELL = 16
SEED = 20261230
LABELS = {
    "atraso",
    "nao_recebido",
    "faltante",
    "espera",
    "qualidade",
    "troca",
    "geral",
    "incerto",
}
FORM = ["case_id", "comment", "label"]
KEY = ["case_id", "topic", "is_late", "comment_sha256"]


def _digest(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def _display_text(text: str) -> str:
    """Keep the Portuguese wording on one line and neutralise spreadsheet formulas."""
    text = " ".join(text.split())
    return "'" + text if text.startswith(("=", "+", "-", "@")) else text


def prepare_audit(corpus: pd.DataFrame, prevalence: pd.DataFrame, destination: Path) -> int:
    """Check the published strata before drawing from the freshly fitted corpus."""
    if corpus["order_id"].isna().any() or not corpus["order_id"].is_unique:
        raise ValueError("expected one complaint per order")
    expected = prevalence.set_index("topic")[["on_time_n", "late_n"]].sort_index()
    counts = pd.crosstab(corpus["topic"], corpus["is_late"])
    counts = counts.rename(columns={False: "on_time_n", True: "late_n"})
    if (
        expected.index.tolist() != list(range(6))
        or not counts.equals(expected)
        or counts.to_numpy().sum() != len(corpus)
    ):
        raise ValueError("topic/outcome counts differ from the published fit")
    if counts.min().min() < PER_CELL:
        raise ValueError("too few complaints to fill every stratum")

    # Fixed input order prevents changes in SQL scan order from changing the sample.
    sample = (
        corpus.sort_values("order_id")
        .groupby(["topic", "is_late"])
        .sample(n=PER_CELL, random_state=SEED)
        .copy()
    )
    sample["case_id"] = sample["order_id"].map(lambda oid: "P" + _digest(str(oid))[:16])
    sample["comment"] = sample["comment_message"].map(_display_text)
    sample["comment_sha256"] = sample["comment"].map(_digest)
    sample["label"] = ""
    if not sample["case_id"].is_unique:
        raise ValueError("duplicate case ID")

    # Never truncate an existing coder's work, even on a concurrent second run.
    destination.mkdir(mode=0o700, parents=True, exist_ok=False)
    for i, coder in enumerate(("a", "b"), start=1):
        sheet = sample[FORM].sample(frac=1, random_state=SEED + i)
        sheet.to_csv(destination / f"coder_{coder}.csv", index=False, mode="x")
    sample[KEY].to_csv(destination / "key.csv", index=False, mode="x")
    return len(sample)


def _read_sheet(path: Path, columns: list[str]) -> pd.DataFrame:
    frame = pd.read_csv(path, dtype=str, keep_default_na=False)
    if (
        list(frame.columns) != columns
        or not frame["case_id"].is_unique
        or not frame["case_id"].str.fullmatch(r"P[0-9a-f]{16}").all()
    ):
        raise ValueError(f"{path.name}: invalid columns or case IDs")
    return frame.set_index("case_id").sort_index()


def score_audit(directory: Path) -> tuple[float, float | None, pd.DataFrame, pd.DataFrame]:
    """Report agreement on this balanced sample only. The model is not a human rater."""
    key = _read_sheet(directory / "key.csv", KEY)
    sizes = key.groupby(["topic", "is_late"]).size().to_dict()
    expected = {(str(i), late): PER_CELL for i in range(6) for late in ("False", "True")}
    if sizes != expected:
        raise ValueError("key.csv: incomplete or unexpected strata")

    labels = []
    for coder in ("a", "b"):
        path = directory / f"coder_{coder}.csv"
        sheet = _read_sheet(path, FORM)
        if not sheet["comment"].map(_digest).equals(key["comment_sha256"]):
            raise ValueError(f"{path.name}: missing, unexpected or edited cases")
        invalid = ~sheet["label"].isin(LABELS)
        if invalid.any():
            raise ValueError(f"{path.name}: {invalid.sum()} missing or invalid labels")
        labels.append(sheet["label"])

    a, b = labels
    same = a == b
    # With one common label the chance agreement is 1 and kappa is undefined.
    kappa = None if same.all() and a.nunique() == 1 else float(cohen_kappa_score(a, b))
    pairs = pd.crosstab(a.rename("coder_a"), b.rename("coder_b"))
    by_stratum = pd.crosstab([key["topic"], key["is_late"]], a.where(same, "disagree"))
    return float(same.mean()), kappa, pairs, by_stratum
