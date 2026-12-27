"""Check the 404 scene, first-visit splash, navigation wipe and motion fallbacks."""
from playwright.sync_api import expect, sync_playwright

from guide_flow import BASE


def idle(page):
    expect(page.locator(".bc-transition")).to_have_attribute("data-phase", "idle", timeout=15000)


with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 1366, "height": 840})
    page.set_default_timeout(15000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    l = page.locator
    assert page.goto(BASE + "/lost-bin").status == 404
    expect(l(".bc-transition")).to_be_visible()
    expect(l(".bc-tile-mark svg")).to_have_count(5)
    idle(page)
    expect(page).to_have_url(BASE + "/lost-bin")
    expect(l(".nf-page")).to_have_attribute("data-scene", "driving")
    expect(l(".nf-actions")).to_be_hidden()
    expect(l(".topbar")).to_be_visible()
    expect(l(".site-foot")).to_be_visible()
    moved = l(".nf-drive").evaluate("""el=>new Promise(resolve=>{
      const start=el.getBoundingClientRect().x
      const message=el.parentElement.querySelector(".nf-message")
      function check(){
        if(!el.offsetWidth)return resolve(false)
        if(el.getBoundingClientRect().x<start && message.style.clipPath.startsWith("inset("))return resolve(true)
        requestAnimationFrame(check)
      }
      requestAnimationFrame(check)
    })""")
    assert moved
    expect(l(".nf-page")).to_have_attribute("data-scene", "landed", timeout=9000)
    expect(l(".nf-cast img")).to_have_count(4)
    expect(l(".nf-actions a")).to_have_count(3)
    expect(l(".nf-drive")).to_be_hidden()
    l("#lang-toggle").click()
    expect(l(".nf-label")).to_have_text("पेज नहीं मिला")
    for href, selector in [("/map", ".nf-actions"), ("/quiz", "#links"), ("/guide", "#links")]:
        l(f'{selector} a[href="{href}"]').click()
        expect(l(".bc-transition")).to_have_attribute("data-phase", "leave")
        page.wait_for_url(BASE + href)
        idle(page)
        expect(l(".shell")).to_have_attribute("data-lang", "hi")
    page.go_back()
    idle(page)
    expect(l(".quiz-page")).to_be_visible()
    assert not errors, errors
    page.close()

    page = browser.new_page(viewport={"width": 360, "height": 780}, has_touch=True)
    page.route("https://esm.sh/three**", lambda route: route.abort())
    assert page.goto(BASE + "/bad/nested-link").status == 404
    idle(page)
    expect(page).to_have_url(BASE + "/404")
    page.locator(".nf-skip").tap()
    expect(page.locator(".nf-actions")).to_be_visible()
    expect(page.locator(".nf-cast img").first).to_be_visible()
    assert page.locator(".stMain").evaluate("e=>e.scrollWidth <= e.clientWidth+1")
    page.close()

    page = browser.new_page(reduced_motion="reduce")
    page.goto(BASE + "/missing%20page")
    idle(page)
    expect(page.locator(".nf-page")).to_have_attribute("data-scene", "landed")
    page.locator('.nf-actions a[href="/"]').click()
    page.wait_for_url(BASE + "/")
    idle(page)
    expect(page.locator(".hero-band")).to_be_visible()
    browser.close()
    print("404, splash, strip transitions, history, mobile fallback and reduced motion passed")

