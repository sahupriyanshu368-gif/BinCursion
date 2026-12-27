from pathlib import Path

from bincursion.civic_data import (
    ARTICLES,
    BHOPAL_WARDS,
    COMPETITOR_GAPS,
    GOVERNMENT_SCHEMES,
    SWACHH_SURVEKSHAN,
    civic_payload,
)

ROOT = Path(__file__).parent.parent


def test_swachh_survekshan_has_ten_years_states_streaks_and_bhopal():
    expected_years = {"2025-26", "2024-25", "2023", "2022", "2021", "2020", "2019", "2018", "2017", "2016"}
    assert set(SWACHH_SURVEKSHAN) == expected_years
    cities_dir = ROOT / "static" / "cities"
    for year, data in SWACHH_SURVEKSHAN.items():
        assert len(data["entries"]) == 10, f"{year} must have 10 ranked entries"
        assert data["source_url"].startswith("https://")
        bhopal = [entry["rank"] for entry in data["entries"] if entry.get("bhopal")]
        assert bhopal == [data["bhopal_rank"]], year
        for entry in data["entries"]:
            sat = cities_dir / f"{entry['slug']}.webp"
            assert sat.exists() and sat.stat().st_size > 10_000, f"Missing satellite map {sat}"

    payload = civic_payload()
    assert len(payload["states"]) >= 35
    assert len(payload["streaks"]) >= 5
    mh = next(s for s in payload["states"] if s["state"] == "Maharashtra")
    assert len(mh["top_cities"]) == 10
    assert all(len(s["top_cities"]) >= 5 for s in payload["states"]), "Every state/UT must list at least Top 5 cities"
    india_svg = (ROOT / "ui" / "india_map.svg").read_text(encoding="utf-8")
    assert 'data-state="Jammu and Kashmir"' in india_svg
    assert 'data-state="Ladakh"' in india_svg
    assert 'data-state="Madhya Pradesh"' in india_svg
    assert 'data-state="Maharashtra"' in india_svg


def test_government_schemes_have_official_sources_and_actions():
    assert len(GOVERNMENT_SCHEMES) == 4
    codes = {s["code"] for s in GOVERNMENT_SCHEMES}
    assert {"SWM Rules, 2026", "SBM-U 2.0", "Battery Rules, 2022", "E-Waste Rules, 2022"} == codes
    for scheme in GOVERNMENT_SCHEMES:
        assert scheme["source_url"].startswith("https://")
        assert len(scheme["resident_actions"]) >= 3


def test_bhopal_wards_keep_handover_unverified_and_mark_ward_48_active():
    assert len(BHOPAL_WARDS) == 6
    active = [w for w in BHOPAL_WARDS if w["status"] == "Active pilot"]
    assert len(active) == 1 and active[0]["ward"] == "48"
    assert active[0]["rules_verified"] == 169
    assert all(w["handover_status"] == "Unverified" for w in BHOPAL_WARDS)


def test_articles_and_competitor_gap_audit_complete():
    assert len(ARTICLES) == 6
    for art in ARTICLES:
        assert art["source_url"].startswith("https://")
        assert len(art["takeaways"]) >= 3
    assert len(COMPETITOR_GAPS) >= 10
    assert {"rankings", "survey_years", "states", "streaks", "schemes", "wards", "articles", "competitors"} <= set(civic_payload())


def test_bins_3d_studio_and_rankings_assets_exist():
    bins_html = (ROOT / "ui" / "bins.html").read_text(encoding="utf-8")
    assert 'id="bin-3d-canvas"' in bins_html
    assert 'id="lid-slider"' in bins_html
    assert 'data-lid="72"' in bins_html
    assert 'id="bins-search"' in bins_html

    rk_html = (ROOT / "ui" / "rankings.html").read_text(encoding="utf-8")
    assert 'id="rk-list"' in rk_html
    assert "{{civic_json}}" in rk_html
    assert (ROOT / "ui" / "rankings.css").exists()
    assert (ROOT / "ui" / "rankings.js").exists()


def test_map_schemes_and_guide_page_assets_exist():
    for name, marker in (
        ("map", 'id="mp-leaflet"'),
        ("schemes", 'id="fb-form"'),
        ("field_guide", 'id="fg-reader"'),
    ):
        html = (ROOT / "ui" / f"{name}.html").read_text(encoding="utf-8")
        assert marker in html
        assert (ROOT / "ui" / f"{name}.css").exists()
        assert (ROOT / "ui" / f"{name}.js").exists()

    nav = (ROOT / "ui" / "navbar.html").read_text(encoding="utf-8")
    for route in ('href="/"', 'href="/bins"', 'href="/rankings"', 'href="/map"', 'href="/schemes"', 'href="/guide"'):
        assert route in nav


def test_map_no_street_geographic_halo_transitions_and_routine_redesign():
    map_html = (ROOT / "ui" / "map.html").read_text(encoding="utf-8")
    map_js = (ROOT / "ui" / "map.js").read_text(encoding="utf-8")
    guide_html = (ROOT / "ui" / "guide.html").read_text(encoding="utf-8")
    assert 'data-layer="street"' not in map_html
    assert 'data-layer="street"' not in guide_html
    assert "L.circle(" in map_js
    assert "L.divIcon" not in map_js

    trans_js = (ROOT / "ui" / "transition.js").read_text(encoding="utf-8")
    assert "prefers-reduced-motion" not in trans_js

    routine_html = (ROOT / "ui" / "routine.html").read_text(encoding="utf-8")
    for marker in ('data-role-tab="student"', 'data-role-tab="family"', 'data-cadence="daily"', 'id="rt-hygiene"'):
        assert marker in routine_html
    for art in ("morning-tiffin.webp", "after-meal.webp", "study-desk.webp", "bin-wash.webp"):
        assert (ROOT / "static" / "routine" / art).is_file()
