"""Verify locality selection, clipboard reveal, language changes and offline fallback."""
from playwright.sync_api import expect, sync_playwright

from guide_flow import BASE


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width in (1366, 390):
        mobile = width == 390
        page = browser.new_page(viewport={"width": width, "height": 860}, has_touch=mobile)
        page.set_default_timeout(12000)
        if mobile:
            page.route("https://esm.sh/leaflet**", lambda route: route.abort())
        page.goto(BASE + "/map")
        l = page.locator
        l('.bc-transition[data-phase="idle"]').wait_for(state="attached")
        board = l(".mp-workspace")
        expect(l("#mp-ward-list button")).to_have_count(6)
        box = board.bounding_box()
        assert 0 < box["y"] < 860 < box["y"] + box["height"]
        board.evaluate("el=>el.scrollIntoView({block:'start'})")
        expect(board).to_have_css("transform", "none")
        if mobile:
            expect(l("#mp-leaflet")).to_contain_text("offline")
        else:
            expect(l(".mp-halo[data-area='48']")).to_be_visible(timeout=12000)
            expect(l('[data-layer="street"]')).to_have_count(0)
            l('[data-layer="terrain"]').click()
            expect(l('[data-layer="terrain"]')).to_have_attribute("aria-pressed", "true")
            # Verify geographic circle shrinks when zooming out instead of covering Bhopal/India
            r_in = l(".mp-halo[data-area='48']").bounding_box()["width"]
            l(".leaflet-control-zoom-out").click()
            page.wait_for_timeout(450)
            l(".leaflet-control-zoom-out").click()
            page.wait_for_timeout(450)
            r_out = l(".mp-halo[data-area='48']").bounding_box()["width"]
            assert r_out < r_in * 0.65, f"Halo did not shrink with zoom out: {r_in} -> {r_out}"
        l('[data-loc="Shahpura"]').click()
        expect(l(".mp-cand-list button")).to_have_count(2)
        l(".mp-cand-list button").first.click()
        expect(l("#mp-advice h2")).to_have_text("Shahpura village")
        expect(l('#mp-advice a[href="/"]')).to_be_visible()
        l("#lang-toggle").click()
        expect(l("#mp-advice h2")).to_have_text("शाहपुरा गाँव")
        if mobile:
            expect(l("#mp-leaflet")).to_contain_text("नक्शा उपलब्ध नहीं")
        search = l("#mp-resolve-input")
        search.fill("कोलार")
        search.press("Enter")
        expect(l(".mp-cand-list button")).to_have_count(2)
        l(".mp-cand-list button").last.click()
        expect(l("#mp-advice h2")).to_contain_text("दानिश")
        expect(l('#mp-advice a[href="/guide"]')).to_be_visible()
        if not mobile:
            expect(l(".mp-halo")).to_have_attribute("data-area", "82")
        search.fill("अरेरा कॉलोनी")
        search.press("Enter")
        expect(l('#mp-resolve-out a[href="/"]')).to_be_visible()
        if not mobile:
            expect(l(".mp-halo")).to_have_count(1)
            expect(l(".mp-halo")).to_have_attribute("data-area", "48")
        search.fill("Indore")
        search.press("Enter")
        expect(l('#mp-resolve-out a[href="/guide"]')).to_be_visible()
        expect(l('#mp-resolve-out a[target="_blank"]')).to_be_visible()
        expect(l(".mp-halo")).to_have_count(0)
        assert l(".stMain").evaluate("el=>el.scrollWidth <= el.clientWidth + 1")
        page.close()
    browser.close()
    print("Locality map, Hindi queries and offline fallback passed")

