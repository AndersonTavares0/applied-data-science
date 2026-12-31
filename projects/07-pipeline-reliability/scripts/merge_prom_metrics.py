#!/usr/bin/env python3
"""Merge Prometheus textfile outputs into one valid metrics.prom file.

Each metric family is emitted once with a single HELP/TYPE block and all its
samples grouped together. Duplicate samples (same metric name and label set)
are rejected instead of being silently dropped.
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path
from typing import Any

_METRIC_NAME_RE = re.compile(r"^[a-zA-Z_:][a-zA-Z0-9_:]*$")
_LABEL_RE = re.compile(r'([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*"((?:\\.|[^"\\])*)"')


class PromMetricsError(ValueError):
    """Raised when a Prometheus textfile input is malformed or ambiguous."""


def _parse_sample(line: str) -> tuple[str, str, str]:
    """Return metric name, canonical duplicate key, and stripped sample line."""
    stripped = line.strip()
    index = 0
    while index < len(stripped) and (stripped[index].isalnum() or stripped[index] in "_:"):
        index += 1
    name = stripped[:index]
    if not name or not _METRIC_NAME_RE.fullmatch(name):
        raise PromMetricsError(f"invalid metric name in sample line: {line!r}")

    labels: list[tuple[str, str]] = []
    cursor = index
    if cursor < len(stripped) and stripped[cursor] == "{":
        end = cursor + 1
        in_quotes = False
        escaped = False
        while end < len(stripped):
            char = stripped[end]
            if in_quotes:
                if escaped:
                    escaped = False
                elif char == "\\":
                    escaped = True
                elif char == '"':
                    in_quotes = False
            elif char == '"':
                in_quotes = True
            elif char == "}":
                break
            end += 1
        if end >= len(stripped) or stripped[end] != "}":
            raise PromMetricsError(f"unterminated labels in sample line: {line!r}")

        label_text = stripped[cursor + 1 : end]
        position = 0
        for match in _LABEL_RE.finditer(label_text):
            if label_text[position : match.start()].strip(" ,"):
                raise PromMetricsError(f"malformed labels in sample line: {line!r}")
            labels.append((match.group(1), match.group(2)))
            position = match.end()
        if label_text[position:].strip(" ,"):
            raise PromMetricsError(f"malformed labels in sample line: {line!r}")
        label_names = [label_name for label_name, _ in labels]
        if len(set(label_names)) != len(label_names):
            raise PromMetricsError(f"duplicate label name in sample line: {line!r}")
        cursor = end + 1

    remainder = stripped[cursor:]
    if not remainder or not remainder[0].isspace():
        raise PromMetricsError(f"missing sample value in line: {line!r}")
    fields = remainder.split()
    if len(fields) not in {1, 2}:
        raise PromMetricsError(f"malformed sample line: {line!r}")

    canonical_labels = ",".join(f'{label_name}="{value}"' for label_name, value in sorted(labels))
    key = f"{name}{{{canonical_labels}}}" if labels else name
    return name, key, stripped


def merge_prom_texts(texts: list[str]) -> str:
    """Merge Prometheus exposition texts into one deduplicated, grouped file."""
    families: dict[str, dict[str, Any]] = {}
    seen_samples: set[str] = set()

    def family(name: str) -> dict[str, Any]:
        return families.setdefault(name, {"help": None, "type": None, "samples": []})

    for text in texts:
        for line in text.splitlines():
            stripped = line.strip()
            if not stripped:
                continue
            if stripped.startswith("#"):
                if stripped.startswith("# HELP "):
                    parts = stripped.split(" ", 3)
                    if len(parts) < 3:
                        raise PromMetricsError(f"malformed HELP line: {line!r}")
                    name = parts[2]
                    if not _METRIC_NAME_RE.fullmatch(name):
                        raise PromMetricsError(f"invalid metric name in HELP line: {line!r}")
                    documentation = parts[3] if len(parts) == 4 else ""
                    entry = family(name)
                    if entry["help"] is not None and entry["help"] != documentation:
                        raise PromMetricsError(f"conflicting HELP text for metric {name!r}")
                    entry["help"] = documentation
                elif stripped.startswith("# TYPE "):
                    parts = stripped.split()
                    if len(parts) != 4:
                        raise PromMetricsError(f"malformed TYPE line: {line!r}")
                    name, metric_type = parts[2], parts[3]
                    if not _METRIC_NAME_RE.fullmatch(name):
                        raise PromMetricsError(f"invalid metric name in TYPE line: {line!r}")
                    entry = family(name)
                    if entry["type"] is not None and entry["type"] != metric_type:
                        raise PromMetricsError(f"conflicting TYPE for metric {name!r}")
                    entry["type"] = metric_type
                continue

            name, key, sample = _parse_sample(stripped)
            if key in seen_samples:
                raise PromMetricsError(f"duplicate sample for {key}")
            seen_samples.add(key)
            family(name)["samples"].append(sample)

    lines: list[str] = []
    for name, entry in families.items():
        if entry["help"] is not None:
            lines.append(f"# HELP {name} {entry['help']}".rstrip())
        if entry["type"] is not None:
            lines.append(f"# TYPE {name} {entry['type']}")
        lines.extend(entry["samples"])
    if not lines:
        return ""
    return "\n".join(lines) + "\n"


def merge_prom_files(paths: list[Path]) -> str:
    """Read and merge Prometheus textfiles in the given order."""
    texts: list[str] = []
    for path in paths:
        if not path.is_file():
            raise PromMetricsError(f"input file does not exist: {path}")
        texts.append(path.read_text(encoding="utf-8"))
    return merge_prom_texts(texts)


def _parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("inputs", nargs="+", type=Path)
    parser.add_argument("--out", required=True, type=Path)
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = _parse_args(argv)
    try:
        merged = merge_prom_files(args.inputs)
    except (OSError, PromMetricsError) as error:
        print(f"error: {error}", file=sys.stderr)
        return 1
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(merged, encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
