"""Unit tests for the Ward 48 Household Source-Segregation Readiness Engine."""

from bincursion.catalog import catalog_for
from bincursion.readiness import READINESS_CHECKS, evaluate_readiness, readiness_payload


def test_readiness_checks_link_to_verified_ward48_rules():
    catalog = catalog_for("48")
    valid_ids = {r.id for r in catalog.rules}
    assert len(READINESS_CHECKS) == 6
    assert sum(c.weight for c in READINESS_CHECKS) == 100
    for check in READINESS_CHECKS:
        assert check.rule_id in valid_ids, f"{check.rule_id} not found in Ward 48 catalog"
        assert check.title_en and check.title_hi and check.fix_action and check.legal_basis


def test_evaluate_readiness_perfect_score_and_honest_handover():
    all_yes = {c.key: True for c in READINESS_CHECKS}
    res = evaluate_readiness(all_yes)
    assert res["score"] == 100
    assert res["grade"] == "Ward 48 Ready"
    assert res["risk_level"] == "low"
    assert res["priority_fixes"] == []
    assert "unverified" in res["handover_note"].lower()


def test_evaluate_readiness_flags_critical_hazard_gap_even_with_high_points():
    # Pass everything EXCEPT hazard_isolated (22 pts critical)
    partial = {c.key: (c.key != "hazard_isolated") for c in READINESS_CHECKS}
    res = evaluate_readiness(partial)
    assert res["score"] == 78
    assert res["grade"] == "Safety Priority"
    assert res["risk_level"] == "high"
    assert len(res["priority_fixes"]) == 1
    assert res["priority_fixes"][0]["key"] == "hazard_isolated"
    assert res["priority_fixes"][0]["severity"] == "critical"


def test_evaluate_readiness_orders_critical_fixes_before_medium():
    res = evaluate_readiness({})
    assert res["score"] == 0
    assert res["passed_count"] == 0
    severities = [f["severity"] for f in res["priority_fixes"]]
    assert severities[:2] == ["critical", "critical"]
    assert severities[-1] == "medium"


def test_readiness_payload_shape():
    payload = readiness_payload()
    assert payload["ward"] == "48"
    assert len(payload["checks"]) == 6
    assert "unverified" in payload["handover_note"].lower()
