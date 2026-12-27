"""Tests for the bilingual EN/HI UI registry and Ward 48 telemetry."""

from bincursion.feedback import record_lookup_telemetry, telemetry_summary
from bincursion.i18n import STREAM_BILINGUAL, UI_TRANSLATIONS, i18n_payload, translate


def test_i18n_covers_both_languages_for_every_key():
    en_keys = set(UI_TRANSLATIONS["en"].keys())
    hi_keys = set(UI_TRANSLATIONS["hi"].keys())
    assert en_keys == hi_keys
    assert len(en_keys) >= 120
    assert UI_TRANSLATIONS["en"]["loc.title"] == "Choose your locality"
    assert UI_TRANSLATIONS["hi"]["loc.title"] == "अपना इलाका चुनें"
    for key in en_keys:
        assert UI_TRANSLATIONS["en"][key].strip()
        assert UI_TRANSLATIONS["hi"][key].strip()


def test_stream_bilingual_covers_all_four_bins_plus_unknown():
    for stream in ("Wet", "Dry", "Sanitary", "Special care", "Unknown"):
        assert stream in STREAM_BILINGUAL
        assert STREAM_BILINGUAL[stream]["en"]
        assert STREAM_BILINGUAL[stream]["hi"]


def test_translate_and_payload_fallbacks():
    assert translate("hero.search_btn", "hi") == "खोजें"
    assert translate("hero.search_btn", "en") == "Search"
    assert translate("hero.search_btn", "fr") == "Search"
    payload = i18n_payload()
    assert payload["default_lang"] == "en"
    assert "en" in payload["supported"] and "hi" in payload["supported"]


def test_privacy_safe_telemetry_roundtrip(tmp_path):
    db = tmp_path / "telemetry.db"
    assert telemetry_summary(db)["total_lookups"] == 0
    record_lookup_telemetry(ward="48", outcome="resolved", stream="Wet", db_path=db)
    record_lookup_telemetry(ward="48", outcome="resolved", stream="Special care", db_path=db)
    record_lookup_telemetry(ward="48", outcome="unknown_contaminated", stream="Unknown", db_path=db)
    record_lookup_telemetry(ward="48", outcome="condition_check", stream="Unknown", db_path=db)

    summary = telemetry_summary(db)
    assert summary["total_lookups"] == 4
    assert summary["resolved"] == 2
    assert summary["unknown_safe"] == 1
    assert summary["condition_checks"] == 1
    assert summary["safe_unknown_pct"] == 25
    assert summary["by_stream"]["Wet"] == 1
    assert summary["by_stream"]["Special care"] == 1
