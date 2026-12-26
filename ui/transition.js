function setupTransitions(shell) {
  const overlay = shell.querySelector(".bc-transition")
  if (!overlay || overlay.dataset.wired === "1") return
  overlay.dataset.wired = "1"

  let navTimer = null
  const reveal = (delay = 90) => {
    clearTimeout(navTimer)
    setTimeout(() => {
      overlay.dataset.phase = "enter"
      navTimer = setTimeout(() => {
        overlay.dataset.phase = "idle"
      }, 740)
    }, delay)
  }

  let splashed = false
  let pendingRoute = false
  try {
    splashed = sessionStorage.getItem("bc.splashed") === "1"
    pendingRoute = sessionStorage.getItem("bc.route_wipe") === "1"
    sessionStorage.removeItem("bc.route_wipe")
  } catch { /* private mode fallback */ }

  if (!splashed) {
    try { sessionStorage.setItem("bc.splashed", "1") } catch {}
    overlay.dataset.phase = "splash"
    reveal(460)
  } else if (pendingRoute) {
    overlay.dataset.phase = "splash"
    reveal(60)
  } else {
    overlay.dataset.phase = "idle"
  }

  shell.addEventListener("click", event => {
    const link = event.target?.closest?.("a[href]")
    if (!link) return
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (link.target && link.target !== "_self") return
    const href = link.getAttribute("href")
    if (!href || !href.startsWith("/") || href.startsWith("//")) return
    if (href === window.location.pathname + window.location.search) return

    event.preventDefault()
    try { sessionStorage.setItem("bc.route_wipe", "1") } catch {}
    overlay.dataset.phase = "leave"
    clearTimeout(navTimer)
    navTimer = setTimeout(() => {
      window.location.assign(href)
    }, 520)
  })
}
