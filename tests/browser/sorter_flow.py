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
        expect(page.locator("#sr-toolbar")).to_be_visible()
        expect(page.locator(".sr-handover")).to_contain_text("unverified")

        # Click Delivery & packaging preset (contains condition + unknown traps)
        page.locator('[data-preset-id="delivery-night"]').click()
        expect(page.locator('.sr-bucket[data-stream="unknown"]')).to_be_visible()
        expect(page.locator(".sr-alert").first).to_be_visible()

        # Click Cabinet cleanup & hazards preset (Special care + Sanitary + Unknown)
        page.locator('[data-preset-id="home-hazards"]').click()
        expect(page.locator('.sr-bucket[data-stream="special-care"]')).to_be_visible()
        expect(page.locator('.sr-bucket[data-stream="sanitary"]')).to_be_visible()

        # Enter custom mixed English + Hindi basket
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
