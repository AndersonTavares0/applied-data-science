"""Offline tests: no network, no database. Fetchers are injected, files are fixtures."""

from __future__ import annotations

from datetime import date
from pathlib import Path

import pytest
from focus import collect
from focus.load import TABLES, read_frames, to_frame

FIXTURES = Path(__file__).parent / "fixtures"
FILES = {table: FIXTURES / name for table, (name, _) in TABLES.items()}


def test_sgs_windows_are_disjoint_and_under_ten_years() -> None:
    windows = list(collect.sgs_windows(2000, date(2026, 12, 11)))
    assert windows[0][0] == date(2000, 1, 1)
    assert windows[-1][1] == date(2026, 12, 11)
    for (_, previous_end), (next_start, _) in zip(windows, windows[1:], strict=False):
        assert next_start.year == previous_end.year + 1
    assert all((end.year - start.year) < 10 for start, end in windows)


def test_sgs_rows_requests_every_window_and_keeps_strings() -> None:
    urls: list[str] = []

    def fake(url: str) -> object:
        urls.append(url)
        return [{"data": "01/01/2000", "valor": "0.62"}]

    rows = collect.sgs_rows(433, 2000, date(2026, 12, 11), fake)
    assert len(rows) == len(urls) == 3
    assert rows[0]["valor"] == "0.62"
    assert "dataInicial=01%2F01%2F2000" in urls[0]


def test_olinda_pages_until_a_short_page() -> None:
    pages = [[{"x": 1}] * collect.PAGE_SIZE, [{"x": 2}]]
    calls: list[str] = []

    def fake(url: str) -> object:
        calls.append(url)
        return {"value": pages[len(calls) - 1]}

    assert len(collect.olinda_rows("ExpectativasMercadoAnuais", fake)) == collect.PAGE_SIZE + 1
    assert "$skip=10000" in calls[1]
    assert "Indicador%20eq%20%27IPCA%27" in calls[0]  # %20, never '+', which Olinda rejects


@pytest.mark.parametrize(
    "url",
    [
        "http://api.bcb.gov.br/x",
        "https://evil.example/x",
        "https://api.bcb.gov.br@evil.example/x",
        "file:///etc/passwd",
    ],
)
def test_fetch_refuses_anything_off_the_allow_list(url: str) -> None:
    with pytest.raises(collect.CollectError):
        collect.fetch_json(url)


def test_calendar_with_several_pages_fails_loudly() -> None:
    with pytest.raises(collect.CollectError):
        collect.ibge_calendar_rows(fetch=lambda _: {"items": [], "totalPages": 2})


def test_frames_are_all_text_and_nulls_become_empty_strings() -> None:
    frames = read_frames(files=FILES)
    annual = frames["focus_annual"]
    assert list(annual.columns)[:3] == ["indicador", "data", "datareferencia"]
    assert annual["basecalculo"].tolist() == ["0", "1"]
    assert annual["numerorespondentes"].tolist() == ["100", ""]
    assert annual["indicadordetalhe"].tolist() == ["", ""]
    assert frames["sgs_433"]["valor"].tolist() == ["0.28", "0.44"]


def test_unexpected_source_column_is_not_dropped_silently() -> None:
    with pytest.raises(ValueError, match="unexpected"):
        to_frame("sgs_433", [{"data": "01/01/2000", "valor": "1", "novo": "x"}])


def test_non_object_rows_and_bad_schema_names_are_rejected() -> None:
    from focus.load import load_raw

    with pytest.raises(ValueError, match="JSON objects"):
        to_frame("sgs_433", ["not-a-row"])
    with pytest.raises(ValueError, match="schema"):
        load_raw(schema='raw"; drop table x; --')
