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
import tempfile
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd

DEFAULT_DB = Path(__file__).resolve().parents[1] / "data" / "feedback.db"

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
VALID_TELEMETRY_OUTCOMES = {
    "resolved",
    "unknown_unlisted",
    "unknown_contaminated",
    "condition_check",
    "other_ward",
}


def steward_passcode() -> str:
    """Leave the review queue locked until the server has a passcode."""
    return os.getenv("BINCURSION_STEWARD_CODE", "").strip()


def verify_steward_passcode(candidate: str | None) -> bool:
    """Constant-time server-side check for restricted steward queue access."""
    if not isinstance(candidate, str) or not candidate.strip():
        return False
    configured = steward_passcode()
    return bool(configured) and hmac.compare_digest(candidate.strip().encode(), configured.encode())


def _connect(db_path: Path | str = DEFAULT_DB) -> sqlite3.Connection:
    path = Path(db_path)
    try:
        path.parent.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(path)
    except (OSError, sqlite3.OperationalError):
        if db_path != DEFAULT_DB:
            raise
        fallback = Path(tempfile.gettempdir()) / "bincursion" / "feedback.db"
        fallback.parent.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(fallback)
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
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS telemetry_events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            created_at TEXT NOT NULL,
            ward TEXT NOT NULL,
            outcome TEXT NOT NULL,
            stream TEXT NOT NULL,
            catalog_version TEXT NOT NULL
        )
        """
    )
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


def record_lookup_telemetry(
    *,
    ward: str,
    outcome: str,
    stream: str = "Unknown",
    catalog_version: str = "ward48-v2",
    db_path: Path | str = DEFAULT_DB,
) -> dict:
    """Record a strictly privacy-safe aggregate lookup outcome (zero raw user queries)."""
    if outcome not in VALID_TELEMETRY_OUTCOMES:
        raise ValueError(f"Unsupported telemetry outcome: {outcome}")
    cleaned_ward = str(ward or "48").strip()[:16] or "48"
    cleaned_stream = str(stream or "Unknown").strip()[:24] or "Unknown"
    cleaned_ver = str(catalog_version or "ward48-v2").strip()[:32] or "ward48-v2"
    now_iso = datetime.now(timezone.utc).isoformat(timespec="seconds")
    with _connect(db_path) as conn:
        cur = conn.execute(
            """
            INSERT INTO telemetry_events (created_at, ward, outcome, stream, catalog_version)
            VALUES (?, ?, ?, ?, ?)
            """,
            (now_iso, cleaned_ward, outcome, cleaned_stream, cleaned_ver),
        )
        conn.commit()
        return {"id": cur.lastrowid, "outcome": outcome, "stream": cleaned_stream}


def telemetry_summary(db_path: Path | str = DEFAULT_DB) -> dict:
    """Return aggregate lookup safety and stream telemetry without exposing raw queries."""
    with _connect(db_path) as conn:
        rows = conn.execute(
            "SELECT outcome, stream, catalog_version FROM telemetry_events"
        ).fetchall()
    if not rows:
        return {
            "total_lookups": 0,
            "resolved": 0,
            "unknown_safe": 0,
            "condition_checks": 0,
            "other_ward": 0,
            "safe_unknown_pct": 0,
            "by_stream": {"Wet": 0, "Dry": 0, "Sanitary": 0, "Special care": 0, "Unknown": 0},
        }
    total = len(rows)
    resolved = sum(1 for r in rows if r["outcome"] == "resolved")
    unknown_safe = sum(1 for r in rows if r["outcome"] in {"unknown_unlisted", "unknown_contaminated"})
    condition_checks = sum(1 for r in rows if r["outcome"] == "condition_check")
    other_ward = sum(1 for r in rows if r["outcome"] == "other_ward")
    by_stream = {"Wet": 0, "Dry": 0, "Sanitary": 0, "Special care": 0, "Unknown": 0}
    for r in rows:
        st_name = r["stream"] if r["stream"] in by_stream else "Unknown"
        by_stream[st_name] += 1
    return {
        "total_lookups": total,
        "resolved": resolved,
        "unknown_safe": unknown_safe,
        "condition_checks": condition_checks,
        "other_ward": other_ward,
        "safe_unknown_pct": round(100 * unknown_safe / total) if total else 0,
        "by_stream": by_stream,
    }
