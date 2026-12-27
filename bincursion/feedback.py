"""Anonymous local SQLite + Pandas feedback and steward review store.

Privacy rules enforced in code:
- Never stores raw user search queries, user identities, GPS coordinates or photos.
- Only accepts structured ward code, report type, rule ID / stream, reason code and short note.
- Deduplicates identical submissions within a short window to survive Streamlit reruns cleanly.
- Restricts steward queue reads and status updates behind a server-checked passcode.
"""

from __future__ import annotations

import hashlib
import hmac
import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd

DEFAULT_DB = Path(__file__).resolve().parents[1] / "data" / "feedback.db"
DEFAULT_LOCAL_STEWARD_CODE = "WARD48-STEWARD"

VALID_REPORT_TYPES = {"resident_flag", "worker_missort", "unknown_item"}
VALID_REASONS = {
    "wrong_category",
    "unclear_prep",
    "missing_item",
    "local_handover_change",
    "recurring_missort",
    "hazard_concern",
}
VALID_STATUSES = {"open", "reviewed", "resolved"}


def steward_passcode() -> str:
    """Return the configured steward passcode from environment or local prototype default."""
    return os.getenv("BINCURSION_STEWARD_CODE", DEFAULT_LOCAL_STEWARD_CODE).strip() or DEFAULT_LOCAL_STEWARD_CODE


def verify_steward_passcode(candidate: str | None) -> bool:
    """Constant-time server-side check for restricted steward queue access."""
    if not isinstance(candidate, str) or not candidate.strip():
        return False
    return hmac.compare_digest(candidate.strip(), steward_passcode())


