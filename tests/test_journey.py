"""Tests for Bhopal material journey and contamination impact simulator."""

from bincursion.journey import (
    CONTAMINATION_SCENARIOS,
    STREAM_JOURNEYS,
    handover_draft,
    journey_payload,
    simulate_contamination,
)


def test_all_four_streams_have_four_lifecycle_stages():
    assert set(STREAM_JOURNEYS) == {"Wet", "Dry", "Sanitary", "Special care"}
    for stream, journey in STREAM_JOURNEYS.items():
        assert [stage.step for stage in journey.stages] == [1, 2, 3, 4]
        assert all(stage.summary_hi and stage.title_hi for stage in journey.stages)
        assert journey.legal_basis
        assert "unverified" in journey.handover_note.lower()


def test_contamination_scenarios_cover_critical_high_and_medium_risks():
    assert len(CONTAMINATION_SCENARIOS) >= 6
    severities = {s.severity for s in CONTAMINATION_SCENARIOS}
    assert severities == {"critical", "high", "medium"}
    for s in CONTAMINATION_SCENARIOS:
        assert s.what_happens and s.batch_risk and s.treatment_risk
        assert len(s.hindi_effects) == 5 and all(s.hindi_effects)
        assert s.mistake_item and s.hindi_label and s.how_to_fix and s.legal_basis


def test_simulate_contamination_returns_verified_scenario_or_none():
    hit = simulate_contamination("battery-in-wet")
    assert hit is not None
    assert hit["severity"] == "critical"
    assert "Battery" in hit["legal_basis"]
    assert "unverified" in hit["handover_note"].lower()
    assert simulate_contamination("does-not-exist") is None


def test_journey_payload_structure():
    payload = journey_payload()
    assert len(payload["streams"]) == 4
    assert len(payload["scenarios"]) == len(CONTAMINATION_SCENARIOS)
    assert payload["bmc_portal_url"].startswith("https://")


def test_handover_checks_have_unique_ids_and_bilingual_remedies():
    stages = journey_payload()["handovers"]
    assert [stage["key"] for stage in stages] == ["collection", "transfer", "transport", "sorting"]
    assert [len(stage["checks"]) for stage in stages] == [3, 2, 2, 2]
    keys = set()
    for stage in stages:
        for check in stage["checks"]:
            assert check["key"] not in keys
            keys.add(check["key"])
            for pair in (stage["title"], stage["owner"], check["question"], check["problem"], check["action"]):
                assert len(pair) == 2 and all(pair) and pair[0] != pair[1]
            draft = handover_draft(check["key"])
            assert all(len(note) <= 220 for note in draft["note"])
            assert draft["note"][1].startswith(stage["title"][1])


def test_report_drafts_use_known_issues_and_fit_existing_review_queue(tmp_path):
    from bincursion.feedback import load_reports_records, submit_report

    assert handover_draft(None) is None
    assert handover_draft("arbitrary text") is None
    assert handover_draft("liquid")["stream"] == "Dry"
    assert handover_draft("electronics")["reason"] == "hazard_concern"
    db = tmp_path / "reports.db"
    for stage in journey_payload()["handovers"]:
        for check in stage["checks"]:
            draft = handover_draft(check["key"])
            submit_report(ward="48", report_type="worker_missort", db_path=db,
                          stream=draft["stream"], reason=draft["reason"], note=draft["note"][0])
    records = load_reports_records(db_path=db)
    assert len(records) == 9
    assert all(row["status"] == "open" for row in records)
