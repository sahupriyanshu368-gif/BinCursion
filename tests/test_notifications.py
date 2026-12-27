"""Exercise the mail boundary without contacting an SMTP server."""
from unittest.mock import patch

from bincursion.notifications import RECIPIENT, notify_report


def test_notification_needs_sender_and_skips_duplicates(monkeypatch):
    monkeypatch.delenv("BINCURSION_SMTP_PASSWORD", raising=False)
    assert notify_report({"id": 1}, {}) == "manual"
    assert notify_report({"duplicate": True}, {}) == "duplicate"


def test_email_has_fixed_recipient_and_only_report_fields(monkeypatch):
    monkeypatch.setenv("BINCURSION_SMTP_USER", "sender@example.test")
    monkeypatch.setenv("BINCURSION_SMTP_PASSWORD", "test-only")
    with patch("bincursion.notifications.smtplib.SMTP_SSL") as smtp:
        client = smtp.return_value.__enter__.return_value
        event = {"note": "अनुरोध", "to": "unexpected@example.test", "query": "private"}
        assert notify_report({"id": 17}, event) == "sent"
        msg = client.send_message.call_args.args[0]
        assert msg["To"] == RECIPIENT
        assert "अनुरोध" in msg.get_content()
        assert "private" not in msg.get_content()
        smtp.side_effect = TimeoutError()
        assert notify_report({"id": 18}, event) == "manual"
