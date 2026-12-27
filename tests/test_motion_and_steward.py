from pathlib import Path

from bincursion.feedback import DEFAULT_LOCAL_STEWARD_CODE
from streamlit_app import schemes_response

ROOT = Path(__file__).resolve().parents[1]


def test_motion_engine_and_transitions_are_wired_with_reduced_motion():
    motion_js = (ROOT / "ui" / "motion.js").read_text(encoding="utf-8")
    transition_js = (ROOT / "ui" / "transition.js").read_text(encoding="utf-8")
    tokens_css = (ROOT / "ui" / "tokens.css").read_text(encoding="utf-8")
    app_py = (ROOT / "streamlit_app.py").read_text(encoding="utf-8")

    assert "ScrollTrigger" in motion_js
    assert "gsap.matchMedia()" in motion_js
    assert "prefers-reduced-motion: reduce" in motion_js
    assert "bcAnimateSwap" in motion_js
    assert "bcAnimatePanel" in motion_js
    assert "gsap.timeline" in transition_js
    assert "--ease-in-out:" in tokens_css
    assert '"motion.js"' in app_py


def test_steward_passcode_is_never_embedded_in_client_assets():
    for rel in ("ui/schemes.html", "ui/schemes.js", "ui/schemes.css"):
        text = (ROOT / rel).read_text(encoding="utf-8")
        assert DEFAULT_LOCAL_STEWARD_CODE not in text


def test_schemes_response_restricts_steward_queue_to_verified_session(tmp_path):
    db = tmp_path / "feedback.db"
    session = {}

    # Public anonymous submission works without steward unlock
    sub = schemes_response(
        {
            "seq": 1,
            "ward": "48",
            "report_type": "worker_missort",
            "reason": "recurring_missort",
            "stream": "Dry",
            "rule_id": "BC-W074",
            "note": "Oily pizza boxes left in blue hopper",
        },
        session=session,
        db_path=db,
    )
    assert sub["submitted"]["duplicate"] is False
    assert sub["steward"]["authorized"] is False
    assert "reports" not in sub["steward"]

    # Unauthorized update attempt is ignored
    unauth = schemes_response(
        {"seq": 2, "action": "steward_update", "report_id": sub["submitted"]["id"], "status": "resolved"},
        session=session,
        db_path=db,
    )
    assert unauth["steward"]["authorized"] is False
    assert unauth["summary"]["open"] == 1

    # Wrong passcode rejected
    bad = schemes_response(
        {"seq": 3, "action": "steward_auth", "passcode": "bad-pass"},
        session=session,
        db_path=db,
    )
    assert bad["steward"]["authorized"] is False
    assert "error" in bad["steward"]

    # Valid passcode unlocks queue and returns Pandas records
    ok = schemes_response(
        {"seq": 4, "action": "steward_auth", "passcode": DEFAULT_LOCAL_STEWARD_CODE},
        session=session,
        db_path=db,
    )
    assert ok["steward"]["authorized"] is True
    assert len(ok["steward"]["reports"]) == 1

    # Authorized steward marks report resolved with resolution note
    upd = schemes_response(
        {
            "seq": 5,
            "action": "steward_update",
            "report_id": sub["submitted"]["id"],
            "status": "resolved",
            "resolution_note": "Added condition check reminder for greasy pizza boxes",
        },
        session=session,
        db_path=db,
    )
    assert upd["steward"]["updated"] is True
    assert upd["summary"]["resolved"] == 1
    assert upd["steward"]["reports"][0]["resolution_note"] == "Added condition check reminder for greasy pizza boxes"

    # Locking clears authorization and stops returning queue records
    locked = schemes_response({"seq": 6, "action": "steward_lock"}, session=session, db_path=db)
    assert locked["steward"]["authorized"] is False
    assert "reports" not in locked["steward"]
