"""Playwright E2E check for the /sorter Multi-Item Kitchen Basket Sorter."""

from os import getenv

from playwright.sync_api import expect, sync_playwright

BASE = "http://localhost:" + getenv("BINCURSION_TEST_PORT", "3016")


def check_sorter():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport={"width": 1366, "height": 900})
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))

        page.goto(BASE + "/sorter")
        page.locator(".sr-bucket").first.wait_for(timeout=15000)
        expect(page.locator("#sr-board-title")).to_have_text("Kitchen Garbage Sorting")

        board = page.locator(".sr-clipboard-wrap")
        expect(page.locator(".sorter-page canvas")).to_have_count(0)
        expect(board).to_be_in_viewport(ratio=0.32)
        assert board.evaluate("el => new DOMMatrix(getComputedStyle(el).transform).b < -0.04")
        page.locator(".stMain").evaluate("el => el.scrollTop = 460")
        expect(board).to_have_css("transform", "none")
        page.emulate_media(reduced_motion="reduce")
        page.locator(".stMain").evaluate("el => el.scrollTop = 0")
        expect(board).to_have_css("transform", "none")
        page.emulate_media(reduced_motion="no-preference")
        page.locator('.sr-stream-pill[data-stream="all"]').press("End")
        expect(page.locator('.sr-stream-pill[data-stream="special-care"]')).to_be_focused()
        for stream in ("wet", "dry", "sanitary", "special-care"):
            page.locator(f'.sr-stream-pill[data-stream="{stream}"]').click()
            expect(page.locator(".sr-chk-row")).to_have_count(3)
        page.locator('.sr-stream-pill[data-stream="all"]').click()
        with page.expect_download() as download:
            page.locator("#sr-download-tpl").click()
        sheet = download.value.path().read_text(encoding="utf-8")
        assert "A4 portrait" in sheet and "BINCURSION" in sheet
        assert sheet.count('type="checkbox"') == 77

        # 2. Checklist: Tick & Cross (Cross expands What / How / Where fix drawer)
        first_tick = page.locator('.sr-chk-row .sr-chk-btn[data-val="tick"]').first
        first_tick.click()
        expect(first_tick).to_have_attribute("aria-pressed", "true")
        second_cross = page.locator('.sr-chk-row .sr-chk-btn[data-val="cross"]').nth(1)
        second_cross.click()
        expect(page.locator(".sr-fix-drawer")).to_be_visible()

        # 3. Click-to-open 4-bin explorer starts closed, opens on click
        expect(page.locator("#sr-bin-reveal")).to_be_hidden()
        page.locator('[data-pick-bin="wet"]').click()
        expect(page.locator("#sr-bin-reveal")).to_be_visible()

        expect(page.locator("#sr-toolbar")).to_be_visible()
        expect(page.locator(".sr-handover")).to_contain_text("unverified")

        # 4. Daily kitchen moments pop-out bins + alerts
        page.locator('[data-preset-id="delivery-night"]').click()
        expect(page.locator('.sr-bucket[data-stream="unknown"]')).to_be_visible()
        expect(page.locator(".sr-alert").first).to_be_visible()

        page.locator('[data-preset-id="home-hazards"]').click()
        expect(page.locator('.sr-bucket[data-stream="special-care"]')).to_be_visible()
        expect(page.locator('.sr-bucket[data-stream="sanitary"]')).to_be_visible()

        # 5. Custom English + Hindi basket via collapsible drawer
        page.locator("#sr-custom-drawer summary").click()
        page.locator("#sr-input").fill("Banana peel, AA battery, केले का छिलका, Pizza box")
        page.locator("#sr-submit").click()
        expect(page.locator('.sr-bucket[data-stream="wet"]')).to_be_visible()
        expect(page.locator('.sr-bucket[data-stream="special-care"]')).to_be_visible()
        expect(page.locator('.sr-bucket[data-stream="unknown"]')).to_be_visible()

        # Mobile zero-overflow check
        page.set_viewport_size({"width": 390, "height": 844})
        assert page.locator(".stMain").evaluate("el => el.scrollWidth <= el.clientWidth")

        assert not errors, errors
        browser.close()


if __name__ == "__main__":
    check_sorter()
    print("Kitchen basket sorter presets, Hindi/English batching, alerts and mobile layout passed.")
