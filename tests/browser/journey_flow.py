"""Playwright E2E check for /journey (Bhopal Lifecycle & Contamination Simulator) and /quiz."""

from os import getenv

from playwright.sync_api import expect, sync_playwright

BASE = "http://localhost:" + getenv("BINCURSION_TEST_PORT", "3016")


def check_journey_and_quiz():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport={"width": 1366, "height": 900})
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))

        # 1. /journey stream lifecycle & contamination simulator
        page.goto(BASE + "/journey")
        page.locator(".jn-step").first.wait_for(timeout=15000)
        expect(page.locator(".jn-step")).to_have_count(3)
        page.locator('.jn-tab[data-stream="special-care"]').click()
        expect(page.locator(".jn-banner")).to_contain_text("Battery Rules")
        page.locator('[data-scenario="greasy-pizza-in-dry"]').click()
        expect(page.locator(".jn-impact-card")).to_contain_text("Grease ruins paper")
        expect(page.locator(".jn-handover-line")).to_contain_text("unverified")

        # 2. Dedicated visual /quiz page (3D bin cards, item spotlight, clue & safety drawer)
        page.goto(BASE + "/quiz")
        page.locator(".qz-bin-grid .q-choice img").first.wait_for(timeout=15000)
        expect(page.locator(".qz-sticker-medallion svg")).to_be_visible()
        page.locator("#qz-clue-btn").click()
        expect(page.locator("#qz-clue-text")).to_be_visible()
        page.locator(".q-choice").first.click()
        expect(page.locator(".quiz-feedback")).to_be_visible()
        expect(page.locator(".qz-fb-cards")).to_be_visible()

        # 3. Bilingual EN / Hindi toggle in navbar
        page.locator("#lang-toggle").click()
        expect(page.locator("#lang-toggle")).to_have_attribute("aria-pressed", "true")
        page.locator("#lang-toggle").click()
        expect(page.locator("#lang-toggle")).to_have_attribute("aria-pressed", "false")

        # Mobile zero-overflow check on /journey
        page.goto(BASE + "/journey")
        page.set_viewport_size({"width": 390, "height": 844})
        assert page.locator(".stMain").evaluate("el => el.scrollWidth <= el.clientWidth")

        assert not errors, errors
        browser.close()


if __name__ == "__main__":
    check_journey_and_quiz()
    print("Bhopal lifecycle journey, contamination simulator and dedicated quiz route passed.")