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

  const runReveal = (holdMs = 140) => {
    clearTimeout(navTimer)
    // Hard safety cap so the curtain can never stall even if CDN is blocked
    navTimer = setTimeout(settleIdle, holdMs + 1350)

    const finishWithCss = () => {
      if (overlay.dataset.phase !== "splash") return
      overlay.dataset.engine = "css"
      void overlay.offsetWidth
      setTimeout(() => {
        if (overlay.dataset.phase !== "splash") return
        overlay.dataset.phase = "enter"
        clearTimeout(navTimer)
        navTimer = setTimeout(settleIdle, 860)
      }, holdMs)
    }

    const playGsap = gsap => {
      if (!gsap || overlay.dataset.phase !== "splash") {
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
          duration: 0.64,
          stagger: 0.06,
          ease: "power4.inOut"
        }, 0.12)
    }

    if (window.__bcMotionCache?.gsap) {
      playGsap(window.__bcMotionCache.gsap)
    } else if (typeof loadGsapRuntime === "function") {
      let settled = false
      const fallbackTimer = setTimeout(() => {
        if (!settled) { settled = true; finishWithCss() }
      }, 320)
      loadGsapRuntime().then(({ gsap }) => {
        if (settled) return
        settled = true
        clearTimeout(fallbackTimer)
        playGsap(gsap)
      }).catch(() => {
        if (settled) return
        settled = true
        clearTimeout(fallbackTimer)
        finishWithCss()
      })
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

  // Always play splash and 5-strip transitions per explicit user requirement (even if OS reduced-motion is set)
  window.addEventListener("pageshow", event => {
    if (event.persisted) settleIdle()
  }, { signal: shell.listeners.signal })

  if (!splashed) {
    try { sessionStorage.setItem("bc.splashed", "1") } catch {}
    overlay.dataset.phase = "splash"
    runReveal(420)
  } else if (pendingRoute) {
    overlay.dataset.phase = "splash"
    runReveal(90)
  } else {
    overlay.dataset.phase = "idle"
  }

  shell.addEventListener("click", event => {
    const link = event.target?.closest?.("a[href]")
    if (!link || event.button !== 0 || link.hasAttribute("download")) return
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (link.target && link.target !== "_self") return
    const href = link.getAttribute("href")
    if (!href || !href.startsWith("/") || href.startsWith("//")) return
    if (href.startsWith("/#") && ((window.location.pathname || "/").replace(/\/+$/, "") || "/") === "/") return
    if (href === window.location.pathname + window.location.search) return

    event.preventDefault()
    if (overlay.dataset.phase === "leave") return
    clearTimeout(navTimer)
    try { sessionStorage.setItem("bc.route_wipe", "1") } catch {}
    const go = () => { clearTimeout(navTimer); window.location.assign(href) }
    const gsap = window.__bcMotionCache?.gsap
    if (gsap) {
      overlay.dataset.engine = "gsap"
      overlay.dataset.phase = "leave"
      activeTl?.kill()
      gsap.set(tiles, { clipPath: "inset(0% 100% 0% 0%)" })
      gsap.set(marks, { opacity: 0, y: 12, scale: 0.96 })
      navTimer = setTimeout(go, 1050)
      activeTl = gsap.timeline({ onComplete: go })
      activeTl
        .to(tiles, {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.54,
          stagger: 0.05,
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
      void overlay.offsetWidth
      overlay.dataset.phase = "leave"
      clearTimeout(navTimer)
      navTimer = setTimeout(go, 780)
    }
  })
}
