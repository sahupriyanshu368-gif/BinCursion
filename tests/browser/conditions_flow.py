"""Check condition answers and the sorting guide in Chromium."""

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
        page.goto(BASE + "/guide")
        expect(page.locator("#fg-list button")).to_have_count(6)
        page.locator("#fg-list button").nth(2).tap()
        expect(page.locator("#fg-reader .fg-topic:visible h2")).to_contain_text("batteries")
        expect(page.locator("#fg-reader .fg-topic:visible a").first).to_have_attribute("target", "_blank")
        for width in (320, 390, 768, 1366):
            page.set_viewport_size({"width": width, "height": 844})
            reader = page.locator("#fg-reader")
            size = reader.evaluate("el=>[el.offsetWidth,el.offsetHeight]")
            for topic in page.locator("#fg-list button").all():
                topic.evaluate("el=>el.click()")
                assert reader.evaluate("el=>[el.offsetWidth,el.offsetHeight]") == size
            assert page.locator(".stMain").evaluate("el => el.scrollWidth <= el.clientWidth")
        expect(page.locator(".dev")).to_be_visible()
        expect(page.locator(".dev")).to_have_css("position", "fixed")
        page.locator("#fg-list button").first.press("Enter")
        expect(page.locator("#fg-reader .fg-topic:visible h2")).to_contain_text("carton")


if __name__ == "__main__":
    check_conditions()
    print("Condition prompts, results, guide topics and mobile layout passed.")
