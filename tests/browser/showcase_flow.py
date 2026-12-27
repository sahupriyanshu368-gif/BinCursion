"""Check native forward/reverse scroll and non-scroll selection in the bin guide."""

from playwright.sync_api import expect

from guide_flow import guide


def check_showcase():
    with guide() as page:
        band = page.locator("#bin-showcase")
        for key in ("dry", "sanitary", "special-care", "wet"):
            option = page.locator(f'[data-setup="{key}"]')
            option.click()
            expect(option).to_have_attribute("aria-pressed", "true")
            expect(page.locator(".setup-step:visible")).to_have_count(1)
            image = page.locator(f"#setup-{key} img")
            expect(image).to_be_visible()
            image.evaluate("el => el.decode()")
            assert image.evaluate("el => el.naturalWidth * 9 === el.naturalHeight * 16")
        page.locator('[data-jump-stream="Wet"]').click()
        page.locator(".sc-stage.webgl-ready").wait_for()
        page.mouse.move(450, 450)
        for step, name in [(1, "dry"), (1, "sanitary"), (1, "special-care"), (-1, "sanitary")]:
            page.mouse.wheel(0, step * 567)
            expect(band).to_have_attribute("data-stream", name)
        page.locator('[data-sc-bin="Special care"]').click()
        expect(page.locator("#sc-open-cat")).to_have_attribute("href", "/bins?stream=Special%20care")
        expect(page.locator("#sc-facts .sc-fact-row")).to_have_count(3)
        expect(page.locator("#sc-facts")).to_contain_text("batteries")
        page.locator("#lang-toggle").click()
        expect(page.locator("#sc-title")).to_contain_text("विशेष देखभाल")
        expect(page.locator("#sc-facts")).to_contain_text("बैटरियाँ")
        page.locator("#lang-toggle").click()
        page.locator('[data-sc-bin="Wet"]').click()
        expect(band).to_have_attribute("data-stream", "wet")
        expect(page.locator(".sc-hint span")).to_be_visible()
        page.locator("#sc-main").press("ArrowRight")
        page.locator("#sc-main").press("Space")
        expect(page.locator("#sc-main")).to_have_attribute("aria-pressed", "false")

    with guide(mobile=True) as page:
        page.locator('[data-setup="dry"]').tap()
        page.locator('[data-jump-stream="Dry"]').tap()
        expect(page.locator("#sc-title")).to_have_text("Dry waste")
        page.set_viewport_size({"width": 390, "height": 540})
        expect(page.locator(".sc-pinned")).to_have_count(0)
        page.locator('[data-sc-bin="Wet"]').tap()
        expect(page.locator("#sc-facts .sc-fact-row")).to_have_count(3)
        expect(page.locator(".sc-choices button")).to_have_count(3)
        for width in (320, 390, 768, 1024):
            page.set_viewport_size({"width": width, "height": 844})
            assert page.locator(".stMain").evaluate("el => el.scrollWidth <= el.clientWidth")

    with guide(mobile=True, still=True) as page:
        page.locator('[data-setup="special-care"]').tap()
        page.locator('[data-jump-stream="Special care"]').tap()
        expect(page.locator("#sc-main")).to_be_disabled()
        expect(page.locator("#sc-main img")).to_be_visible()
        expect(page.locator("#sc-facts")).to_contain_text("batteries")
        page.locator('[data-sc-bin="Dry"]').tap()
        expect(page.locator("#sc-facts")).to_contain_text("Newspapers")


if __name__ == "__main__":
    check_showcase()
    print("Showcase scroll, links, touch and static previews passed.")
