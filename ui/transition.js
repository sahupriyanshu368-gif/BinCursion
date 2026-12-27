function setupTransitions(shell) {
  const overlay = shell.querySelector(".bc-transition")
  if (!overlay || overlay.dataset.wired) return
  overlay.dataset.wired = "1"
  shell.classList.toggle("bc-full-motion", bcFullMotion)

  const { signal } = shell.listeners
  const tiles = Array.from(overlay.querySelectorAll(".bc-tile"))
  const closed = "inset(0% 0% 0% 0%)"
  const openRight = "inset(0% 100% 0% 0%)"
  const boot = document.getElementById("bc-boot")
  const expired = boot && getComputedStyle(boot).visibility === "hidden"
  const isFirstSplash = Boolean(boot && boot.classList.contains("bc-first-splash"))

  let release
  shell.revealed = new Promise(resolve => { release = resolve })
  let timer, timeline
  let animations = []
  let generation = 0

  function cancel() {
    generation++
    clearTimeout(timer)
    timeline?.kill()
    timeline = null
    animations.forEach(animation => animation.cancel())
    animations = []
  }

  function removeBoot() {
    boot?.remove()
  }

  function idle() {
    cancel()
    removeBoot()
    overlay.dataset.phase = "idle"
    tiles.forEach(tile => tile.style.removeProperty("clip-path"))
    release()
    if (!signal.aborted) shell.dispatchEvent(new Event("bc-revealed"))
  }

  // Horizontal 5-strip wipe:
  // leave = Left-to-Right cover (inset 0 100% 0 0 -> 0 0 0 0)
  // enter = Right-to-Left open  (inset 0 0 0 0 -> 0 100% 0 0)
  function wipe(phase, done, instant = false) {
    cancel()
    const token = generation
    const leaving = phase === "leave"
    const from = leaving ? openRight : closed
    const to = leaving ? closed : openRight
    const style = getComputedStyle(overlay)
    const duration = instant ? 0 : Number(style.getPropertyValue("--wipe-duration"))
    const stagger = Number(style.getPropertyValue("--wipe-stagger"))
    overlay.dataset.phase = phase
    if (!leaving) removeBoot()
    function finish() {
      if (generation !== token || signal.aborted) return
      cancel()
      tiles.forEach(tile => { tile.style.clipPath = to })
      done()
    }
    if (!duration) return finish()
    timer = setTimeout(finish, duration + (tiles.length - 1) * stagger + 400)
    const gsap = window.__bcMotionCache?.gsap
    if (!tiles[0].animate && gsap) {
      timeline = gsap.timeline({ onComplete: finish })
      timeline.fromTo(tiles, { clipPath: from }, {
        clipPath: to, duration: duration / 1000, stagger: stagger / 1000, ease: "power2.inOut"
      })
    } else {
      animations = tiles.map((tile, index) => tile.animate(
        [{ clipPath: from }, { clipPath: to }],
        { duration, delay: index * stagger, fill: "both", easing: "cubic-bezier(.65,0,.35,1)" }
      ))
      animations.at(-1).onfinish = finish
    }
  }

  function reveal() {
    wipe("enter", idle)
  }

  if (expired) {
    idle()
  } else if (isFirstSplash) {
    // First-ever visit in this tab: keep strips idle, slide the single solid splash UP once, then remove it permanently.
    overlay.dataset.phase = "idle"
    tiles.forEach(tile => { tile.style.clipPath = openRight })
    try { sessionStorage.setItem("bc-splash-done", "1") } catch {}
    const token = generation
    const slideUpSplash = () => {
      if (token !== generation || signal.aborted) return
      cancel()
      if (!boot || !boot.isConnected) return idle()
      boot.style.zIndex = "10002"
      boot.classList.add("bc-splash-exit")
      timer = setTimeout(idle, 620)
      boot.addEventListener("transitionend", () => idle(), { once: true })
    }
    timer = setTimeout(slideUpSplash, 1900)
    requestAnimationFrame(() => {
      if (token !== generation) return
      Promise.allSettled([document.fonts.ready, shell.heroReady]).then(() => requestAnimationFrame(slideUpSplash))
    })
  } else if (!boot) {
    // Cloud/direct Streamlit run without #bc-boot cover: open strips swiftly without stalling on remote 3D bundle.
    try { sessionStorage.setItem("bc-splash-done", "1") } catch {}
    const token = generation
    const start = () => {
      if (token === generation && !signal.aborted) reveal()
    }
    timer = setTimeout(start, 360)
    requestAnimationFrame(() => {
      if (token !== generation) return
      Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 260))]).then(() => requestAnimationFrame(start))
    })
  } else {
    // Refresh or route transition: seamless zero-flash handoff from #bc-boot to horizontal strips opening Right->Left.
    try { sessionStorage.setItem("bc-splash-done", "1") } catch {}
    const token = generation
    const start = () => {
      if (token === generation && !signal.aborted) reveal()
    }
    timer = setTimeout(start, 1800)
    requestAnimationFrame(() => {
      removeBoot()
      if (token !== generation) return
      Promise.allSettled([document.fonts.ready, shell.heroReady]).then(() => requestAnimationFrame(start))
    })
  }

  shell.replayTransition = () => {
    if (overlay.dataset.phase === "idle") wipe("leave", reveal)
  }
  window.addEventListener("pageshow", event => { if (event.persisted) idle() }, { signal })
  signal.addEventListener("abort", idle, { once: true })

  shell.addEventListener("click", event => {
    const link = event.target.closest?.("a[href]")
    if (!link || event.defaultPrevented || event.button !== 0 || link.hasAttribute("download")) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (link.target && link.target !== "_self") return
    const rawHref = link.getAttribute("href")
    if (!rawHref || !rawHref.startsWith("/") || rawHref.startsWith("//")) return
    const href = typeof bcUrl === "function" ? bcUrl(rawHref) : rawHref
    const url = new URL(href, location.href)
    if (url.origin !== location.origin) return
    if (url.href === location.href && !url.hash) event.preventDefault()
    if (bcStripBase(url.pathname) === bcStripBase(location.pathname)) return
    event.preventDefault()
    if (overlay.dataset.phase === "leave" || overlay.dataset.phase === "covered") return
    try { sessionStorage.setItem("bc-splash-done", "1") } catch {}
    wipe("leave", () => {
      overlay.dataset.phase = "covered"
      timer = setTimeout(idle, 8000)
      window.location.assign(url.href)
    }, event.detail === 0)
  }, { signal })
}
