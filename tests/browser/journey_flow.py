"""Playwright E2E check for /journey (Bhopal Lifecycle & Contamination Simulator) /quiz and /routine."""

from os import getenv

from playwright.sync_api import expect, sync_playwright

BASE = "http://localhost:" + getenv("BINCURSION_TEST_PORT", "3016")


def check_handovers(page):
    page.locator(".jn-check-link").click()
    expect(page.locator("#jn-chain-title")).to_be_in_viewport()
    expect(page.locator(".jn-stops button")).to_have_count(4)
    status = page.locator(".jn-chain-meter strong")
    expect(status).to_have_text("0 passed · 0 flagged · 9 to verify")
    capacity = page.locator('[name="dry-capacity"][value="no"]')
    capacity.press("Space")
    expect(page.locator("#fix-dry-capacity")).to_contain_text("return trip")
    page.locator('[name="special-storage"][value="unsure"]').check()
    expect(page.locator("#fix-special-storage a")).to_be_hidden()
    expect(status).to_have_text("0 passed · 1 flagged · 8 to verify")
    page.locator(".jn-reference").click()
    expect(page.locator(".jn-result p")).to_have_count(9)
    expect(page.locator(".jn-result").last).to_contain_text("second sorting pass")
    page.locator(".jn-next").click()
    expect(capacity).to_be_checked()
    page.locator("#lang-toggle").click()
    expect(capacity).to_be_checked()
    expect(page.locator("#fix-dry-capacity")).to_contain_text("दूसरी गाड़ी")
    page.locator("#lang-toggle").click()
    page.locator(".jn-next").click()
    page.locator('[name="truck-match"][value="no"]').check()
    expect(page.locator("#fix-truck-match")).to_contain_text("truck ID")
    page.locator(".jn-next").click()
    page.locator('[name="liquid"][value="no"]').check()
    expect(page.locator("#fix-liquid")).to_contain_text("Pause compaction")
    page.locator(".jn-next").click()
    page.locator('[name="electronics"][value="no"]').check()
    with page.expect_popup() as opened:
        page.locator("#fix-electronics a").click()
    draft = opened.value
    expect(draft.locator("#fb-stream")).to_have_value("Special care", timeout=15000)
    expect(draft.locator("#fb-reason")).to_have_value("hazard_concern")
    expect(draft.locator("#fb-note")).to_have_value("MRF sorting · Electronics are in the landfill load.")
    expect(draft.locator("#fb-status")).to_be_empty()
    draft.locator("#fb-note").fill("Edited draft")
    draft.locator("#lang-toggle").click()
    expect(draft.locator("#fb-note")).to_have_value("Edited draft")
    draft.locator("#lang-toggle").click()
    draft.close()
    page.locator(".jn-next").click()
    expect(status).to_have_text("0 passed · 4 flagged · 5 to verify")
    expect(page.locator(".jn-result")).to_have_count(4)
    expect(page.locator(".jn-result").last).to_contain_text("registered e-waste recycler")
    page.locator(".jn-reset").click()
    expect(page.locator(".jn-choices :checked")).to_have_count(0)
    for _ in range(4):
        for yes in page.locator('.jn-choices [value="yes"]').all():
            yes.check()
        page.locator(".jn-next").click()
    expect(status).to_have_text("9 passed · 0 flagged · 0 to verify")
    expect(page.locator(".jn-inspection h3")).to_have_text("All practice checks passed")


