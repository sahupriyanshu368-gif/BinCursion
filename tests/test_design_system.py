from pathlib import Path

from bincursion.design_system import (
    BUTTON_SPECIMENS,
    COLOR_TOKENS,
    ROUTE_DIRECTORY,
    SIDEBAR_SECTIONS,
    SURFACE_BACKGROUNDS,
    TYPOGRAPHY_SPECIMENS,
    design_system_payload,
)

ROOT = Path(__file__).resolve().parents[1]


def test_design_system_sections_and_unique_ids():
    assert len(SIDEBAR_SECTIONS) == 9
    assert [s["num"] for s in SIDEBAR_SECTIONS] == ["01", "02", "03", "04", "05", "06", "07", "08", "09"]
    all_ids = [
        *[x["id"] for x in COLOR_TOKENS],
        *[x["id"] for x in TYPOGRAPHY_SPECIMENS],
        *[x["id"] for x in SURFACE_BACKGROUNDS],
        *[x["id"] for x in BUTTON_SPECIMENS],
        *[x["id"] for x in ROUTE_DIRECTORY],
    ]
    assert len(all_ids) == len(set(all_ids))


def test_design_system_covers_all_four_streams_and_seven_routes():
    payload = design_system_payload()
    stream_tokens = {c["token"] for c in payload["colors"] if c["group"] == "stream"}
    assert stream_tokens == {"--stream-wet", "--stream-dry", "--stream-sanitary", "--stream-special"}
    paths = {r["path"] for r in payload["routes"]}
    assert paths == {"/", "/bins", "/rankings", "/map", "/schemes", "/articles", "/component"}


def test_global_tokens_css_and_component_studio_markup():
    tokens_css = (ROOT / "ui" / "tokens.css").read_text(encoding="utf-8")
    for token in (
        "--bg:", "--red:", "--ink:", "--stream-wet:", "--stream-dry:",
        "--stream-sanitary:", "--stream-special:", "--container:", "--radius-card:", "--shadow-card:",
    ):
        assert token in tokens_css

    comp_html = (ROOT / "ui" / "components.html").read_text(encoding="utf-8")
    comp_css = (ROOT / "ui" / "components.css").read_text(encoding="utf-8")
    assert 'class="ds-topbar"' in comp_html
    assert 'class="ds-sidebar"' in comp_html
    assert 'id="ds-filter"' in comp_html
    assert 'id="ds-playground"' in comp_html
    assert 'class="sticky-card' in comp_html
    assert "scroll-target-group: auto" in comp_css
    assert ":is(:target-current, .target-current)" in comp_css

    app_py = (ROOT / "streamlit_app.py").read_text(encoding="utf-8")
    assert '"tokens.css"' in app_py
    assert 'if name == "components":' in app_py
