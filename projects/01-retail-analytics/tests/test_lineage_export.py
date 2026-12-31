"""Offline tests for the committed dbt lineage export.

No network or database is used: the script parses the SQL models directly.
"""

from __future__ import annotations

import importlib.util
import json
from pathlib import Path
from types import ModuleType

REPO = Path(__file__).resolve().parents[3]
EXPORT_SCRIPT = REPO / "web" / "scripts" / "export_lineage.py"
LINEAGE_JSON = REPO / "web" / "src" / "data" / "lineage.json"
MODELS_DIR = REPO / "projects" / "01-retail-analytics" / "dbt_project" / "models"


def _load_export_module() -> ModuleType:
    spec = importlib.util.spec_from_file_location("export_lineage", EXPORT_SCRIPT)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _fake_models(tmp_path: Path) -> Path:
    models = tmp_path / "models"
    (models / "staging").mkdir(parents=True)
    (models / "marts").mkdir(parents=True)
    (models / "staging" / "stg_demo.sql").write_text(
        """
-- {{ ref('ghost_line') }}
-- {{ source('raw_src', 'ghost_table') }}
{#
{{ ref('ghost_block') }}
{{ source('raw_src', 'ghost_block_table') }}
#}
select * from {{ source('src', 'demo') }}  -- {{ ref('ghost_inline') }}
""",
        encoding="utf-8",
    )
    (models / "marts" / "dim_demo.sql").write_text(
        "select * from {{ ref('stg_demo') }}\n",
        encoding="utf-8",
    )
    return models


def test_lineage_has_42_models_with_expected_layers() -> None:
    module = _load_export_module()
    payload = module.build_lineage(MODELS_DIR)
    model_nodes = [node for node in payload["nodes"] if node["layer"] != "raw"]

    assert len(model_nodes) == 42
    expected_ids = {path.stem for path in MODELS_DIR.rglob("*.sql")}
    assert {node["id"] for node in model_nodes} == expected_ids
    for node in model_nodes:
        assert node["layer"] == module.model_layer(node["id"])


def test_committed_lineage_matches_models() -> None:
    module = _load_export_module()
    committed = json.loads(LINEAGE_JSON.read_text(encoding="utf-8"))
    assert committed == module.build_lineage(MODELS_DIR)


def test_every_edge_endpoint_is_a_node() -> None:
    module = _load_export_module()
    payload = module.build_lineage(MODELS_DIR)
    node_ids = {node["id"] for node in payload["nodes"]}
    for edge in payload["edges"]:
        assert edge["from"] in node_ids, f"unknown edge source: {edge['from']}"
        assert edge["to"] in node_ids, f"unknown edge target: {edge['to']}"


def test_lineage_is_acyclic() -> None:
    module = _load_export_module()
    payload = module.build_lineage(MODELS_DIR)
    adjacency: dict[str, list[str]] = {node["id"]: [] for node in payload["nodes"]}
    indegree = {node["id"]: 0 for node in payload["nodes"]}
    for edge in payload["edges"]:
        adjacency[edge["from"]].append(edge["to"])
        indegree[edge["to"]] += 1

    queue = [node_id for node_id, degree in indegree.items() if degree == 0]
    visited = 0
    while queue:
        current = queue.pop()
        visited += 1
        for child in adjacency[current]:
            indegree[child] -= 1
            if indegree[child] == 0:
                queue.append(child)

    assert visited == len(payload["nodes"]), "lineage graph contains a cycle"


def test_comments_and_jinja_blocks_are_ignored(tmp_path: Path) -> None:
    module = _load_export_module()
    payload = module.build_lineage(_fake_models(tmp_path))

    assert payload == {
        "nodes": [
            {"id": "dim_demo", "layer": "core"},
            {"id": "raw.demo", "layer": "raw"},
            {"id": "stg_demo", "layer": "staging"},
        ],
        "edges": [
            {"from": "raw.demo", "to": "stg_demo"},
            {"from": "stg_demo", "to": "dim_demo"},
        ],
    }


def test_check_detects_drift_without_writing(tmp_path: Path) -> None:
    module = _load_export_module()
    models = _fake_models(tmp_path)
    out = tmp_path / "lineage.json"
    args = ["--models-dir", str(models), "--out", str(out)]

    assert module.main(args) == 0
    assert out.read_text(encoding="utf-8").endswith("\n")
    assert module.main([*args, "--check"]) == 0

    drifted = out.read_text(encoding="utf-8").replace("dim_demo", "stale_dim")
    out.write_text(drifted, encoding="utf-8")
    stale = out.read_text(encoding="utf-8")
    before = out.stat().st_mtime_ns
    assert module.main([*args, "--check"]) == 1
    assert out.read_text(encoding="utf-8") == stale
    assert out.stat().st_mtime_ns == before
