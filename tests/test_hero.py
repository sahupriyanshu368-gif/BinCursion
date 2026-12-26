from pathlib import Path
import tomllib

from PIL import Image
from streamlit.testing.v1 import AppTest

from streamlit_app import hero_stats_html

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


def test_guide_html_uses_full_hero_bins_and_preserves_controls():
    html = (ROOT / "ui" / "guide.html").read_text(encoding="utf-8")
    assert 'class="hero-band"' in html
    assert 'class="analytics-band"' in html
    assert "{{hero_stats}}" in html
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


def test_hero_stats_reflect_verified_catalog():
    stats = hero_stats_html()
    assert "<strong>60</strong>" in stats
    for label in ("Wet", "Dry", "Sanitary", "Special care"):
        assert label in stats
    assert "Live resident search percentages activate during pilot testing." in stats


def test_app_starts_cleanly():
    app = AppTest.from_file(str(ROOT / "streamlit_app.py")).run()
    assert not app.exception
