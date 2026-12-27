function setupTransitions(shell) {
  const overlay = shell.querySelector(".bc-transition")
  if (!overlay || overlay.dataset.wired === "1") return
  overlay.dataset.wired = "1"

  const tiles = Array.from(overlay.querySelectorAll(".bc-tile"))
  const marks = Array.from(overlay.querySelectorAll(".bc-tile-mark"))
  let navTimer = null
  let activeTl = null

  const settleIdle = () => {
    clearTimeout(navTimer)
    activeTl?.kill()
    activeTl = null
    overlay.dataset.phase = "idle"
    overlay.style.opacity = ""
  }

  const runReveal = (holdMs = 120) => {
    clearTimeout(navTimer)
    const reduce = typeof bcReducedMotion === "function" && bcReducedMotion()
    if (reduce) {
      overlay.dataset.engine = "css"
      overlay.dataset.phase = "enter"
      navTimer = setTimeout(settleIdle, 180)
      return
    }

    // Hard safety cap so the curtain can never stall even if CDN is blocked
    navTimer = setTimeout(settleIdle, holdMs + 1050)

    const finishWithCss = () => {
      overlay.dataset.engine = "css"
      setTimeout(() => {
        if (overlay.dataset.phase === "idle") return
        overlay.dataset.phase = "enter"
        clearTimeout(navTimer)
        navTimer = setTimeout(settleIdle, 780)
      }, holdMs)
    }

    const playGsap = gsap => {
      if (!gsap || overlay.dataset.phase === "idle") {
        if (!gsap) finishWithCss()
        return
      }
      overlay.dataset.engine = "gsap"
      overlay.dataset.phase = "enter"
      activeTl?.kill()
      gsap.set(tiles, { clipPath: "inset(0% 0% 0% 0%)" })
      gsap.set(marks, { opacity: 1, y: 0, scale: 1 })
      activeTl = gsap.timeline({
        delay: holdMs / 1000,
        onComplete: () => {
          gsap.set(marks, { clearProps: "transform,opacity" })
          settleIdle()
        }
      })
      activeTl
        .to(marks, {
          opacity: 0,
          y: -14,
          scale: 0.96,
          duration: 0.3,
          ease: "power2.in"
        }, 0)
        .to(tiles, {
          clipPath: "inset(0% 0% 0% 100%)",
          duration: 0.62,
          stagger: 0.055,
          ease: "power4.inOut"
        }, 0.12)
    }

    if (typeof loadGsapRuntime === "function") {
      loadGsapRuntime().then(({ gsap }) => playGsap(gsap))
    } else {
      finishWithCss()
    }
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
    runReveal(320)
  } else if (pendingRoute) {
    overlay.dataset.phase = "splash"
    runReveal(70)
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
    if (href.startsWith("/#") && ((window.location.pathname || "/").replace(/\/+$/, "") || "/") === "/") return
    if (href === window.location.pathname + window.location.search) return

    event.preventDefault()
    try { sessionStorage.setItem("bc.route_wipe", "1") } catch {}
    const go = () => window.location.assign(href)
    const reduce = typeof bcReducedMotion === "function" && bcReducedMotion()

    if (reduce) {
      go()
      return
    }

    const gsap = window.__bcMotionCache?.gsap
    if (gsap) {
      overlay.dataset.engine = "gsap"
      overlay.dataset.phase = "leave"
      activeTl?.kill()
      gsap.set(tiles, { clipPath: "inset(0% 100% 0% 0%)" })
      gsap.set(marks, { opacity: 0, y: 12, scale: 0.96 })
      activeTl = gsap.timeline({ onComplete: go })
      activeTl
        .to(tiles, {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.52,
          stagger: 0.045,
          ease: "power4.inOut"
        }, 0)
        .to(marks, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.34,
          ease: "power3.out"
        }, 0.16)
    } else {
      overlay.dataset.engine = "css"
      overlay.dataset.phase = "leave"
      clearTimeout(navTimer)
      navTimer = setTimeout(go, 560)
    }
  })
}
