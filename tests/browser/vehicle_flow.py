"""Run with python tests/browser/vehicle_flow.py against the local guide."""

from playwright.sync_api import expect

from guide_flow import guide


def open_van(page):
    page.locator(".van-band").evaluate("el => el.scrollIntoView({block:'start', behavior:'instant'})")
    page.locator(".van-stage.webgl-ready").wait_for()
    return page.locator(".van-stage")


def check_vehicle():
    with guide() as page:
        stage = open_van(page)
        canvas = stage.locator("canvas")
        box = canvas.bounding_box()
        dry = {"x": box["width"] * 0.23, "y": box["height"] * 0.43}
        canvas.click(position=dry)
        expect(stage).to_have_attribute("data-bay", "Dry")
        expect(stage).to_have_attribute("data-side", "1")
        expect(page.locator("#van-detail")).to_contain_text("cardboard")
        canvas.click(position=dry)
        expect(stage).to_have_attribute("data-bay", "")

        for idx, bay in enumerate(("Wet", "Cab", "Rear"), start=1):
            button = page.locator(f'[data-bay-btn="{bay}"]')
            button.press("Enter")
            expect(stage).to_have_attribute("data-bay", bay)
            expect(button).to_have_attribute("aria-pressed", "true")
            expect(page.locator('.van-controls [aria-pressed="true"]')).to_have_count(idx)

        # Tapping an already-open hatch closes only that hatch while keeping others open.
        rear_btn = page.locator('[data-bay-btn="Rear"]')
        rear_btn.press("Enter")
        expect(rear_btn).to_have_attribute("aria-pressed", "false")
        expect(page.locator('.van-controls [aria-pressed="true"]')).to_have_count(2)

        page.locator("#van-reset").click()
        page.mouse.move(box["x"] + 150, box["y"] + 180)
        page.mouse.down()
        page.mouse.move(box["x"] + 320, box["y"] + 180, steps=8)
        page.mouse.up()
        expect(stage).to_have_attribute("data-bay", "")
        expect(page.locator('.van-controls [aria-pressed="true"]')).to_have_count(0)

        # Switch to Proposed 4-Stream BinCursion Model and open Sanitary & Safety Hazard bays
        expect(page.locator("#van-model-flag")).to_contain_text("Current Model")
        page.locator('[data-van-tab="proposed"]').click()
        expect(page.locator("#collection-van")).to_have_attribute("data-van-mode", "proposed")
        expect(page.locator("#van-model-flag")).to_contain_text("Proposed")
        for bay in ("Sanitary", "Hazard"):
            btn = page.locator(f'[data-bay-btn="{bay}"]')
            expect(btn).to_be_visible()
            btn.click()
            expect(stage).to_have_attribute("data-bay", bay)
            expect(btn).to_have_attribute("aria-pressed", "true")
        expect(page.locator("#van-detail")).to_contain_text("batteries")
        page.locator('[data-van-tab="current"]').click()
        expect(page.locator('[data-bay-btn="Sanitary"]')).to_be_hidden()

    with guide(mobile=True) as page:
        stage = open_van(page)
        for _ in range(4):
            page.get_by_role("button", name="Rotate van right").press("Enter")
        canvas = stage.locator("canvas")
        box = canvas.bounding_box()
        canvas.tap(position={"x": box["width"] * 0.77, "y": box["height"] * 0.43})
        expect(stage).to_have_attribute("data-bay", "Dry")
        expect(stage).to_have_attribute("data-side", "-1")
        page.locator("#van-reset").tap()
        expect(stage).to_have_attribute("data-bay", "")
        for width in (320, 390, 768, 1024):
            page.set_viewport_size({"width": width, "height": 844})
            assert page.locator(".stMain").evaluate("el => el.scrollWidth <= el.clientWidth")

    with guide(mobile=True, still=True) as page:
        still = page.locator(".van-still")
        still.scroll_into_view_if_needed()
        still.evaluate("img => img.decode()")
        expect(still).to_be_visible()
        expect(page.locator(".van-stage canvas")).to_be_hidden()
        expect(page.locator(".van-view")).to_be_hidden()
        page.locator('[data-bay-btn="Wet"]').tap()
        expect(page.locator("#van-detail")).to_contain_text("peels")


if __name__ == "__main__":
    check_vehicle()
    print("Van hatches, cab, tailgate, reverse side, touch and fallback passed.")
