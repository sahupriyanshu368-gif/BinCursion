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


def test_bin_webp_and_glb_assets_exist():
    bins_dir = ROOT / "static" / "bins"
    models_dir = ROOT / "static" / "models"
    sizes = set()
    for name in ("green", "blue", "red", "black"):
        webp = bins_dir / f"{name}.webp"
        glb = models_dir / f"{name}.glb"
        assert webp.exists() and webp.stat().st_size > 1000
        assert glb.exists() and glb.stat().st_size > 100_000
        with Image.open(webp) as img:
            assert img.format == "WEBP"
            assert img.mode == "RGBA"
            sizes.add(img.size)
    assert len(sizes) == 1


def test_infirals_hero_splash_and_clean_components_link():
    html = (ROOT / "ui" / "guide.html").read_text(encoding="utf-8")
    for marker in (
        'class="live-eyebrow"',
        'class="stroke-word"',
        'class="xskill-cta"',
        "EXPLORE 3D BINS",
        'id="collection-van"',
        'id="bin-showcase"',
        'id="home-rankings"',
        'id="home-map-preview"',
        'href="/bins?stream=Wet"',
    ):
        assert marker in html
    assert 'id="category-explorer"' not in html

    preview = (ROOT / "ui" / "preview.html").read_text(encoding="utf-8")
    assert 'target="_blank"' in preview
    assert "View as guest" not in preview
    assert "View as account" not in preview

    assert (ROOT / "ui" / "transition.css").exists()
    assert (ROOT / "ui" / "transition.js").exists()


def test_dedicated_bins_route_files_exist():
    bins_html = (ROOT / "ui" / "bins.html").read_text(encoding="utf-8")
    assert 'id="bins-switcher"' in bins_html
    assert 'id="bins-subgrid"' in bins_html
    assert 'id="bins-gallery"' in bins_html
    assert (ROOT / "ui" / "bins.css").exists()
    assert (ROOT / "ui" / "bins.js").exists()


def test_hero_stats_and_catalog_payload_reflect_all_60_rules():
    stats = hero_stats_html()
    assert "<strong>60</strong>" in stats
    items = json.loads(catalog_payload_json())
    assert len(items) == 60
    assert all(entry["group"] for entry in items)


def test_app_starts_cleanly():
    app = AppTest.from_file(str(ROOT / "streamlit_app.py")).run()
    assert not app.exception
