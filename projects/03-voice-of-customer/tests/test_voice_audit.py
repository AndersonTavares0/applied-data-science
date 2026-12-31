"""Use synthetic comments only. The audit requires neither a network nor a database here."""

from pathlib import Path

import pandas as pd
import pytest
from voice.audit import PER_CELL, prepare_audit, score_audit


def _inputs() -> tuple[pd.DataFrame, pd.DataFrame]:
    corpus = pd.DataFrame(
        [
            {
                "order_id": f"private-id-{topic}-{late}-{row}",
                "topic": topic,
                "is_late": late,
                "review_score": 1,
                "comment_message": f"  =fórmula\nindesejada {row}",
            }
            for topic in range(6)
            for late in (False, True)
            for row in range(PER_CELL + 2)
        ]
    )
    counts = pd.DataFrame({"topic": range(6), "late_n": PER_CELL + 2, "on_time_n": PER_CELL + 2})
    return corpus, counts


def test_draw_is_blind_balanced_reproducible_and_never_overwritten(tmp_path: Path) -> None:
    corpus, counts = _inputs()
    first, second = tmp_path / "first", tmp_path / "second"
    assert prepare_audit(corpus, counts, first) == 12 * PER_CELL
    prepare_audit(corpus.iloc[::-1], counts.iloc[::-1], second)

    for name in ("key.csv", "coder_a.csv", "coder_b.csv"):
        assert (first / name).read_bytes() == (second / name).read_bytes()
        assert "private-id" not in (first / name).read_text(encoding="utf-8")
    key = pd.read_csv(first / "key.csv")
    assert key.columns.tolist() == ["case_id", "topic", "is_late", "comment_sha256"]
    assert key.groupby(["topic", "is_late"]).size().tolist() == [PER_CELL] * 12
    a = pd.read_csv(first / "coder_a.csv")
    b = pd.read_csv(first / "coder_b.csv")
    assert a.columns.tolist() == ["case_id", "comment", "label"]
    assert a["label"].isna().all() and b["label"].isna().all()
    assert a["comment"].str.startswith("'=fórmula indesejada").all()
    assert not a.equals(b)
    assert a.set_index("case_id").sort_index().equals(b.set_index("case_id").sort_index())

    (first / "coder_a.csv").write_text("saved progress", encoding="utf-8")
    with pytest.raises(FileExistsError):
        prepare_audit(corpus, counts, first)
    assert (first / "coder_a.csv").read_text(encoding="utf-8") == "saved progress"


def test_rejects_drift_before_writing(tmp_path: Path) -> None:
    corpus, counts = _inputs()
    with pytest.raises(ValueError, match="published fit"):
        prepare_audit(corpus.iloc[1:], counts, tmp_path / "drift")
    with pytest.raises(ValueError, match="one complaint"):
        prepare_audit(pd.concat([corpus, corpus]), counts, tmp_path / "duplicate")
    assert not list(tmp_path.iterdir())


def test_scoring_aligns_by_id_and_counts_disagreements(tmp_path: Path) -> None:
    folder = tmp_path / "audit"
    prepare_audit(*_inputs(), folder)
    for coder in ("a", "b"):
        path = folder / f"coder_{coder}.csv"
        frame = pd.read_csv(path).sort_values("case_id")
        labels = ["atraso", "faltante", "atraso", "faltante"]
        if coder == "b":
            labels[0] = "faltante"
        frame["label"] = labels * (len(frame) // 4)
        frame.iloc[:: 1 if coder == "a" else -1].to_csv(path, index=False)

    agreement, kappa, pairs, strata = score_audit(folder)
    assert agreement == 0.75
    assert kappa == pytest.approx(0.5)
    assert pairs.loc["atraso", "faltante"] == 3 * PER_CELL
    assert strata["disagree"].sum() == 3 * PER_CELL
    assert strata.sum(axis=1).tolist() == [PER_CELL] * 12


def test_undefined_agreement_and_invalid_forms(tmp_path: Path) -> None:
    folder = tmp_path / "audit"
    prepare_audit(*_inputs(), folder)
    with pytest.raises(ValueError, match="missing or invalid"):
        score_audit(folder)
    for coder in ("a", "b"):
        path = folder / f"coder_{coder}.csv"
        pd.read_csv(path).assign(label="incerto").to_csv(path, index=False)
    agreement, kappa, *_ = score_audit(folder)
    assert agreement == 1 and kappa is None
    path = folder / "coder_b.csv"
    sheet = pd.read_csv(path)
    for invalid in (
        sheet.iloc[1:],
        pd.concat([sheet, sheet.iloc[:1]]),
        sheet.assign(comment="changed"),
        sheet.assign(label="unknown"),
    ):
        invalid.to_csv(path, index=False)
        with pytest.raises(ValueError, match="coder_b"):
            score_audit(folder)
