"""Check the 404 scene, first-visit splash, navigation wipe and motion fallbacks."""
from playwright.sync_api import expect, sync_playwright

from guide_flow import BASE


def idle(page):
    expect(page.locator(".bc-transition")).to_have_attribute("data-phase", "idle", timeout=15000)
    expect(page.locator(".bc-transition")).to_be_hidden()
    expect(page.locator("#bc-boot")).to_have_count(0)


def check_boot_and_recovery(browser):
    page = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    # Hold the optional renderer indefinitely. The four real images must remain usable.
    stalled = []
    page.route("**/app/static/vendor/three-*.js", lambda route: stalled.append(route))
    page.route("https://esm.sh/gsap**", lambda route: route.abort())
    page.add_init_script("""
      window.wipes = []
      const animate = Element.prototype.animate
      Element.prototype.animate = function(frames, options) {
        if (this.classList.contains("bc-tile")) {
          window.wipes.push([frames[0].clipPath, frames[1].clipPath, options.delay])
        }
        return animate.call(this, frames, options)
      }
    """)
    for load in [lambda: page.goto(BASE + "/"), page.reload]:
        document = load().text()
        assert document.index('id="bc-boot"') < document.index('id="root"')
        idle(page)
        assert page.evaluate("wipes.map(row => row[2])") == [0, 60, 120, 180, 240]
        assert page.evaluate("wipes.every(([a,b]) => !a.includes('100%') && b.includes('100%'))")
        expect(page.locator(".bin-tile img:visible")).to_have_count(4)
        expect(page.locator(".hero-stage")).to_have_attribute("data-intro", "complete")
        expect(page.locator(".hero-copy h1")).to_have_css("opacity", "1")
        assert page.locator(".stMain").evaluate("el => el.scrollTop") == 0
        page.locator(".stMain").evaluate("el => el.scrollTop = 1500")
    assert stalled
    page.locator(".stMain").evaluate("el => el.scrollTop = 0")
    page.locator(".bin-tile").first.tap()
    expect(page.locator(".bin-tile").first).to_have_attribute("aria-pressed", "true")

    # An HTTP 204 cancels a navigation without destroying the source document.
    # Rapid clicks should cause one request, then release the mask for a retry.
    attempts = []

    def cancel(route):
        attempts.append(route.request.url)
        route.fulfill(status=204)

    page.route(BASE + "/bins", cancel)
    page.locator(".explore-link").evaluate("""link => {
      for(let i=0;i<2;i++) link.dispatchEvent(new MouseEvent('click', {
        bubbles:true, cancelable:true, detail:1
      }))
    }""")
    expect(page.locator(".bc-transition")).to_have_attribute("data-phase", "covered")
    assert page.evaluate("wipes.slice(5).map(row => row[2])") == [0, 60, 120, 180, 240]
    assert page.evaluate("wipes.slice(5).every(([a,b]) => a.includes('100%') && !b.includes('100%'))")
    idle(page)
    assert attempts == [BASE + "/bins"]
    page.unroute(BASE + "/bins", cancel)
    page.locator(".explore-link").tap()
    page.wait_for_url(BASE + "/bins")
    idle(page)
    expect(page.locator("#bins-switcher")).to_be_visible()
    assert not errors, errors
    page.close()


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
    page.route("**/app/static/vendor/three-*.js", lambda route: route.abort())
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
    assert page.locator(".bc-transition").evaluate("el => getComputedStyle(el).getPropertyValue('--wipe-duration').trim()") == "0"
    # A presentation opt-in must override a device requesting reduced motion.
    page.locator("#hero-motion").click()
    expect(page.locator(".hero-stage")).to_have_attribute("data-intro", "driving")
    page.reload()
    idle(page)
    expect(page.locator("#hero-motion")).to_have_attribute("aria-pressed", "true")
    assert page.locator(".bc-transition").evaluate("el => getComputedStyle(el).getPropertyValue('--wipe-duration').trim()") == "440"
    stage = page.locator(".hero-stage")
    expect(stage).to_have_attribute("data-intro", "driving")
    expect(page.locator(".bin-shelf.webgl-ready")).to_be_visible()
    expect(stage).to_have_attribute("data-intro", "complete", timeout=11000)
    expect(page.locator('#bin-cloud[data-manual="false"]')).to_be_visible()
    page.locator("#hero-replay").click()
    expect(stage).to_have_attribute("data-intro", "driving")
    page.close()
    check_boot_and_recovery(browser)
    browser.close()
    print("404, splash, strip transitions, history, mobile fallback and reduced motion passed")

