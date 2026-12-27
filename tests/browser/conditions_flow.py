"""Check condition answers and the saved Ward 48 report in Chromium."""

from playwright.sync_api import expect

from guide_flow import BASE, guide


def check_conditions():
    with guide(mobile=True, still=True) as page:
        search = page.locator("#search input")
        badge = page.locator(".stream-badge")
        for item, answer, expected in [
            ("used syringe", "no", "Unknown"),
            ("used syringe", "unsure", "Unknown"),
            ("used syringe", "yes", "Special care"),
            ("insulin syringe", "yes", "Special care"),
            ("Pizza box", "no", "Unknown"),
            ("pizza box", "yes", "Dry"),
            ("बल्ब", "unsure", "Unknown"),
            ("bulb", "yes", "Special care"),
            ("glass bottle", "yes", "Dry"),
            ("थर्मामीटर", "unsure", "Unknown"),
            ("thermometer", "yes", "Special care"),
        ]:
            search.fill(item)
            button = page.locator(f'[data-answer="{answer}"]')
            expect(button).to_be_visible()
            expect(badge).to_have_count(0)
            button.tap()
            expect(badge).to_have_text(expected)
            expect(page.locator(".handover-note")).to_contain_text("unverified")
            if expected == "Unknown":
                expect(page.locator(".source-links")).to_have_count(0)
                expect(page.locator(".bin-tile[aria-pressed=true]")).to_have_count(0)
            else:
                expect(page.locator(".source-links a").first).to_be_visible()
            page.locator(".reset-btn").tap()

        search.fill("सिरिंज")
        expect(page.locator(".condition-check h2")).to_contain_text("syringe")
        page.locator("#lang-toggle").tap()
        expect(page.locator(".condition-check h2")).to_contain_text("सुई")
        page.locator("#lang-toggle").tap()
        page.goto(BASE + "/articles?view=checks")
        expect(page.locator("#scenario-summary")).to_contain_text("224 scenarios")
        expect(page.locator(".scenario-line")).to_have_count(4)
        expect(page.locator("#scenario-unknown")).to_contain_text("55 of 55")
        page.locator("#scenario-method summary").tap()
        expect(page.locator("#scenario-checks")).to_be_visible()
        for width in (320, 390, 768, 1366):
            page.set_viewport_size({"width": width, "height": 844})
            assert page.locator(".stMain").evaluate("el => el.scrollWidth <= el.clientWidth")
        expect(page.locator(".dev")).to_be_visible()
        expect(page.locator(".dev")).to_have_css("position", "fixed")
        page.locator("#tab-checks").press("ArrowRight")
        expect(page.locator("#audit-grid")).to_be_visible()
        page.locator("#tab-audit").press("Home")
        expect(page.locator("#art-reader")).to_be_visible()


if __name__ == "__main__":
    check_conditions()
    print("Condition prompts, results, audit tabs and mobile layout passed.")