def _connect(db_path: Path | str = DEFAULT_DB) -> sqlite3.Connection:
    path = Path(db_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS feedback_reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            created_at TEXT NOT NULL,
            ward TEXT NOT NULL,
            report_type TEXT NOT NULL,
            rule_id TEXT NOT NULL,
            stream TEXT NOT NULL,
            reason TEXT NOT NULL,
            note TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'open',
            dedupe_key TEXT NOT NULL,
            resolution_note TEXT NOT NULL DEFAULT '',
            updated_at TEXT NOT NULL DEFAULT ''
        )
        """
    )
    cols = {row["name"] for row in conn.execute("PRAGMA table_info(feedback_reports)").fetchall()}
    if "resolution_note" not in cols:
        conn.execute("ALTER TABLE feedback_reports ADD COLUMN resolution_note TEXT NOT NULL DEFAULT ''")
    if "updated_at" not in cols:
        conn.execute("ALTER TABLE feedback_reports ADD COLUMN updated_at TEXT NOT NULL DEFAULT ''")
    conn.commit()
    return conn


def submit_report(
    *,
    ward: str,
    report_type: str,
    reason: str,
    rule_id: str = "UNSPECIFIED",
    stream: str = "Unknown",
    note: str = "",
    db_path: Path | str = DEFAULT_DB,
) -> dict:
    """Validate and record an anonymous resident flag or worker mis-sort report."""
    cleaned_ward = str(ward or "").strip()[:16]
    if not cleaned_ward:
        raise ValueError("Ward is required")
    if report_type not in VALID_REPORT_TYPES:
        raise ValueError(f"Unsupported report_type: {report_type}")
    if reason not in VALID_REASONS:
        raise ValueError(f"Unsupported reason: {reason}")

    cleaned_rule = str(rule_id or "UNSPECIFIED").strip()[:32] or "UNSPECIFIED"
    cleaned_stream = str(stream or "Unknown").strip()[:24] or "Unknown"
    cleaned_note = " ".join(str(note or "").split())[:240]
    now = datetime.now(timezone.utc)
    now_iso = now.isoformat(timespec="seconds")
    bucket = now.strftime("%Y-%m-%dT%H")
    dedupe_key = hashlib.sha256(
        f"{bucket}|{cleaned_ward}|{report_type}|{cleaned_rule}|{reason}|{cleaned_note.lower()}".encode("utf-8")
    ).hexdigest()[:24]

    with _connect(db_path) as conn:
        existing = conn.execute(
            "SELECT id, status, created_at FROM feedback_reports WHERE dedupe_key = ?",
            (dedupe_key,),
        ).fetchone()
        if existing:
            return {
                "id": existing["id"],
                "status": existing["status"],
                "created_at": existing["created_at"],
                "duplicate": True,
            }
        cur = conn.execute(
            """
            INSERT INTO feedback_reports
                (created_at, ward, report_type, rule_id, stream, reason, note, status, dedupe_key, resolution_note, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'open', ?, '', ?)
            """,
            (
                now_iso,
                cleaned_ward,
                report_type,
                cleaned_rule,
                cleaned_stream,
                reason,
                cleaned_note,
                dedupe_key,
                now_iso,
            ),
        )
        conn.commit()
        return {
            "id": cur.lastrowid,
            "status": "open",
            "created_at": now_iso,
            "duplicate": False,
        }


def update_report_status(
    report_id: int,
    status: str,
    db_path: Path | str = DEFAULT_DB,
    *,
    resolution_note: str | None = None,
) -> bool:
    """Update a steward review item status and optional resolution note."""
    if status not in VALID_STATUSES:
        raise ValueError(f"Unsupported status: {status}")
    now_iso = datetime.now(timezone.utc).isoformat(timespec="seconds")
    with _connect(db_path) as conn:
        if resolution_note is None:
            cur = conn.execute(
                "UPDATE feedback_reports SET status = ?, updated_at = ? WHERE id = ?",
                (status, now_iso, int(report_id)),
            )
        else:
            cleaned = " ".join(str(resolution_note).split())[:240]
            cur = conn.execute(
                "UPDATE feedback_reports SET status = ?, resolution_note = ?, updated_at = ? WHERE id = ?",
                (status, cleaned, now_iso, int(report_id)),
            )
        conn.commit()
        return cur.rowcount > 0


def load_reports_df(db_path: Path | str = DEFAULT_DB, status: str | None = None) -> pd.DataFrame:
    """Return feedback reports as a Pandas DataFrame for the steward review queue."""
    with _connect(db_path) as conn:
        if status and status in VALID_STATUSES:
            rows = conn.execute(
                "SELECT id, created_at, ward, report_type, rule_id, stream, reason, note, status, resolution_note, updated_at "
                "FROM feedback_reports WHERE status = ? ORDER BY id DESC",
                (status,),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT id, created_at, ward, report_type, rule_id, stream, reason, note, status, resolution_note, updated_at "
                "FROM feedback_reports ORDER BY id DESC"
            ).fetchall()
    columns = [
        "id", "created_at", "ward", "report_type", "rule_id", "stream",
        "reason", "note", "status", "resolution_note", "updated_at",
    ]
    return pd.DataFrame([dict(r) for r in rows], columns=columns)


def load_reports_records(
    db_path: Path | str = DEFAULT_DB,
    status: str | None = None,
    limit: int = 50,
) -> list[dict]:
    """Return sanitized review queue records via Pandas for restricted steward rendering."""
    df = load_reports_df(db_path, status=status)
    if df.empty:
        return []
    return df.head(max(1, int(limit))).to_dict(orient="records")


def feedback_summary(db_path: Path | str = DEFAULT_DB) -> dict[str, int]:
    """Return aggregate counts for display without exposing raw user text."""
    df = load_reports_df(db_path)
    if df.empty:
        return {"total": 0, "open": 0, "reviewed": 0, "resolved": 0, "worker_missorts": 0}
    return {
        "total": int(len(df)),
        "open": int((df["status"] == "open").sum()),
        "reviewed": int((df["status"] == "reviewed").sum()),
        "resolved": int((df["status"] == "resolved").sum()),
        "worker_missorts": int((df["report_type"] == "worker_missort").sum()),
    }
