"""Phase 3 tests for category-first bilingual /bins catalog and matched item assets."""

import json
from pathlib import Path

from PIL import Image

from streamlit_app import catalog_payload_json, item_image_slug

ROOT = Path(__file__).parent.parent


def test_every_catalog_item_has_valid_webp_image_and_hinglish_aliases():
    items = json.loads(catalog_payload_json())
    assert len(items) == 169

    by_id = {entry["id"]: entry for entry in items}
    assert by_id["BC-W001"]["img"] == "/app/static/items/banana-peel.webp"
    assert by_id["BC-W002"]["img"] == "/app/static/items/orange-peel.webp"
    assert by_id["BC-W036"]["img"] == "/app/static/items/tea-leaves.webp"
    assert by_id["BC-W057"]["img"] == "/app/static/items/newspaper.webp"
    assert by_id["BC-W068"]["img"] == "/app/static/items/cardboard.webp"
    assert by_id["BC-W078"]["img"] == "/app/static/items/plastic-bottle.webp"
    assert by_id["BC-W117"]["img"] == "/app/static/items/wrapped-diaper.webp"
    assert by_id["BC-W122"]["img"] == "/app/static/items/wrapped-sanitary.webp"
    assert by_id["BC-W138"]["img"] == "/app/static/items/cfl-bulbs.webp"
    assert by_id["BC-W143"]["img"] == "/app/static/items/medicines.webp"
    assert by_id["BC-W160"]["img"] == "/app/static/items/batteries.webp"

    # Hinglish & Hindi aliases must be present for instant client-side search
    assert "kela" in by_id["BC-W001"]["aliases"]
    assert "chai patti" in by_id["BC-W036"]["aliases"]
    assert "santara" in by_id["BC-W002"]["aliases"]
    assert "akhbar" in by_id["BC-W057"]["aliases"]
    assert "बैटरी" in by_id["BC-W160"]["aliases"]

    checked_files: set[Path] = set()
    for entry in items:
        img_url = entry["img"]
        assert img_url.startswith("/app/static/items/") and img_url.endswith(".webp")
        file_path = ROOT / img_url.removeprefix("/app/")
        assert file_path.is_file() and file_path.stat().st_size > 2000, f"Missing/tiny asset {file_path}"
        if file_path not in checked_files:
            with Image.open(file_path) as im:
                assert im.format == "WEBP"
                assert im.size == (400, 300)
            checked_files.add(file_path)

    assert len(checked_files) >= 20


def test_bins_markup_supports_category_first_and_preserves_3d_controls():
    html = (ROOT / "ui" / "bins.html").read_text(encoding="utf-8")
    for marker in (
        'data-stream="none"',
        'id="bins-switcher"',
        'id="bins-pick-prompt"',
        'id="bins-studio-band" hidden',
        'id="bins-results-band" hidden',
        'id="bins-clear-cat"',
        'id="bins-search"',
        'id="bin-3d-canvas"',
        'id="lid-slider"',
        'data-lid="72"',
        'id="bins-subgrid"',
        'id="bins-gallery"',
    ):
        assert marker in html

    js = (ROOT / "ui" / "bins.js").read_text(encoding="utf-8")
    assert "Hazardous / Special care" in js
    assert "खतरनाक / विशेष देखभाल" in js
    assert "ArrowRight" in js and "ArrowLeft" in js


def test_item_image_slug_covers_all_four_streams_accurately():
    assert item_image_slug("BC-W001", "Wet", "Banana peel") == "banana-peel"
    assert item_image_slug("BC-W002", "Wet", "Orange peel") == "orange-peel"
    assert item_image_slug("BC-W036", "Wet", "Loose used tea leaves without a bag") == "tea-leaves"
    assert item_image_slug("BC-W098", "Dry", "Empty clean aluminum beverage can") == "metal-cans"
    assert item_image_slug("BC-W109", "Dry", "Empty intact clean glass jam jar") == "glass-jars"
    assert item_image_slug("BC-W134", "Special care", "Discarded small household paint can with paint residue") == "paint-pesticide"
    assert item_image_slug("BC-W153", "Special care", "Broken household mercury fever thermometer") == "sharps-medical"
