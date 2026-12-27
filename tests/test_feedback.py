import pytest

from bincursion.feedback import (
    feedback_summary,
    load_reports_df,
    load_reports_records,
    submit_report,
    update_report_status,
    verify_steward_passcode,
)


def test_submit_deduplicate_and_update_feedback_lifecycle(tmp_path):
    db = tmp_path / "feedback.db"
    assert feedback_summary(db)["total"] == 0

    first = submit_report(
        ward="48",
        report_type="worker_missort",
        reason="recurring_missort",
        rule_id="BC-W074",
        stream="Dry",
        note="Greasy boxes mixed with clean cardboard",
        db_path=db,
    )
    assert first["duplicate"] is False
    assert first["status"] == "open"

    # Rerun safety: identical submission in same hour deduplicates cleanly
    second = submit_report(
        ward="48",
        report_type="worker_missort",
        reason="recurring_missort",
        rule_id="BC-W074",
        stream="Dry",
        note="Greasy boxes mixed with clean cardboard",
        db_path=db,
    )
    assert second["duplicate"] is True
    assert second["id"] == first["id"]

    summary = feedback_summary(db)
    assert summary == {"total": 1, "open": 1, "reviewed": 0, "resolved": 0, "worker_missorts": 1}

    assert update_report_status(first["id"], "resolved", db_path=db) is True
    df = load_reports_df(db, status="resolved")
    assert len(df) == 1
    assert df.iloc[0]["rule_id"] == "BC-W074"
    assert feedback_summary(db)["resolved"] == 1


def test_feedback_validation_rejects_invalid_types_and_reasons(tmp_path):
    db = tmp_path / "feedback.db"
    with pytest.raises(ValueError):
        submit_report(ward="48", report_type="bad_type", reason="missing_item", db_path=db)
    with pytest.raises(ValueError):
        submit_report(ward="48", report_type="resident_flag", reason="bad_reason", db_path=db)
    with pytest.raises(ValueError):
        update_report_status(1, "invalid_status", db_path=db)


def test_steward_passcode_and_resolution_note(tmp_path, monkeypatch):
    db = tmp_path / "feedback.db"
    monkeypatch.delenv("BINCURSION_STEWARD_CODE", raising=False)
    assert not verify_steward_passcode("WARD48-STEWARD")
    monkeypatch.setenv("BINCURSION_STEWARD_CODE", "   ")
    assert not verify_steward_passcode("WARD48-STEWARD")
    assert verify_steward_passcode("wrong-code") is False
    assert verify_steward_passcode("") is False

    monkeypatch.setenv("BINCURSION_STEWARD_CODE", "CUSTOM-99")
    assert verify_steward_passcode("CUSTOM-99") is True
    assert not verify_steward_passcode("गलत")
    assert verify_steward_passcode("WARD48-STEWARD") is False

    rec = submit_report(
        ward="48",
        report_type="resident_flag",
        reason="unclear_prep",
        rule_id="BC-W074",
        stream="Dry",
        note="Clarify dry cardboard oil check",
        db_path=db,
    )
    assert update_report_status(
        rec["id"],
        "reviewed",
        db_path=db,
        resolution_note="Verified against SWM Rules 2026 p. 81",
    ) is True
    rows = load_reports_records(db, status="reviewed")
    assert len(rows) == 1
    assert rows[0]["resolution_note"] == "Verified against SWM Rules 2026 p. 81"
    assert rows[0]["updated_at"]
