"""Optional fixed-recipient notifications for explicitly submitted feedback."""

from email.message import EmailMessage
import os
import smtplib
import ssl

RECIPIENT = "sahupriyanshu368@gmail.com"


def notify_report(record, event):
    """Use an authenticated TLS sender. The SQLite report remains authoritative."""
    if record.get("duplicate"):
        return "duplicate"
    user = os.getenv("BINCURSION_SMTP_USER", "").strip()
    password = os.getenv("BINCURSION_SMTP_PASSWORD", "")
    if not user or not password:
        return "manual"
    message = EmailMessage()
    message["To"] = RECIPIENT
    message["From"] = user
    message["Subject"] = f"BinCursion report #{record['id']}"
    message.set_content("\n".join(
        f"{key} = {str(event.get(key, ''))[:240]}"
        for key in ("ward", "report_type", "stream", "reason", "rule_id", "note")
    ))
    try:
        host = os.getenv("BINCURSION_SMTP_HOST", "smtp.gmail.com")
        with smtplib.SMTP_SSL(host, 465, context=ssl.create_default_context(), timeout=5) as smtp:
            smtp.login(user, password)
            smtp.send_message(message)
    except (OSError, smtplib.SMTPException):
        return "manual"
    return "sent"
