import pytest

from bincursion.catalog import catalog_for
from bincursion.guidance import BMC_PORTAL_URL, guidance_for_rule, guidance_for_unknown
from bincursion.lookup import response


def test_every_catalog_rule_produces_complete_unverified_handover_guidance():
    catalog = catalog_for("48")
    assert len(catalog.rules) == 169
    for rule in catalog.rules:
        g = guidance_for_rule(rule)
        assert g["rule_id"] == rule.id
        assert g["bin_label"]
        assert g["legal_basis"].startswith("SWM Rules, 2026")
        assert len(g["prep_steps"]) >= 2
        assert g["do_not"]
        assert "unverified" in g["handover_note"].lower()
        assert g["bmc_portal_url"] == BMC_PORTAL_URL
        if any("Battery-Waste" in url for url in rule.sources):
            assert "Battery Rules, 2022" in g["legal_basis"]


@pytest.mark.parametrize(("rule_id", "expected_token"), [
    ("BC-W036", "tea"),
    ("BC-W056", "ribbon"),
    ("BC-W074", "oil"),
    ("BC-W110", "intact"),
    ("BC-W117", "diapers"),
    ("BC-W138", "mercury"),
    ("BC-W153", "mercury"),
    ("BC-W155", "puncture-resistant"),
    ("BC-W143", "original"),
    ("BC-W166", "authorised collector"),
])
def test_rule_specific_guidance_matches_item_hazard_and_prep(rule_id, expected_token):
    by_id = {rule.id: rule for rule in catalog_for("48").rules}
    g = guidance_for_rule(by_id[rule_id])
    combined = " ".join([*g["prep_steps"], g["do_not"]]).lower()
    assert expected_token in combined


@pytest.mark.parametrize(("query", "expected_kind"), [
    ("battery charger", "ewaste"),
    ("whole discarded mobile phone with embedded battery", "ewaste"),
    ("spent motorcycle starter battery", "automotive"),
    ("unidentified chemical in a reused water bottle", "hazard"),
    ("broken glass bottle", "hazard"),
    ("concrete pieces from a household renovation", "construction"),
    ("grease-soaked pizza box", "condition"),
    ("zzxxrrvv", "general"),
])
def test_unknown_guidance_classifies_risk_honestly(query, expected_kind):
    g = guidance_for_unknown(query)
    assert g["kind"] == expected_kind
    assert "unverified" in g["handover_note"].lower()
    assert g["safety_note"]


def test_lookup_response_exposes_explicit_stages_and_guidance():
    assert response({"ward": "51", "query": "kela"})["stage"] == "out_of_coverage"
    assert response({"ward": "48", "query": ""})["stage"] == "idle"

    sugg = response({"ward": "48", "query": "batery"})
    assert sugg["stage"] == "suggestions"
    assert len(sugg["matches"]) == 3

    cond = response({"ward": "48", "query": "pizza box"})
    assert cond["stage"] == "condition"
    assert "prompt" in cond

    resolved = response({"ward": "48", "query": "batery", "id": "BC-W166", "confirmed": True})
    assert resolved["stage"] == "resolved"
    assert resolved["id"] == "BC-W166"
    assert resolved["guidance"]["bin_color"] == "Black"
    assert len(resolved["guidance"]["prep_steps"]) == 2

    unk = response({"ward": "48", "query": "battery charger"})
    assert unk["stage"] == "unknown"
    assert unk["guidance"]["kind"] == "ewaste"
    assert "category" not in unk
