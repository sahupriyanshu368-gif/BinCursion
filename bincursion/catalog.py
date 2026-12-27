"""Immutable catalog shared across resident sessions."""

import json
from dataclasses import dataclass
from functools import cache
from pathlib import Path

from .locality import confirm_ward

CATALOG = Path(__file__).resolve().parents[1] / "data/rules/ward_48_rules.json"


@dataclass(frozen=True)
class Rule:
    id: str
    item: str
    category: str
    sources: tuple[str, ...]


@dataclass(frozen=True)
class Catalog:
    version: int
    local_handover: str
    rules: tuple[Rule, ...]


@cache
def _load_catalog() -> Catalog:
    data = json.loads(CATALOG.read_text(encoding="utf-8"))
    if data["ward"] != 48 or data["local_handover"] != "unknown":
        raise ValueError("Check the pilot ward and local handover evidence")
    rules = []
    seen = set()
    for row in data["rules"]:
        rule = Rule(row["id"], row["item"], row["category"], tuple(row["sources"]))
        if not rule.id or rule.id in seen or not rule.item.strip():
            raise ValueError(f"Invalid or duplicate catalog entry {rule.id}")
        if rule.category not in {"Wet", "Dry", "Sanitary", "Special care"}:
            raise ValueError(f"Unsupported category for {rule.id}")
        if not rule.sources or any(not url.startswith("https://") for url in rule.sources):
            raise ValueError(f"Missing source for {rule.id}")
        seen.add(rule.id)
        rules.append(rule)
    return Catalog(data["version"], data["local_handover"], tuple(rules))


def catalog_for(ward: str | None) -> Catalog | None:
    if confirm_ward(ward) != "confirmed":
        return None
    return _load_catalog()


def learning_rules() -> tuple[Rule, ...]:
    """Share sourced item classifications without inferring local collection services."""
    return _load_catalog().rules
