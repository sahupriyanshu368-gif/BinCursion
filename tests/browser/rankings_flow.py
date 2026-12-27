"""Playwright E2E check for redesigned /rankings (10-year archive, India heatmap, state/city popups, charts)."""

from os import getenv

from playwright.sync_api import expect, sync_playwright

BASE = "http://localhost:" + getenv("BINCURSION_TEST_PORT", "3062")


def check_rankings():
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": 1366, "height": 900})
        page.set_default_timeout(15000)
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))

        page.goto(BASE + "/rankings")
        page.locator('.bc-transition[data-phase="idle"]').wait_for(state="attached")
        l = page.locator

        # 1. Breadcrumbs & Top-3 Streak Podium
        expect(l(".rk-breadcrumb li")).to_have_count(3)
        expect(l(".rk-podium-item")).to_have_count(3)
        expect(l(".rk-podium-item").first).to_contain_text("Indore")

        # 2. Proper India Cleanliness Heatmap with J&K + Ladakh + Maharashtra + MP
        expect(l("#rk-india-svg .in-state")).to_have_count(35)
        for st in ("Jammu and Kashmir", "Ladakh", "Madhya Pradesh", "Maharashtra", "Gujarat"):
            expect(l(f'#rk-india-svg .in-state[data-state="{st}"]')).to_be_visible()

        # Click Maharashtra directly on India map -> State Top 10 popup opens
        l('#rk-india-svg .in-state[data-state="Maharashtra"]').click()
        expect(l("#rk-modal")).to_be_visible()
        expect(l("#rk-modal-title")).to_contain_text("Maharashtra")
        expect(l("#rk-modal .rk-m-row")).to_have_count(10)
        # Switch popup tab to 10-Year History
        l('#rk-modal [data-mtab="history"]').click()
        expect(l("#rk-modal .rk-m-row").first).to_contain_text("Navi Mumbai")
        # Drill into Navi Mumbai city popup
        l("#rk-modal .rk-m-row").first.click()
        expect(l("#rk-modal-title")).to_contain_text("Navi Mumbai")
        l(".rk-modal-close").click()
        expect(l("#rk-modal")).to_be_hidden()

        # 3. 10-year timeline switcher + sorting + State & Streaks modes
        expect(l("#rk-years .rk-yr-btn")).to_have_count(10)
        l('#rk-years [data-year="2016"]').click()
        expect(l("#rk-list .ticket-card").first).to_contain_text("Mysuru")
        l('#rk-years [data-year="2025-26"]').click()
        expect(l("#rk-list .ticket-card").first).to_contain_text("Navi Mumbai")

        l('[data-mode="state"]').click()
        expect(l(".state-card")).to_have_count(36)
        l('[data-mode="streaks"]').click()
        expect(l(".streak-card")).to_have_count(8)

        # 4. Decade charts & Hindi toggle
        expect(l("#rk-trend-chart svg path")).to_have_count(5)
        expect(l("#rk-state-bars .rk-bar-row")).to_have_count(8)
        l("#lang-toggle").click()
        expect(l(".rk-hero h1")).to_contain_text("स्वच्छ सर्वेक्षण")

        assert not errors, errors
        browser.close()


if __name__ == "__main__":
    check_rankings()
    print("Swachh Rankings 10-year archive, India heatmap, state/city popups and charts passed.")
