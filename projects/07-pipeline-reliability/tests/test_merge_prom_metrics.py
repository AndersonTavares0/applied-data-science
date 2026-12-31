"""Tests for merging Prometheus textfile outputs into one valid metrics file."""

from __future__ import annotations

import importlib.util
from pathlib import Path
from types import ModuleType

import pytest

SCRIPTS = Path(__file__).resolve().parents[1] / "scripts"


def _load_module() -> ModuleType:
    spec = importlib.util.spec_from_file_location(
        "p07_merge_prom_metrics", SCRIPTS / "merge_prom_metrics.py"
    )
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_merge_groups_samples_and_writes_each_family_metadata_once() -> None:
    module = _load_module()
    first = (
        "# HELP z_metric Z metric.\n"
        "# TYPE z_metric gauge\n"
        'z_metric{label="one"} 1\n'
        "# HELP a_metric A metric.\n"
        "# TYPE a_metric gauge\n"
        'a_metric{label="one"} 10\n'
    )
    second = (
        "# HELP z_metric Z metric.\n"
        "# TYPE z_metric gauge\n"
        'z_metric{label="two"} 2\n'
        "# HELP a_metric A metric.\n"
        "# TYPE a_metric gauge\n"
        'a_metric{label="two"} 20\n'
    )

    merged = module.merge_prom_texts([first, second])

    assert merged == (
        "# HELP z_metric Z metric.\n"
        "# TYPE z_metric gauge\n"
        'z_metric{label="one"} 1\n'
        'z_metric{label="two"} 2\n'
        "# HELP a_metric A metric.\n"
        "# TYPE a_metric gauge\n"
        'a_metric{label="one"} 10\n'
        'a_metric{label="two"} 20\n'
    )
    assert merged.count("# HELP z_metric") == 1
    assert merged.count("# TYPE z_metric") == 1
    assert merged.count("# HELP a_metric") == 1
    assert merged.count("# TYPE a_metric") == 1


def test_merge_rejects_duplicate_samples_even_with_reordered_labels() -> None:
    module = _load_module()
    first = 'metric{alpha="1",beta="2"} 1\n'
    second = '# comment line is ignored\nmetric{beta="2",alpha="1"} 2\n'
    with pytest.raises(module.PromMetricsError, match="duplicate sample"):
        module.merge_prom_texts([first, second])

    with pytest.raises(module.PromMetricsError, match="duplicate sample"):
        module.merge_prom_texts([first, first])


def test_merge_cli_writes_output_and_refuses_duplicate(
    tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    module = _load_module()
    first = tmp_path / "one.prom"
    second = tmp_path / "two.prom"
    first.write_text(
        'metric{label="same"} 1\n# ignored comment line\n',
        encoding="utf-8",
    )
    second.write_text('metric{label="same"} 2\n', encoding="utf-8")

    out_duplicate = tmp_path / "duplicate.prom"
    assert module.main([str(first), str(second), "--out", str(out_duplicate)]) == 1
    assert "duplicate sample" in capsys.readouterr().err
    assert not out_duplicate.exists()

    second.write_text('metric{label="different"} 2\n', encoding="utf-8")
    out_valid = tmp_path / "nested" / "metrics.prom"
    assert module.main([str(first), str(second), "--out", str(out_valid)]) == 0
    assert out_valid.read_text(encoding="utf-8") == (
        'metric{label="same"} 1\nmetric{label="different"} 2\n'
    )
