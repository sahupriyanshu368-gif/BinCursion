"""Tests for Bhopal material journey and contamination impact simulator."""

from bincursion.journey import (
    CONTAMINATION_SCENARIOS,
    STREAM_JOURNEYS,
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
