"""Phase 3 Chromium E2E test for category-first bilingual /bins studio."""

from playwright.sync_api import expect, sync_playwright

from guide_flow import BASE


def check_images_loaded(page):
    broken = page.evaluate("""() => {
        const imgs = Array.from(document.querySelectorAll('#bins-gallery img'));
        return imgs
            .filter(img => !img.complete || img.naturalWidth === 0)
            .map(img => ({ src: img.src, alt: img.alt }));
    }""")
    assert not broken, f"Broken item images: {broken}"


def run_bins_flow():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--enable-unsafe-swiftshader"])

        # 1. Desktop: category-first landing on /bins (no open all-items dump)
        page = browser.new_page(viewport={"width": 1366, "height": 900})
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto(BASE + "/bins")
        page.locator('.bc-transition[data-phase="idle"]').wait_for(state="attached", timeout=15000)

        expect(page.locator("#bins-switcher .bin-switch-btn")).to_have_count(4)
        expect(page.locator("#bins-switcher")).to_contain_text("Wet")
        expect(page.locator("#bins-switcher")).to_contain_text("Dry")
        expect(page.locator("#bins-switcher")).to_contain_text("Sanitary")
        expect(page.locator("#bins-switcher")).to_contain_text("Hazardous / Special care")
        expect(page.locator("#bins-pick-prompt")).to_be_visible()
        expect(page.locator("#bins-studio-band")).to_be_hidden()
        expect(page.locator("#bins-results-band")).to_be_hidden()
        expect(page.locator("#bins-gallery .studio-item")).to_have_count(0)

        # 2. Keyboard navigation across the 4 category choices -> open Wet
        wet_tab = page.locator('#bins-switcher [data-stream="Wet"]')
        dry_tab = page.locator('#bins-switcher [data-stream="Dry"]')
        wet_tab.focus()
        wet_tab.press("ArrowRight")
        expect(dry_tab).to_be_focused()
        dry_tab.press("ArrowLeft")
        expect(wet_tab).to_be_focused()
        wet_tab.press("Enter")

        expect(page.locator("#bins-studio-band")).to_be_visible()
        expect(page.locator("#bins-results-band")).to_be_visible()
        expect(page.locator("#bins-pick-prompt")).to_be_hidden()
        page.locator(".studio-viewport.webgl-ready").wait_for(timeout=15000)
        expect(page.locator('#bins-gallery .studio-item[data-stream="Wet"]')).to_have_count(56)
        expect(page.locator('#bins-gallery .studio-item:not([data-stream="Wet"])')).to_have_count(0)

        # Verify banana peel, orange peel & tea leaves images load cleanly
        for rid, stem in [("BC-W001", "banana-peel.webp"), ("BC-W002", "orange-peel.webp"), ("BC-W036", "tea-leaves.webp")]:
            img = page.locator(f'.studio-item[data-photo-slot="{rid}"] img')
            img.scroll_into_view_if_needed()
            expect(img).to_be_visible()
            expect(img).to_have_attribute("src", f"/app/static/items/{stem}")
            assert img.evaluate("el => el.complete && el.naturalWidth > 0"), f"Image failed: {rid}"

        # 3. Live 3D lid controls & subgroup filtering
        page.locator('[data-lid="72"]').click()
        expect(page.locator("#lid-deg")).to_have_text("72°")
        page.locator("#bin-3d-canvas").click()
        expect(page.locator("#lid-deg")).to_have_text("0°")

        page.locator('#bins-subgrid [data-group="Tea, coffee & flowers"]').click()
        expect(page.locator("#bins-gallery .studio-item")).to_have_count(5)
        check_images_loaded(page)

        # 4. Clear category -> back to 4 choices with no open dump
        page.locator("#bins-clear-cat").click()
        expect(page.locator("#bins-studio-band")).to_be_hidden()
        expect(page.locator("#bins-results-band")).to_be_hidden()
        expect(page.locator("#bins-pick-prompt")).to_be_visible()

        # 5. Hinglish, Hindi & English search across all 4 bins
        search = page.locator("#bins-search")
        search.fill("chai patti")
        expect(page.locator("#bins-results-band")).to_be_visible()
        expect(page.locator('.studio-item[data-photo-slot="BC-W036"]')).to_be_visible()
        check_images_loaded(page)

        search.fill("santre ka chilka")
        expect(page.locator('.studio-item[data-photo-slot="BC-W002"]')).to_be_visible()
        check_images_loaded(page)

        search.fill("बैटरी")
        expect(page.locator('.studio-item[data-photo-slot="BC-W160"]')).to_be_visible()
        expect(page.locator('.studio-item[data-stream="Special care"]').first).to_be_visible()
        check_images_loaded(page)

        page.locator("#bins-search-clear").click()
        expect(page.locator("#bins-results-band")).to_be_hidden()
        expect(page.locator("#bins-pick-prompt")).to_be_visible()

        # 6. Check every remaining category (Dry, Sanitary, Special care) + Hindi toggle
        for stream, expected_count in [("Dry", 60), ("Sanitary", 14), ("Special care", 39)]:
            page.locator(f'#bins-switcher [data-stream="{stream}"]').click()
            expect(page.locator(f'#bins-gallery .studio-item[data-stream="{stream}"]')).to_have_count(expected_count)
            expect(page.locator(f'#bins-gallery .studio-item:not([data-stream="{stream}"])')).to_have_count(0)
            first_img = page.locator("#bins-gallery .studio-item img").first
            first_img.scroll_into_view_if_needed()
            assert first_img.evaluate("el => el.complete && el.naturalWidth > 0")

        page.locator("#lang-toggle").click()
        expect(page.locator("#bins-switcher")).to_contain_text("गीला कचरा")
        expect(page.locator("#bins-switcher")).to_contain_text("खतरनाक / विशेष देखभाल")
        expect(page.locator("#bins-heading")).to_contain_text("खतरनाक / विशेष देखभाल")
        page.locator("#lang-toggle").click()

        # 7. Deep link from Home (/bins?stream=Special%20care) opens directly
        page.goto(BASE + "/bins?stream=Special%20care")
        page.locator('.bc-transition[data-phase="idle"]').wait_for(state="attached", timeout=15000)
        expect(page.locator("#bins-studio-band")).to_be_visible()
        expect(page.locator('#bins-switcher [data-stream="Special care"]')).to_have_attribute("aria-selected", "true")
        expect(page.locator('#bins-gallery .studio-item[data-stream="Special care"]')).to_have_count(39)
        assert not errors, errors
        page.close()

        # 8. Mobile 390px check (category-first + tap category + 0 horizontal overflow)
        mobile = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True)
        m_errors = []
        mobile.on("pageerror", lambda err: m_errors.append(str(err)))
        mobile.goto(BASE + "/bins")
        mobile.locator('.bc-transition[data-phase="idle"]').wait_for(state="attached", timeout=15000)
        expect(mobile.locator("#bins-pick-prompt")).to_be_visible()
        assert mobile.locator(".stMain").evaluate("el => el.scrollWidth <= el.clientWidth + 1")
        mobile.locator('#bins-switcher [data-stream="Wet"]').tap()
        expect(mobile.locator("#bins-studio-band")).to_be_visible()
        expect(mobile.locator('.studio-item[data-photo-slot="BC-W001"] img')).to_be_visible()
        assert mobile.locator(".stMain").evaluate("el => el.scrollWidth <= el.clientWidth + 1")
        assert not m_errors, m_errors
        mobile.close()

        browser.close()
    print("Phase 3 /bins desktop, mobile, keyboard, Hinglish/Hindi search and images passed.")


if __name__ == "__main__":
    run_bins_flow()
