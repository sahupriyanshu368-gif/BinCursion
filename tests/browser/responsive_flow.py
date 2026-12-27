"""Run the responsive Chromium audit with Streamlit running locally."""

from os import getenv
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from guide_flow import BASE


ROUTES = (
    "bins", "sorter", "journey", "quiz", "rankings", "map", "schemes",
    "articles", "articles?view=checks", "articles?view=audit", "component",
    "404", "routine", "",
)
SIZES = ((360, 800), (390, 844), (768, 1024), (1366, 900), (1920, 1080), (2560, 1440))

# Check rendered text even where overflow-x: clip hides a broken layout.
# Ignore off-screen parts of local scroll areas and the map's positioned tile labels.
CHECK_LAYOUT = """shell => {
    const issues = new Set()
    const lines = []
    for (const control of shell.querySelectorAll('.bar .menu, .bar .brand, .nav-right > *')) {
        const box = control.getBoundingClientRect()
        if (box.width && (box.left < 0 || box.right > innerWidth)) {
            issues.add('header control clipped: ' + control.className)
        }
    }
    const walker = document.createTreeWalker(shell, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    while (walker.nextNode()) {
        const node = walker.currentNode
        const el = node.parentElement
        if (!node.textContent.trim() || el.closest(
            'script, style, svg, [hidden], [aria-hidden=true], .leaflet-container, .dev, .bc-toast-stack'
        )) continue
        if (!el.checkVisibility({opacityProperty: true, visibilityProperty: true})) continue
        range.selectNodeContents(node)
        const name = node.textContent.trim().slice(0, 32)
        for (const rect of range.getClientRects()) {
            if (rect.width < 3 || rect.height < 3) continue
            if (rect.left < -1 || rect.right > innerWidth + 1) {
                let parent = el
                while (parent && parent !== shell && !['auto','scroll'].includes(getComputedStyle(parent).overflowX)) {
                    parent = parent.parentElement
                }
                if (parent === shell) issues.add('outside viewport: ' + name)
            }
            lines.push({el, rect, name})
        }
    }
    lines.sort((a,b) => a.rect.top - b.rect.top)
    for (let i = 0; i < lines.length; i++) {
        const a = lines[i]
        for (let j = i + 1; j < lines.length; j++) {
            const b = lines[j]
            if (b.rect.top >= a.rect.bottom - 3) break
            if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue
            const dx = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left)
            const dy = Math.min(a.rect.bottom, b.rect.bottom) - b.rect.top
            if (dx > 4 && dy > Math.min(a.rect.height,b.rect.height) * 0.45) {
                issues.add('overlap: ' + a.name + ' / ' + b.name)
            }
        }
    }
    return [...issues]
}"""


def audit(routes=ROUTES):
    output = getenv("BINCURSION_SHOTS")
    if output:
        Path(output).mkdir(parents=True, exist_ok=True)
    failures = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
        page = browser.new_page()
        page.on("pageerror", lambda error: failures.append((page.url, str(error))))
        for route in routes:
            name = route.replace("?view=", "-") or "home"
            page.goto(f"{BASE}/{route}")
            shell = page.locator(".shell")
            expect(shell).to_be_visible(timeout=20000)
            page.locator('.bc-transition[data-phase="idle"]').wait_for(state="attached")
            page.evaluate("document.fonts.ready")
            if not route:
                expect(page.locator(".hero-stage")).to_have_attribute("data-intro", "complete", timeout=25000)
            for width, height in SIZES:
                page.set_viewport_size({"width": width, "height": height})
                page.locator(".stMain").evaluate("el => el.scrollTo({top:0,behavior:'instant'})")
                page.wait_for_timeout(350)
                issues = shell.evaluate(CHECK_LAYOUT)
                if page.locator(".stMain").evaluate("el => el.scrollWidth > el.clientWidth + 1"):
                    issues.append("horizontal page scroll")
                if issues:
                    print(name, width, issues, flush=True)
                    failures.append((name, width, issues))
                if output:
                    page.screenshot(path=Path(output) / f"{name}-{width}.jpg", quality=80)
            print(f"{name} checked at {len(SIZES)} widths", flush=True)
        browser.close()
    assert not failures, failures


if __name__ == "__main__":
    audit()
