"""Run against the local Streamlit server with Playwright Chromium installed."""

from contextlib import contextmanager
from os import getenv

from playwright.sync_api import expect, sync_playwright

BASE = "http://localhost:" + getenv("BINCURSION_TEST_PORT", "3016")


@contextmanager
def guide(*, mobile=False, still=False):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(
            viewport={"width": 390, "height": 844} if mobile else {"width": 1366, "height": 860},
            has_touch=mobile,
        )
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        if still:
            page.route("**/app/static/vendor/three-*.js", lambda route: route.abort())
        page.goto(BASE)
        page.locator(".bin-shelf." + ("model-unavailable" if still else "webgl-ready")).wait_for()
        page.locator('.bc-transition[data-phase="idle"]').wait_for(state="attached")
        yield page
        assert not errors, errors
        browser.close()


def check_guide():
    with guide() as page:
        stage = page.locator(".hero-stage")
        expect(stage).to_have_attribute("data-intro", "driving")
        expect(stage).to_have_attribute("data-intro", "complete", timeout=12000)
        expect(page.locator('#bin-cloud[data-manual="false"]')).to_be_visible()
        first = page.locator(".bin-tile").first
        first.press("Enter")
        expect(first).to_have_attribute("aria-pressed", "true")
        cloud = page.locator("#bin-cloud")
        expect(cloud).to_have_attribute("data-stream", "Wet")
        expect(cloud).to_contain_text("tea leaves")
        expect(first.locator(".bin-lbl-text")).to_be_hidden()
        page.locator("#lang-toggle").click()
        expect(cloud).to_contain_text("चायपत्ती")
        chat = page.locator("#hero-toggle-banter")
        chat.click()
        expect(cloud).to_be_hidden()
        expect(first.locator(".bin-lbl-text")).to_be_visible()
        expect(chat).to_have_attribute("aria-pressed", "false")
        page.locator("#lang-toggle").click()
        chat.click()
        expect(cloud).to_be_visible()
        expect(cloud).to_have_attribute("data-manual", "false")
        expect(cloud).to_have_attribute("data-stream", "Dry", timeout=8500)
        first.press("ArrowRight")
        first.press("Space")
        expect(first).to_have_attribute("aria-pressed", "true")
        first.press("Space")
        expect(first).to_have_attribute("aria-pressed", "false")
        page.locator("#other").click()
        expect(page.locator("#search")).to_be_hidden()
        page.locator("#confirm").click()
        page.locator("button.go").click()
        expect(page.locator(".result-heading")).to_contain_text("two characters")
        page.locator("#search input").fill("batery")
        page.locator(".option").first.click()
        page.locator(".clarify-actions .primary").click()
        expect(page.locator(".stream-badge")).to_have_text("Special care")
        expect(page.locator(".hero-stage")).to_have_attribute("data-active", "Special care")
        page.locator(".reset-btn").click()
        page.locator("#search input").fill("grease soaked pizza box")
        expect(page.locator(".stream-badge")).to_have_text("Unknown")
        page.goto(BASE + "/bins?stream=Dry")
        page.locator(".studio-viewport.webgl-ready").wait_for()
        page.locator('[data-lid="72"]').click()
        expect(page.locator("#lid-deg")).to_have_text("72°")
        page.locator("#bin-3d-canvas").click()
        expect(page.locator("#lid-deg")).to_have_text("0°")

    with guide(mobile=True, still=True) as page:
        expect(page.locator(".bin-tile img").first).to_be_visible()
        page.locator(".bin-tile").first.tap()
        page.locator(".bin-tile").last.tap()
        expect(page.locator('.bin-tile[aria-pressed="true"]')).to_have_count(1)
        expect(page.locator("#bin-cloud")).to_have_attribute("data-stream", "Special care")
        expect(page.locator("#bin-cloud")).to_have_attribute("data-tail", "right")
        page.locator(".quick button").first.tap()
        page.locator(".option").first.tap()
        page.locator(".clarify-actions .primary").tap()
        expect(page.locator(".stream-badge")).to_have_text("Wet")


if __name__ == "__main__":
    check_guide()
    print("Guide, studio and mobile fallback passed.")
