import json
from pathlib import Path
import tomllib

from PIL import Image
from streamlit.testing.v1 import AppTest

from streamlit_app import _sync_runtime_secrets, catalog_payload_json, hero_stats_html

ROOT = Path(__file__).parent.parent


def test_static_serving_enabled(monkeypatch):
    config = tomllib.loads((ROOT / ".streamlit" / "config.toml").read_text(encoding="utf-8"))
    assert config["server"].get("enableStaticServing") is True
    assert config["server"].get("headless") is True
    assert "port" not in config["server"]
    for key in ("BINCURSION_STEWARD_CODE", "BINCURSION_SMTP_HOST", "BINCURSION_SMTP_USER", "BINCURSION_SMTP_PASSWORD"):
        monkeypatch.delenv(key, raising=False)
    _sync_runtime_secrets()


def test_static_fallbacks_for_all_four_bins():
    bins_dir = ROOT / "static" / "bins"
    sizes = set()
    for name in ("green", "blue", "red", "black"):
        webp = bins_dir / f"{name}.webp"
        assert webp.exists() and webp.stat().st_size > 1000
        with Image.open(webp) as img:
            assert img.format == "WEBP"
            assert img.mode == "RGBA"
            sizes.add(img.size)
    assert len(sizes) == 1


def test_interactive_hero_splash_and_clean_components_link():
    html = (ROOT / "ui" / "guide.html").read_text(encoding="utf-8")
    for marker in (
        'class="hero-eyebrow"',
        'id="bin-cloud"',
        'class="bin-shelf"',
        'class="stroke-word"',
        'role="search"',
        "Explore 3D bins",
        'id="collection-van"',
        'id="bin-showcase"',
        'id="home-rankings"',
        'id="home-map-preview"',
        'id="capabilities-strip"',
        'href="/bins?stream=Wet"',
    ):
        assert marker in html
    assert 'id="category-explorer"' not in html
    assert 'id="sorting-quiz"' not in html

    preview = (ROOT / "ui" / "preview.html").read_text(encoding="utf-8")
    assert 'target="_blank"' in preview
    assert "View as guest" not in preview
    assert "View as account" not in preview

    assert (ROOT / "ui" / "transition.css").exists()
    assert (ROOT / "ui" / "transition.js").exists()
    assert (ROOT / "ui" / "not_found.html").exists()
    assert (ROOT / "ui" / "sorter.html").exists()
    assert (ROOT / "ui" / "sorter.css").exists()
    assert (ROOT / "ui" / "sorter.js").exists()
    assert (ROOT / "ui" / "journey.html").exists()
    assert (ROOT / "ui" / "quiz.html").exists()
    assert 'href="/sorter"' in html
    assert 'href="/journey"' in html
    assert 'href="/quiz"' in html
    assert 'id="hero-toggle-banter"' in html


def test_dedicated_bins_route_files_exist():
    bins_html = (ROOT / "ui" / "bins.html").read_text(encoding="utf-8")
    assert 'id="bins-switcher"' in bins_html
    assert 'id="bins-subgrid"' in bins_html
    assert 'id="bins-gallery"' in bins_html
    assert (ROOT / "ui" / "bins.css").exists()
    assert (ROOT / "ui" / "bins.js").exists()


def test_hero_stats_and_catalog_payload_reflect_all_169_rules():
    stats = hero_stats_html()
    assert "<strong>169</strong>" in stats
    assert 'class="coverage-radar-svg"' in stats
    assert 'class="radar-area-alias"' in stats
    assert "sub-bar-list" not in stats
    assert "coverage-row" not in stats
    assert stats.count('class="setup-step"') == 4
    items = json.loads(catalog_payload_json())
    for stream in ("Wet", "Dry", "Sanitary", "Special care"):
        key = stream.lower().replace(" ", "-")
        assert f'data-setup="{key}"' in stats
        assert f'data-jump-stream="{stream}"' in stats
        assert f"/app/static/home/{key}.webp" in stats
        assert (ROOT / "static" / "home" / f"{key}.webp").is_file()
    assert len(items) == 169
    assert all(entry["group"] for entry in items)
    by_id = {entry["id"]: entry for entry in items}
    assert by_id["BC-W080"]["group"] == "Plastics & packaging"
    assert by_id["BC-W091"]["group"] == "Plastics & packaging"
    assert by_id["BC-W103"]["group"] == "Glass & metal"
    assert by_id["BC-W139"]["group"] == "Bulbs & tubes"
    assert by_id["BC-W162"]["group"] == "Batteries"


def test_bilingual_ui_telemetry_and_visual_quiz_markup():
    navbar_html = (ROOT / "ui" / "navbar.html").read_text(encoding="utf-8")
    ward_html = (ROOT / "ui" / "ward.html").read_text(encoding="utf-8")
    guide_html = (ROOT / "ui" / "guide.html").read_text(encoding="utf-8")
    quiz_html = (ROOT / "ui" / "quiz.html").read_text(encoding="utf-8")
    quiz_js = (ROOT / "ui" / "quiz.js").read_text(encoding="utf-8")
    schemes_html = (ROOT / "ui" / "schemes.html").read_text(encoding="utf-8")

    assert 'id="lang-toggle"' in navbar_html
    assert 'id="nav-explore"' in navbar_html
    assert 'id="nav-tools"' in navbar_html
    assert 'id="nav-bhopal"' in navbar_html
    for route in ("quiz", "map"):
        assert f'class="nav-top-link" href="/{route}"' in navbar_html
        assert f'class="mega-item" href="/{route}"' not in navbar_html
    assert "Choose your locality" in ward_html
    assert "Choose your ward" not in ward_html
    assert 'id="locality-select"' in ward_html
    assert 'data-loc-tab="maps"' in ward_html
    assert 'class="bin-lbl-text"' in guide_html
    assert 'data-hi="गीला कचरा"' in guide_html
    assert 'id="quiz-modes"' in quiz_html
    assert 'qz-bin-grid' in quiz_js
    assert 'id="st-telemetry"' in schemes_html
    assert 'id="readiness-audit"' in schemes_html
    assert "Kalam" in (ROOT / "ui" / "fonts.css").read_text(encoding="utf-8")
    assert (ROOT / "ui" / "toast.js").exists() and (ROOT / "ui" / "toast.css").exists()


def test_app_starts_cleanly():
    app = AppTest.from_file(str(ROOT / "streamlit_app.py")).run()
    assert not app.exception
