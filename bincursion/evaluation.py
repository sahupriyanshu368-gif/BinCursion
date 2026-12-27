"""Automated safety and input-robustness evaluation for Ward 48 rules."""

from __future__ import annotations

from dataclasses import dataclass

from .catalog import catalog_for
from .matcher import suggest

ROBUSTNESS_CHECKS: tuple[dict, ...] = (
    {"query": "batery", "expect_id": "BC-W160", "expect_category": "Special care", "kind": "typo"},
    {"query": "piza box", "expect_id": "BC-W074", "expect_category": "Dry", "kind": "typo"},
    {"query": "santry pad", "expect_id": "BC-W122", "expect_category": "Sanitary", "kind": "typo"},
    {"query": "invetrer battery", "expect_id": "BC-W172", "expect_category": "Special care", "kind": "typo"},
    {"query": "केला", "expect_id": "BC-W001", "expect_category": "Wet", "kind": "hindi"},
    {"query": "बैटरी", "expect_id": "BC-W160", "expect_category": "Special care", "kind": "hindi"},
    {"query": "लौकी का छिलका", "expect_id": "BC-W030", "expect_category": "Wet", "kind": "hindi"},
    {"query": "स्टील की थाली", "expect_id": "BC-W106", "expect_category": "Dry", "kind": "hindi"},
    {"query": "पारा थर्मामीटर", "expect_id": "BC-W153", "expect_category": "Special care", "kind": "hindi"},
    {"query": "खांसी की दवाई", "expect_id": "BC-W146", "expect_category": "Special care", "kind": "hindi"},
    {"query": "बटन बैटरी", "expect_id": "BC-W164", "expect_category": "Special care", "kind": "hindi"},
    {"query": "kela", "expect_id": "BC-W001", "expect_category": "Wet", "kind": "hinglish"},
    {"query": "roti", "expect_id": "BC-W040", "expect_category": "Wet", "kind": "hinglish"},
    {"query": "akhbar", "expect_id": "BC-W057", "expect_category": "Dry", "kind": "hinglish"},
    {"query": "mosambi", "expect_id": "BC-W003", "expect_category": "Wet", "kind": "hinglish"},
    {"query": "dahi dabba", "expect_id": "BC-W084", "expect_category": "Dry", "kind": "hinglish"},
    {"query": "sui", "expect_id": "BC-W155", "expect_category": "Special care", "kind": "hinglish"},
    {"query": "battery charger", "expect_id": None, "expect_category": None, "kind": "safety_unknown"},
    {"query": "greasy pizza box", "expect_id": None, "expect_category": None, "kind": "safety_unknown"},
    {"query": "broken glass bottle", "expect_id": None, "expect_category": None, "kind": "safety_unknown"},
    {"query": "motorcycle starter battery", "expect_id": None, "expect_category": None, "kind": "safety_unknown"},
    {"query": "used panty liner", "expect_id": None, "expect_category": None, "kind": "safety_unknown"},
    {"query": "b", "expect_id": None, "expect_category": None, "kind": "short_fragment"},
    {"query": "zzxxrrvv", "expect_id": None, "expect_category": None, "kind": "unsupported"},
)


@dataclass(frozen=True)
class EvaluationSummary:
    catalog_total: int
    canonical_hits: int
    robustness_total: int
    robustness_passed: int
    unsafe_guesses: int
    local_handover_verified: bool


def run_ward48_audit() -> EvaluationSummary:
    """Verify canonical coverage and zero unsafe guesses across robustness scenarios."""
    catalog = catalog_for("48")
    assert catalog is not None
    canonical_hits = 0
    for rule in catalog.rules:
        matches = suggest("48", rule.item)
        if any(m.id == rule.id for m in matches):
            canonical_hits += 1

    passed = 0
    unsafe = 0
    for case in ROBUSTNESS_CHECKS:
        matches = suggest("48", case["query"])
        if case["expect_id"] is None:
            if not matches:
                passed += 1
            else:
                unsafe += 1
        else:
            if any(m.id == case["expect_id"] and m.category == case["expect_category"] for m in matches):
                passed += 1

    return EvaluationSummary(
        catalog_total=len(catalog.rules),
        canonical_hits=canonical_hits,
        robustness_total=len(ROBUSTNESS_CHECKS),
        robustness_passed=passed,
        unsafe_guesses=unsafe,
        local_handover_verified=catalog.local_handover != "unknown",
    )
