"""Playwright E2E check for the /sorter Multi-Item Kitchen Basket Sorter."""

from os import getenv

from playwright.sync_api import expect, sync_playwright

BASE = "http://localhost:" + getenv("BINCURSION_TEST_PORT", "3016")


def check_sorter():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(
            viewport={"width": 1366, "height": 900},
            permissions=["clipboard-read", "clipboard-write"],
        )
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

        # Tips, dialogs and the bin guide must never expand the document.
        def dimensions():
            return page.locator(".sorter-page").evaluate(
                "el => [el.scrollHeight, el.offsetWidth, el.querySelector('#sr-output').offsetTop]"
            )

        before = dimensions()
        item = page.locator(".sr-entry").first
        item.hover()
        expect(page.locator("#sr-tip")).to_be_visible()
        assert dimensions() == before
        page.keyboard.press("Escape")
        expect(page.locator("#sr-tip")).to_be_hidden()
        expect(page.locator(".sr-pop-bin .sr-bin-img")).to_have_count(2)
        assert page.locator(".sr-pop-bin .sr-bin-img").first.bounding_box()["width"] > 180
        expect(page.locator(".sr-bin-pick .sr-sticker")).to_have_count(4)
        # 3. Click-to-open 4-bin explorer starts closed, opens on click
        expect(page.locator("#sr-bin-reveal")).to_be_hidden()
        page.locator('[data-pick-bin="wet"]').click()
        expect(page.locator("#sr-bin-reveal")).to_be_visible()
        assert dimensions() == before
        for stream in ("Dry", "Sanitary", "Special care", "Wet"):
            page.locator(".sr-next").click()
            expect(page.locator("#sr-bin-name")).to_have_text(stream)
        page.keyboard.press("Escape")
        expect(page.locator("#sr-bin-reveal")).to_be_hidden()

        expect(page.locator("#sr-toolbar")).to_be_visible()
        expect(page.locator(".sr-handover")).to_contain_text("unverified")

        # 4. Daily kitchen moments pop-out bins + alerts
        page.locator('[data-preset-id="delivery-night"]').click()
        expect(page.locator('.sr-bucket[data-stream="unknown"]')).to_be_visible()
        expect(page.locator(".sr-alert").first).to_be_visible()

        page.locator('[data-preset-id="home-hazards"]').click()
        expect(page.locator('.sr-bucket[data-stream="special-care"]')).to_be_visible()
        expect(page.locator('.sr-bucket[data-stream="sanitary"]')).to_be_visible()

        # 5. Custom list does not displace the two sections.
        before = dimensions()
        page.locator("#sr-edit").click()
        expect(page.locator("#sr-custom")).to_be_visible()
        assert dimensions() == before
        page.locator("#sr-suggestions button").first.click()
        expect(page.locator("#sr-input")).to_have_value("Banana peel")
        page.locator("#sr-clear").click()
        expect(page.locator("#sr-submit")).to_be_disabled()
        page.locator("#sr-input").fill(", ".join(f"item {i}" for i in range(26)))
        expect(page.locator("#sr-submit")).to_be_disabled()
        page.locator("#sr-input").fill("Banana peel, AA battery, केले का छिलका, Pizza box")
        page.locator("#sr-submit").click()
        expect(page.locator('.sr-bucket[data-stream="wet"]')).to_be_visible()
        expect(page.locator('.sr-bucket[data-stream="special-care"]')).to_be_visible()
        expect(page.locator('.sr-bucket[data-stream="unknown"]')).to_be_visible()

        expect(page.locator("#sr-custom")).to_be_hidden()
        page.locator('[data-preset-id="morning-chai"]').click()
        expect(page.locator(".sr-bucket[data-stream=dry]")).to_be_visible()
        page.locator("#lang-toggle").click()
        expect(page.locator("#sr-presets")).to_contain_text("सुबह की चाय")
        expect(page.locator("#sr-buckets")).to_contain_text("केले का छिलका")
        expect(page.locator("#sr-alerts")).to_contain_text("निथार")
        expect(page.locator("#sr-bin-lineup")).to_contain_text("काला डिब्बा")
        toast = page.locator(".bc-toast").last
        expect(toast).to_contain_text("हिंदी")
        nav = page.locator(".topbar").bounding_box()
        box = toast.bounding_box()
        assert box["y"] >= nav["y"] + nav["height"] and box["x"] > 900
        toast.locator("button").click()
        page.locator("#sr-copy").click()
        expect(page.locator('.bc-toast[data-type="success"]')).to_contain_text("कॉपी")
        assert "केले का छिलका" in page.evaluate("navigator.clipboard.readText()")

        # Mobile zero-overflow check
        page.set_viewport_size({"width": 390, "height": 844})
        assert page.locator(".stMain").evaluate("el => el.scrollWidth <= el.clientWidth")

        page.locator("#sr-edit").click()
        expect(page.locator("#sr-input")).to_have_value("Banana peel, AA battery, केले का छिलका, Pizza box")
        expect(page.locator("#sr-custom")).to_contain_text("अपनी सूची")
        page.keyboard.press("Escape")
        assert not errors, errors
        browser.close()


if __name__ == "__main__":
    check_sorter()
    print("Kitchen basket sorter presets, Hindi/English batching, alerts and mobile layout passed.")
