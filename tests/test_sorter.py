"""Tests for the Ward 48 multi-item kitchen basket sorter and printable fridge chart."""

from bincursion.sorter import (
    MAX_BASKET_ITEMS,
    PRESET_BASKETS,
    parse_basket_text,
    sort_basket,
)


def test_parse_basket_text_handles_delimiters_bullets_hindi_and_deduplication():
    raw = """
    - Banana peel
    1. केले का छिलका
    • AA battery, pizza box; banana peel।
    x
    """
    parsed = parse_basket_text(raw)
    assert "Banana peel" in parsed
    assert "केले का छिलका" in parsed
    assert "AA battery" in parsed
    assert "pizza box" in parsed
    # Single-char noise dropped and duplicate "banana peel" removed
    assert len(parsed) == 4


def test_parse_basket_text_enforces_item_limit():
    raw = ", ".join(f"item {i}" for i in range(40))
    assert len(parse_basket_text(raw)) == MAX_BASKET_ITEMS


def test_sort_basket_classifies_all_four_streams_and_never_guesses_conditions_or_unknowns():
    raw = (
        "Banana peel, Delivery box, Sanitary pad, "
        "AA battery, Pizza box, Grease soaked pizza box, Old broken smartphone charger"
    )
    result = sort_basket(raw)
    assert result["total_items"] == 7
    by_name = {b["name"]: b for b in result["buckets"]}

    assert by_name["Wet"]["count"] == 1
    assert by_name["Dry"]["count"] == 1
    assert by_name["Sanitary"]["count"] == 1
    assert by_name["Special care"]["count"] == 1
    # Pizza box (condition), grease soaked pizza box (unknown), charger (unknown) MUST stay in Needs check!
    assert by_name["Needs check"]["count"] == 3
    statuses = {entry["raw"]: entry["status"] for entry in by_name["Needs check"]["items"]}
    assert statuses["Pizza box"] == "condition"
    assert statuses["Grease soaked pizza box"] == "unknown"
    assert statuses["Old broken smartphone charger"] == "unknown"

    # Contamination alerts and honest unverified handover note
    alert_levels = {a["level"] for a in result["alerts"]}
    assert "high" in alert_levels
    assert "warn" in alert_levels
    assert "unverified" in result["handover_note"].lower()
    assert "WARD 48" in result["checklist_text"].upper()


def test_sort_basket_supports_full_hindi_devanagari_inputs():
    result = sort_basket("केले का छिलका, चाय की पत्ती, बैटरी, सैनिटरी पैड")
    by_name = {b["name"]: b for b in result["buckets"]}
    assert by_name["Wet"]["count"] == 2
    assert by_name["Special care"]["count"] == 1
    assert by_name["Sanitary"]["count"] == 1
    assert result["needs_check_count"] == 0
    assert result["readiness_pct"] == 100


def test_all_preset_baskets_parse_and_sort_cleanly():
    assert len(PRESET_BASKETS) >= 4
    for preset in PRESET_BASKETS:
        res = sort_basket(preset["items"])
        assert res["total_items"] >= 5
        assert res["checklist_text"]
        assert "KITCHEN GARBAGE SORTING" in res["checklist_text"]
        assert "[   ]" in res["checklist_text"]
        assert len(res["checklist_bullets"]) >= 6
        for bullet in res["checklist_bullets"]:
            assert "step 1" not in bullet["en"].lower()
            assert bullet["hi"].strip()


def test_syringe_requires_confirmation_in_a_basket():
    result = sort_basket("used syringe, syringe with needle, used diaper, expired paracetamol")
    assert result["needs_check_count"] == 2
    unknown = next(bucket for bucket in result["buckets"] if bucket["key"] == "unknown")
    assert all(item["rule_id"] is None and item["status"] == "condition" for item in unknown["items"])
