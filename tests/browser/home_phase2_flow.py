"""Home search, neighbourhood, and the unsubmitted item request."""
from playwright.sync_api import expect

from guide_flow import BASE, guide


def check_home():
    with guide(mobile=True) as page:
        find = page.locator
        expect(find(".cap-item")).to_have_count(9)
        expect(find(".bc-tile-word")).to_have_count(0)
        entry = find("#search input")
        entry.fill("banana peel")
        expect(find(".suggestion-menu")).to_be_visible()
        entry.press("ArrowDown")
        expect(find(".option-list button").first).to_be_focused()
        page.keyboard.press("Enter")
        find(".clarify-actions .primary").click()
        expect(find("#item-detail")).to_be_visible()
        expect(find(".answer-model.webgl-ready")).to_be_visible()
        expect(find(".answer-next button")).to_have_count(3)
        expect(find(".answer-speech")).to_contain_text("Wet")
        find("#lang-toggle").click()
        expect(find(".cap-item h3").last).to_have_text("स्वच्छता रैंकिंग")
        expect(find(".result-item")).to_contain_text("केले")
        find("#lang-toggle").click()
        find(".next-item").first.click()
        expect(entry).to_have_value("Orange peel")
        expect(find("#item-detail")).to_be_hidden()
        find("#area").click()
        find("#locality-select").select_option("mpnagar-45")
        expect(find(".coverage-place")).to_contain_text("MP Nagar")
        expect(find(".radar-panel")).to_be_hidden()
        find("#locality-select").select_option("arera-48")
        expect(find(".radar-panel")).to_be_visible()
        find("#loc-close-btn").click()
        entry.fill("unlisted object xyzabc")
        expect(find(".result-card")).to_have_attribute("data-stream", "unknown")
        find(".result-secondary-link").click()
        page.wait_for_url(BASE + "/schemes?issue=missing-item#report")
        expect(find("#fb-type")).to_have_value("unknown_item")
        expect(find("#fb-note")).to_have_value("")
        find(".fb-submit").click()
        expect(find("#fb-status")).to_contain_text("missing item name")


if __name__ == "__main__":
    check_home()
    print("Home, related items, locality and request draft passed.")
