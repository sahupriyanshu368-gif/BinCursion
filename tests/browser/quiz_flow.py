"""Play a complete bilingual quiz, including the referral step."""
from playwright.sync_api import expect, sync_playwright
from guide_flow import BASE


def pick(choice):
    choice.scroll_into_view_if_needed()
    layout = choice.page.locator(
        ".topbar,.qz-stage,.qz-side,.qz-steps,.qz-main,.qz-bin-grid,.q-choice,.qz-result,.qz-actions,.site-foot"
    )
    measure = """els=>els.map(el=>{
        const {x,y,width,height}=el.getBoundingClientRect()
        return [x,y,width,height]
    })"""
    before = layout.evaluate_all(measure)
    choice.click()
    expect(choice.page.locator(".quiz-feedback")).to_be_visible()
    after = layout.evaluate_all(measure)
    assert before == after, (before, after)


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    p = browser.new_page(viewport={"width": 390, "height": 844})
    p.goto(BASE + "/quiz")
    p.locator(".q-choice").first.wait_for(timeout=15000)
    p.locator('.bc-transition[data-phase="idle"]').wait_for(state="attached")
    l = p.locator
    expect(l(".qz-intro b")).to_have_text("Sorting Quiz")
    expect(l(".qz-steps li")).to_have_count(5)
    expect(l("#qz-prev")).to_be_disabled()
    expect(l(".qz-next")).to_be_disabled()
    l("#qz-clue-btn").click()
    expect(l("#qz-clue-text")).to_be_visible()
    referrals = 0
    for i in range(5):
        if i == 1:
            title = l(".quiz-page h1").text_content()
            l("#qz-prev").click()
            expect(l(".q-choice:disabled")).to_have_count(5)
            l('[data-step="1"]').click()
            expect(l(".quiz-page h1")).to_have_text(title)
            expect(l(".q-choice:disabled")).to_have_count(0)
        if i == 2:
            l("#lang-toggle").click()
            expect(l(".qz-intro b")).to_have_text("कचरा छँटाई क्विज़")
        pick(l(".q-choice").last)
        expect(l('[data-result="right"] .qz-mark')).to_have_count(1)
        if l(".qz-referral").count():
            expect(l(".qz-referral li")).to_have_count(3)
            expect(l(".quiz-feedback .qz-example img")).to_be_visible()
            assert l(".quiz-feedback .qz-example").get_attribute("data-bin") in ("Dry", "Wet")
            expect(l('[data-result="wrong"]')).to_have_count(0)
            referrals += 1
            expect(l(".quiz-feedback a[href='/map']")).to_be_visible()
        else:
            expect(l(".quiz-feedback .qz-mistake")).to_be_visible()
            expect(l('[data-result="wrong"] .qz-mark')).to_be_visible()
        expect(l(".quiz-feedback a").first).to_have_attribute("target", "_blank")
        assert l(".quiz-feedback a").first.get_attribute("href").startswith("https://")
        assert l(".stMain").evaluate("el=>el.scrollWidth<=el.clientWidth+1")
        l(".qz-next").click()
    assert referrals == 1
    expect(l(".qz-review .qz-mistake")).to_have_count(4)
    expect(l(".quiz-page h1")).to_have_text("1 / 5")
    expect(l(".qz-review article")).to_have_count(5)
    first_five = l(".qz-review article strong").all_text_contents()
    l("#quiz-again").click()
    for i in range(5):
        title = l(".quiz-page h1").text_content()
        assert all(text.split(" → ")[0][2:] != title for text in first_five)
        pick(l(".q-choice").first)
        if l(".qz-referral").count():
            expect(l(".qz-referral li")).to_have_count(3)
            expect(l(".quiz-feedback .qz-example img")).to_be_visible()
            assert l(".quiz-feedback .qz-example").get_attribute("data-bin") in ("Dry", "Wet")
            expect(l('[data-pick="Unknown"] .qz-mark')).to_be_visible()
            expect(l('[data-pick="Wet"][data-result="wrong"]')).to_be_visible()
        l(".qz-next").click()
    l("#quiz-again").click()
    expect(l(".q-choice")).to_have_count(5)
    p.set_viewport_size({"width": 1366, "height": 900})
    bank = l("#quiz-data").evaluate("el=>JSON.parse(el.textContent)")
    for size in (6, 12):
        l(f'#quiz-modes [data-size="{size}"]').click()
        seen = set()
        for _ in range(size):
            title = l(".quiz-page h1").text_content()
            item = next(q for q in bank if q["hindi_hint"] == title)
            assert item["qid"] not in seen
            seen.add(item["qid"])
            if size == 6:
                assert item["is_safety_trap"]
            pick(l('.q-choice[data-pick="' + item["expected"] + '"]'))
            expect(l(".quiz-feedback .qz-mistake")).to_have_count(0)
            assert l(".quiz-feedback .qz-fb-cards > div:last-child a[target='_blank']").evaluate_all(
                "els=>els.map(el=>el.href)"
            ) == item["sources"]
            l(".qz-next").click()
        expect(l(".quiz-page h1")).to_have_text(f"{size} / {size}")
        expect(l(".qz-stats")).to_contain_text("100%")
    browser.close()
    print("Bilingual quiz and referrals passed")
