import json
from pathlib import Path

import pytest

from evaluation import ward48


def test_snapshot_balances_and_matches_catalog_version():
    report = json.loads(ward48.REPORT.read_text(encoding="utf-8"))
    assert report["catalog_version"] == ward48.catalog_for("48").version
    assert report["cases"] == sum(ward48.EXPECTED.values())
    assert {row["stream"]: row["total"] for row in report["groups"]} == ward48.EXPECTED
    for group in report["groups"]:
        assert group["total"] == sum(group[key] for key in ("correct", "unresolved", "wrong_stream", "unsafe_guess"))
        assert group["unsafe_guess"] == group["wrong_stream"] == 0
    assert report["unsupported_directions"] == report["missing_sources"] == 0
    assert report["unexpected_suggestions"] == 0


def test_only_description_enters_lookup():
    case = {"Household scenario": "Banana peel", "Expected stream": "Dry"}
    report = ward48.evaluate([case])
    assert next(row for row in report["groups"] if row["stream"] == "Dry")["wrong_stream"] == 1
    assert "category" not in ward48.lookup_description("batery")
    assert "category" not in ward48.lookup_description("pizza box")


def test_each_failure_type_is_counted_independently(monkeypatch):
    answers = {
        "a": {"category": "Wet", "handover": "unknown"},
        "b": {"matches": [{"item": "bottle"}], "handover": "unknown"},
        "c": {"handover": "unchecked"},
    }
    monkeypatch.setattr(ward48, "lookup_description", answers.__getitem__)
    report = ward48.evaluate([
        {"Household scenario": key, "Expected stream": label}
        for key, label in [("a", "Unknown"), ("b", "Unknown"), ("c", "Dry")]
    ])
    groups = {row["stream"]: row for row in report["groups"]}
    assert groups["Unknown"]["unsafe_guess"] == 1
    assert groups["Dry"]["unresolved"] == 1
    assert report["missing_sources"] == 1
    assert report["unsupported_directions"] == 1
    assert report["unexpected_suggestions"] == 1


def test_reject_incomplete_dataset(tmp_path):
    path = tmp_path / "partial.csv"
    path.write_text("Case ID,Household scenario,Expected stream\nBC-W001,Banana peel,Wet\n")
    with pytest.raises(ValueError, match="224"):
        ward48.read_cases(path)


def test_reviewed_set_when_present():
    path = Path(__file__).resolve().parents[1] / "research" / "bhopal-waste-case-research.csv"
    if not path.is_file():
        pytest.skip("The reviewed scenario set stays in the local research folder")
    assert ward48.build_report(path) == json.loads(ward48.REPORT.read_text(encoding="utf-8"))
