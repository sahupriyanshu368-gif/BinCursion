function setupTransitions(shell) {
  const overlay = shell.querySelector(".bc-transition")
  if (!overlay || overlay.dataset.wired) return
  overlay.dataset.wired = "1"
  shell.classList.toggle("bc-full-motion", bcFullMotion)

  const { signal } = shell.listeners
  const tiles = Array.from(overlay.querySelectorAll(".bc-tile"))
  const closed = "inset(0% 0% 0% 0%)"
  const open = "inset(0% 100% 0% 0%)"
  const boot = document.getElementById("bc-boot")
  const expired = boot && getComputedStyle(boot).visibility === "hidden"
  boot?.remove()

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

  function idle() {
    cancel()
    overlay.dataset.phase = "idle"
    tiles.forEach(tile => tile.style.removeProperty("clip-path"))
    release()
    if (!signal.aborted) shell.dispatchEvent(new Event("bc-revealed"))
  }

  // A single completion path for the animation, the timeout and interrupted loads.
  function wipe(phase, done, instant = false) {
    cancel()
    const token = generation
    const leaving = phase === "leave"
    const from = leaving ? open : closed
    const to = leaving ? closed : open
    const style = getComputedStyle(overlay)
    const duration = instant ? 0 : Number(style.getPropertyValue("--wipe-duration"))
    const stagger = Number(style.getPropertyValue("--wipe-stagger"))
    overlay.dataset.phase = phase
    function finish() {
      if (generation !== token || signal.aborted) return
      cancel()
      tiles.forEach(tile => { tile.style.clipPath = to })
      done()
    }
    if (!duration) return finish()
    timer = setTimeout(finish, duration + (tiles.length - 1) * stagger + 400)
    // Never wait for a CDN. Cold loads use the same geometry and timing natively.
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

  // renderPage runs synchronously after setup. Give it a frame to apply the saved
  // language, mount the hero and request fonts. A slow resource cannot lock the UI.
  if (expired) idle()
  else {
    const token = generation
    const start = () => {
      if (token === generation && !signal.aborted) reveal()
    }
    timer = setTimeout(start, 2300)
    requestAnimationFrame(() => {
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
    const href = link.getAttribute("href")
    if (!href.startsWith("/") || href.startsWith("//")) return
    const url = new URL(href, location.href)
    if (url.origin !== location.origin) return
    if (url.href === location.href && !url.hash) event.preventDefault()
    if (url.pathname === location.pathname) return
    event.preventDefault()
    if (overlay.dataset.phase === "leave" || overlay.dataset.phase === "covered") return
    wipe("leave", () => {
      overlay.dataset.phase = "covered"
      // The browser may cancel a document request while keeping this page alive.
      timer = setTimeout(idle, 8000)
      window.location.assign(url.href)
    }, event.detail === 0)
  }, { signal })
}