def check_journey_and_quiz():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport={"width": 1366, "height": 900})
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))

        # 1. /journey stream lifecycle & contamination simulator
        page.goto(BASE + "/journey")
        page.locator(".jn-step").first.wait_for(timeout=15000)
        expect(page.locator(".jn-step")).to_have_count(4)
        expect(page.locator(".jn-barriers use")).to_have_count(3)
        for tab in page.locator(".jn-tab").all():
            tab.click()
            colour = page.locator(".journey-page").evaluate(
                "el => getComputedStyle(el).getPropertyValue('--route').trim()"
            )
            rgb = tuple(bytes.fromhex(colour.lstrip("#")))
            expect(page.locator(".jn-shoulder")).to_have_css("fill", f"rgb{rgb}")
            expect(page.locator(".jn-lifecycle")).to_have_css("background-color", f"rgb{rgb}")
        expect(page.locator(".jn-banner")).to_contain_text("Battery Rules")
        page.locator('[data-scenario="greasy-pizza-in-dry"]').click()
        expect(page.locator(".jn-impact-card")).to_contain_text("Grease ruins paper")
        expect(page.locator(".jn-impact-tier")).to_have_count(3)
        expect(page.locator(".jn-handover-line")).to_contain_text("unverified")
        check_handovers(page)

        # 2. Dedicated visual /quiz page (3D bin cards, item spotlight, clue & safety drawer)
        page.goto(BASE + "/quiz")
        page.locator(".qz-bin-grid .q-choice img").first.wait_for(timeout=15000)
        expect(page.locator(".qz-art img")).to_be_visible()
        page.locator("#qz-clue-btn").click()
        expect(page.locator("#qz-clue-text")).to_be_visible()
        page.locator(".q-choice").first.click()
        expect(page.locator(".quiz-feedback")).to_be_visible()
        expect(page.locator(".qz-fb-cards")).to_be_visible()

        # 3. 2-column Explore mega-menu + Choose your locality popover + Bilingual EN / Hindi toggle
        explore = page.locator('[data-panel="nav-explore"]')
        tools_labels = page.locator("#nav-tools strong")
        bhopal_labels = page.locator("#nav-bhopal strong")
        explore.click()
        expect(page.locator("#nav-explore")).to_be_visible()
        expect(tools_labels).to_have_text([
            "Waste journey", "Daily Sorting Routine",
        ])
        expect(bhopal_labels).to_have_text([
            "Swachh Rankings", "Schemes and reports",
        ])

        # Locality popover with select box + Google Maps tab
        page.locator("#area").click()
        expect(page.locator("#ward-picker")).to_be_visible()
        expect(page.locator("#ward-picker .loc-head-title strong")).to_have_text("Choose your locality")
        page.locator("#locality-select").select_option("shahpura-48")
        expect(page.locator("#ward-label")).to_have_text("Shahpura village")
        page.locator('[data-loc-tab="maps"]').click()
        expect(page.locator("#loc-pane-maps")).to_be_visible()
        page.locator("#loc-close-btn").click()
        expect(page.locator("#ward-picker")).to_be_hidden()

        # Switch to full Hindi mode and verify mega-menu + locality + routine
        page.locator("#lang-toggle").click()
        expect(page.locator("#lang-toggle")).to_have_attribute("aria-pressed", "true")
        expect(page.locator('.bc-toast[data-type="info"]').filter(has_text="भाषा: हिंदी")).to_be_visible()
        explore.click()
        expect(bhopal_labels).to_have_text([
            "स्वच्छता रैंकिंग", "योजनाएँ और शिकायतें",
        ])
        expect(tools_labels).to_have_text([
            "कचरे का सफ़र", "रोज़ की कचरा छँटाई",
        ])
        page.locator("#lang-toggle").click()
        expect(page.locator("#lang-toggle")).to_have_attribute("aria-pressed", "false")
        expect(tools_labels.first).to_have_text("Waste journey")

        if not tools_labels.first.is_visible():
            explore.click()
        page.locator('#nav-tools a[href="/routine"]').click()
        expect(page.locator(".routine h1")).to_have_text("A day of sorting at home")
        expect(page.locator(".routine img")).to_have_count(9)
        for image in page.locator(".routine img").all():
            expect(image).to_have_js_property("complete", True)
            assert image.evaluate("el => el.naturalWidth > 0")
        page.locator('[data-role-tab="family"]').click()
        expect(page.locator("#rt-role-summary")).to_contain_text("Family Home")
        page.locator('[data-cadence="twice"]').click()
        expect(page.locator("#rt-cadence-list")).to_contain_text("baking soda")
        page.locator("#lang-toggle").click()
        expect(page.locator(".routine h1")).to_have_text("घर में दिन भर की छँटाई")
        page.locator(".routine-next").click()
        expect(page.locator(".routine-stop").last).to_be_in_viewport()
        expect(page.locator(".routine-stop").last).to_contain_text("अगली सुबह")

        # Mobile zero-overflow check on /journey
        page.set_viewport_size({"width": 390, "height": 844})
        page.goto(BASE + "/journey#chain")
        expect(page.locator("#jn-chain-title")).to_be_in_viewport(timeout=15000)
        page.locator('[data-stop="2"]').click()
        page.locator('[name="cover"][value="no"]').check()
        expect(page.locator("#fix-cover")).to_contain_text("रिसाव")
        assert page.locator(".stMain").evaluate("el => el.scrollWidth <= el.clientWidth")

        assert not errors, errors
        browser.close()


if __name__ == "__main__":
    check_journey_and_quiz()
    print("Bhopal lifecycle journey, contamination simulator and dedicated quiz route passed.")
