import json
from pathlib import Path
import tomllib

from PIL import Image
from streamlit.testing.v1 import AppTest

from streamlit_app import catalog_payload_json, hero_stats_html

ROOT = Path(__file__).parent.parent


def test_static_serving_enabled():
    config = tomllib.loads((ROOT / ".streamlit" / "config.toml").read_text(encoding="utf-8"))
    assert config["server"].get("enableStaticServing") is True


def test_bin_webp_assets_valid_and_transparent():
    bins_dir = ROOT / "static" / "bins"
    sizes = set()
    for name in ("green", "blue", "red", "black"):
        path = bins_dir / f"{name}.webp"
        assert path.exists(), f"Missing {path}"
        assert path.stat().st_size > 1000
        with Image.open(path) as img:
            assert img.format == "WEBP"
            assert img.mode == "RGBA"
            sizes.add(img.size)
    assert len(sizes) == 1


def test_home_stays_focused_and_links_to_bins_route():
    html = (ROOT / "ui" / "guide.html").read_text(encoding="utf-8")
    for marker in (
        'class="hero-band"',
        'class="analytics-band"',
        'id="collection-van"',
        'data-model-slot="van-glb-ready"',
        'id="bin-showcase"',
        'id="radial-layer"',
        'id="sc-graph"',
        'href="/bins?stream=Wet"',
        "{{hero_stats}}",
        "{{catalog_json}}",
    ):
        assert marker in html
    assert 'id="category-explorer"' not in html
    for name in ("green", "blue", "red", "black"):
        assert f"/app/static/bins/{name}.webp" in html
    assert 'data-bin="Wet"' in html and "/app/static/bins/green.webp" in html
    assert 'data-bin="Dry"' in html and "/app/static/bins/blue.webp" in html
    assert 'data-bin="Sanitary"' in html and 'alt="Red bin for sanitary waste"' in html
    assert 'data-bin="Special care"' in html and 'alt="Black bin for special care waste"' in html
    for old_marker in ('class="scene"', 'class="boat"', 'class="lake"'):
        assert old_marker not in html
    for element_id in ("wards", "confirm", "other", "search", "results", "intro", "stage-note"):
        assert f'id="{element_id}"' in html


def test_dedicated_bins_route_files_exist():
    bins_html = (ROOT / "ui" / "bins.html").read_text(encoding="utf-8")
    assert 'id="bins-switcher"' in bins_html
    assert 'id="bins-subgrid"' in bins_html
    assert 'id="bins-gallery"' in bins_html
    assert "{{catalog_json}}" in bins_html
    assert (ROOT / "ui" / "bins.css").exists()
    assert (ROOT / "ui" / "bins.js").exists()


def test_hero_stats_and_catalog_payload_reflect_all_60_rules():
    stats = hero_stats_html()
    assert "<strong>60</strong>" in stats
    for label in ("Wet", "Dry", "Sanitary", "Special care"):
        assert label in stats

    items = json.loads(catalog_payload_json())
    assert len(items) == 60
    assert all(entry["group"] for entry in items)
    wet_groups = {entry["group"] for entry in items if entry["category"] == "Wet"}
    assert "Fruit & vegetable peels" in wet_groups
    assert "Cooked leftovers & kitchen" in wet_groups


def test_app_starts_cleanly():
    app = AppTest.from_file(str(ROOT / "streamlit_app.py")).run()
    assert not app.exception
