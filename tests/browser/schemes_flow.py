"""Check Schemes in Chromium. Only supply a test steward code on a disposable database."""

from os import getenv
from uuid import uuid4

from playwright.sync_api import expect, sync_playwright

from guide_flow import BASE


def check_review(page, code):
    note = "Browser test " + uuid4().hex
    page.locator("#fb-note").fill(note)
    page.locator("#fb-form button").click()
    expect(page.locator("#fb-status")).to_contain_text("ready for review")
    page.locator("#st-passcode").fill(code)
    page.locator("#st-auth-form button").click()
    expect(page.locator("#st-workbench")).to_be_visible()
    row = page.locator("#st-queue > *").filter(has_text=note)
    row.locator(".st-res-input").fill("Checked in test")
    row.locator(".is-resolve").click()
    expect(row).to_contain_text("Reopen")
    page.locator('.st-filter-btn[data-filter="open"]').click()
    expect(row).to_have_count(0)
    page.locator('.st-filter-btn[data-filter="resolved"]').click()
    expect(row).to_contain_text("Checked in test")
    page.locator("#st-lock").click()
    expect(page.locator("#st-workbench")).to_be_hidden()


def check_schemes():
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": 1366, "height": 900})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(BASE + "/schemes")
        tabs = page.locator(".sc-tab-btn")
        expect(tabs).to_have_count(4, timeout=15000)
        page.locator('.bc-transition[data-phase="idle"]').wait_for(state="attached")
        first = page.locator(".sc-check-item input").first
        first.check()
        tabs.first.press("ArrowRight")
        expect(tabs.nth(1)).to_have_attribute("aria-selected", "true")
        expect(first).not_to_be_checked()
        tabs.nth(1).press("Home")
        expect(first).to_be_checked()
        page.locator("#lang-toggle").click()
        expect(page.locator("#sc-progress")).to_contain_text("पूरे")
        expect(first).to_be_checked()
        page.locator("#lang-toggle").click()
        page.locator('a[href="#readiness-audit"]').first.click()
        expect(page.locator("#rd-heading")).to_be_in_viewport()
        checks = page.locator(".rd-check-row input")
        expect(checks).to_have_count(6)
        for cb in checks.all():
            cb.check()
        page.locator("#rd-calc-btn").click()
        score = page.locator("#rd-score")
        expect(score).to_have_text("100%")
        checks.first.uncheck()
        expect(score).to_have_text("5/6")
        page.locator("#rd-calc-btn").click()
        expect(score).to_have_text("78%")
        expect(page.locator(".rd-fix-item")).to_contain_text("BC-W162")
        expect(page.locator("#fb-form")).to_be_visible()
        expect(page.locator("#st-workbench")).to_be_hidden()
        if code := getenv("BINCURSION_TEST_STEWARD_CODE"):
            check_review(page, code)
        page.set_viewport_size({"width": 390, "height": 844})
        page.goto(BASE + "/schemes#steward-review")
        expect(page.locator("#steward-heading")).to_be_in_viewport(timeout=15000)
        expect(page.locator("#st-auth-form")).to_be_visible()
        assert not errors, errors
        browser.close()
        print("Schemes flow passed")


if __name__ == "__main__":
    check_schemes()
