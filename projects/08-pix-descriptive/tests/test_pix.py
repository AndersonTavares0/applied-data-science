"""Offline unit tests for `pix.collect` and `pix.load` (no network, no database)."""

from __future__ import annotations

import json
from pathlib import Path
from unittest.mock import MagicMock

import pandas as pd
import pytest
from pix import collect
from pix.load import TABLES, load_raw, read_frames, to_frame


@pytest.mark.parametrize(
    "url",
    [
        "http://olinda.bcb.gov.br/olinda/servico/Pix_DadosAbertos/versao/v1/odata",
        "https://api.bcb.gov.br/dados/serie/bcdata.sgs.433/dados",
        "https://evil.example/x",
        "https://olinda.bcb.gov.br@evil.example/x",
        "file:///etc/passwd",
    ],
)
def test_check_url_refuses_anything_off_allow_list(url: str) -> None:
    with pytest.raises(collect.CollectError):
        collect.check_url(url)
    with pytest.raises(collect.CollectError):
        collect.fetch_json(url)
    with pytest.raises(collect.CollectError):
        collect.fetch_text(url)


def test_check_url_accepts_olinda_https() -> None:
    collect.check_url(f"{collect.BASE_URL}/$metadata")


def test_month_range_spans_year_boundary() -> None:
    assert collect.month_range(202011, 202102) == [202011, 202012, 202101, 202102]
    assert collect.month_range(202405, 202405) == [202405]


@pytest.mark.parametrize(
    ("start_ym", "end_ym"),
    [
        (202402, 202401),
        (202400, 202401),
        (202413, 202413),
        (202401, 202413),
    ],
)
def test_month_range_rejects_invalid_inputs(start_ym: int, end_ym: int) -> None:
    with pytest.raises(ValueError):
        collect.month_range(start_ym, end_ym)


def test_olinda_url_uses_function_param_percent20_and_unquoted_integer_anomes() -> None:
    nat_url = collect.olinda_url("EstatisticasTransacoesPix", anomes=202401, top=500, skip=1000)
    assert nat_url.startswith(
        f"{collect.BASE_URL}/EstatisticasTransacoesPix(Database=@Database)?@Database='202401'&"
    )
    assert "$filter=AnoMes%20eq%20202401" in nat_url
    assert "$top=500" in nat_url
    assert "$skip=1000" in nat_url
    assert "$format=json" in nat_url
    assert "+" not in nat_url
    assert "%27202401%27" not in nat_url

    muni_url = collect.olinda_url("TransacoesPixPorMunicipio", anomes=202401, top=500, skip=0)
    assert muni_url.startswith(
        f"{collect.BASE_URL}/TransacoesPixPorMunicipio(DataBase=@DataBase)?@DataBase='202401'&"
    )
    assert "$filter=AnoMes%20eq%20202401" in muni_url


def test_olinda_rows_pages_until_short_page() -> None:
    calls: list[str] = []
    pages = [[{"AnoMes": 202401}] * 3, [{"AnoMes": 202401}]]

    def fake(url: str) -> object:
        calls.append(url)
        return {"value": pages[len(calls) - 1]}

    rows = collect.olinda_rows(
        "EstatisticasTransacoesPix",
        anomes=202401,
        fetch=fake,
        page_size=3,
        max_pages=5,
    )
    assert len(rows) == 4
    assert "$skip=0" in calls[0]
    assert "$skip=3" in calls[1]


def test_olinda_rows_raises_when_max_pages_exceeded() -> None:
    def always_full(_url: str) -> object:
        return {"value": [{"AnoMes": 202401}] * 2}

    with pytest.raises(RuntimeError, match="more than 2 pages"):
        collect.olinda_rows(
            "EstatisticasTransacoesPix",
            anomes=202401,
            fetch=always_full,
            page_size=2,
            max_pages=2,
        )


def test_olinda_rows_rejects_missing_value_key() -> None:
    with pytest.raises(collect.CollectError, match="value"):
        collect.olinda_rows("EstatisticasTransacoesPix", anomes=202401, fetch=lambda _: {})


def test_collect_all_writes_both_datasets_across_months(tmp_path: Path) -> None:
    seen_urls: list[str] = []

    def fake(url: str) -> object:
        seen_urls.append(url)
        return {"value": [{"AnoMes": 202401, "VALOR": 100.5}]}

    written = collect.collect_all(tmp_path, months=[202401, 202402], fetch=fake)
    assert set(written) == {"pix_national", "pix_municipality"}
    assert written["pix_national"] == tmp_path / "pix_national.json"
    assert written["pix_municipality"] == tmp_path / "pix_municipality.json"
    assert len(seen_urls) == 4
    assert len(json.loads(written["pix_national"].read_text(encoding="utf-8"))) == 2


def test_to_frame_lowercases_keys_and_converts_nulls_to_empty_strings() -> None:
    columns = TABLES["pix_national"][1]
    rows = [
        {
            "AnoMes": 202401,
            "PAG_PFPJ": "PF",
            "REC_PFPJ": "PJ",
            "PAG_REGIAO": "SUDESTE",
            "REC_REGIAO": None,
            "VALOR": 1234.56,
            "QUANTIDADE": 10,
        }
    ]
    frame = to_frame(rows, columns)
    assert list(frame.columns) == list(columns)
    assert frame.loc[0, "anomes"] == "202401"
    assert frame.loc[0, "pag_pfpj"] == "PF"
    assert frame.loc[0, "rec_regiao"] == ""
    assert frame.loc[0, "finalidade"] == ""
    assert frame.loc[0, "valor"] == "1234.56"
    assert frame.loc[0, "quantidade"] == "10"


def test_to_frame_rejects_unexpected_column_and_non_dict_rows() -> None:
    columns = TABLES["pix_national"][1]
    with pytest.raises(ValueError, match="unexpected"):
        to_frame([{"AnoMes": 202401, "NOVA_COLUNA": "x"}], columns)
    with pytest.raises(ValueError, match="JSON objects"):
        to_frame(["not-a-dict"], columns)  # type: ignore[list-item]


def test_read_frames_uses_files_override(tmp_path: Path) -> None:
    nat_path = tmp_path / "nat.json"
    mun_path = tmp_path / "mun.json"
    nat_path.write_text(json.dumps([{"AnoMes": 202401, "QUANTIDADE": 5}]), encoding="utf-8")
    mun_path.write_text(
        json.dumps([{"AnoMes": 202401, "Municipio_Ibge": "3550308", "QT_PagadorPF": 2}]),
        encoding="utf-8",
    )

    frames = read_frames(files={"pix_national": nat_path, "pix_municipality": mun_path})
    assert frames["pix_national"].loc[0, "quantidade"] == "5"
    assert frames["pix_municipality"].loc[0, "municipio_ibge"] == "3550308"
    assert frames["pix_municipality"].loc[0, "qt_pes_pagadorpf"] == ""


def test_load_raw_rejects_bad_schema_and_table_names() -> None:
    fake_engine = MagicMock()
    dummy = pd.DataFrame([{"anomes": "202401"}], dtype=str)

    with pytest.raises(ValueError, match="schema"):
        load_raw(fake_engine, {"pix_national": dummy}, schema='raw"; drop table x; --')

    with pytest.raises(ValueError, match="table"):
        load_raw(fake_engine, {'bad"; drop': dummy}, schema="raw")
