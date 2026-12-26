from ui.components import catalog_view


def test_category_change_drops_stale_id():
    wet = catalog_view({})["rule"]
    dry = catalog_view({"category": "Dry", "id": wet["id"]})
    assert dry["rule"]["category"] == "Dry"
    assert len(dry["options"]) == dry["counts"]["Dry"]
    assert all(set(option) == {"id", "label"} for option in dry["options"])


def test_typo_search_requires_a_matching_selection():
    result = catalog_view({"query": "batery", "seq": 9, "id": "BC-W001"})
    assert result["seq"] == 9
    assert "rule" not in result
    assert "BC-W160" in {option["id"] for option in result["options"]}


def test_saved_battery_has_aliases_and_citations():
    rule = catalog_view({"category": "Special care", "id": "BC-W160"})["rule"]
    assert rule["id"] == "BC-W160"
    assert "बैटरी" in rule["aliases"]
    assert any(source["label"].startswith("Battery rules") for source in rule["sources"])


def test_unknown_query_clears_selected_rule():
    result = catalog_view({"query": "zzxxrrvv", "id": "BC-W160"})
    assert result["options"] == []
    assert "rule" not in result


def test_untrusted_category_cannot_choose_a_foreign_rule():
    result = catalog_view({"category": [], "id": "BC-W160"})
    assert result["category"] == result["rule"]["category"] == "Wet"
