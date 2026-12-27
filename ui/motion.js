/* Shared GSAP 3 + ScrollTrigger choreography and base-path URL helpers for all BinCursion routes.
   - Detects Streamlit Community Cloud's /~/+/ iframe mount prefix automatically (empty on localhost/VPS).
   - Loads GSAP & ScrollTrigger once and caches the promise across components.
   - Uses GPU-only properties (x, y, scale, opacity, clipPath) and cleans up on unmount.
   - Never leaves content hidden if offline or CDN-blocked. */

const BC_BASE = (location.pathname === "/~/+" || location.pathname.startsWith("/~/+/")) ? "/~/+" : ""

function bcUrl(path) {
  if (!path || typeof path !== "string") return path
  if (!BC_BASE || !path.startsWith("/") || path.startsWith("/~/+") || path.startsWith("//")) return path
  return BC_BASE + path
}

function bcStripBase(pathname) {
  let clean = (pathname || "/").split(/[?#]/)[0]
  if (clean === "/~/+") clean = "/"
  else if (clean.startsWith("/~/+/")) clean = clean.slice(4)
  return clean.replace(/\/+$/, "") || "/"
}

function bcPatchNodeUrls(node) {
  if (!BC_BASE || !node || node.nodeType !== 1) return
  if (node.tagName === "IMG") {
    const src = node.getAttribute("src")
    if (src && src.startsWith("/app/static/")) node.setAttribute("src", bcUrl(src))
  } else if (node.tagName === "A") {
    const href = node.getAttribute("href")
    if (href && href.startsWith("/") && !href.startsWith("//") && !href.startsWith("/~/+")) {
      node.setAttribute("href", bcUrl(href))
    }
  }
  const styleAttr = node.getAttribute?.("style")
  if (styleAttr && styleAttr.includes("/app/static/") && !styleAttr.includes("/~/+/app/static/")) {
    node.setAttribute("style", styleAttr.replaceAll("/app/static/", BC_BASE + "/app/static/"))
  }
}

function bcPatchBaseUrls(shell) {
  if (!BC_BASE || !shell) return
  const root = shell.getRootNode?.()
  if (root && root !== document) {
    root.querySelectorAll("style").forEach(st => {
      if (st.textContent.includes("/app/static/") && !st.textContent.includes("/~/+/app/static/")) {
        st.textContent = st.textContent.replaceAll("/app/static/", BC_BASE + "/app/static/")
      }
    })
  }
  const patchSubtree = el => {
    bcPatchNodeUrls(el)
    el.querySelectorAll?.('img[src^="/app/static/"], a[href^="/"], [style*="/app/static/"]').forEach(bcPatchNodeUrls)
  }
  patchSubtree(shell)
  if (shell.dataset.bcBaseObserved === "1") return
  shell.dataset.bcBaseObserved = "1"
  const obs = new MutationObserver(mutations => {
    for (const m of mutations) {
      if (m.type === "attributes") bcPatchNodeUrls(m.target)
      else if (m.type === "childList") {
        for (const added of m.addedNodes) {
          if (added.nodeType === 1) patchSubtree(added)
        }
      }
    }
  })
  obs.observe(shell, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "href", "style"] })
  shell.listeners?.signal?.addEventListener("abort", () => obs.disconnect(), { once: true })
}

window.BC_BASE = BC_BASE
window.bcUrl = bcUrl
window.bcStripBase = bcStripBase
window.bcPatchBaseUrls = bcPatchBaseUrls

// Default to full motion so 3D van entrance and transitions play smoothly out of the box.
const bcDeviceMotion = matchMedia("(prefers-reduced-motion: reduce)")
let bcFullMotion = true
try {
  const saved = localStorage.getItem("bc-full-motion")
  if (saved === "0") bcFullMotion = false
} catch {}
function bcReducedMotion() {
  return bcDeviceMotion.matches && !bcFullMotion
}
function bcSetFullMotion(shell, enabled) {
  bcFullMotion = enabled
  shell.classList.toggle("bc-full-motion", enabled)
  try {
    localStorage.setItem("bc-full-motion", enabled ? "1" : "0")
  } catch {}
}

const _bcMotionState = (window.__bcMotionCache ??= { promise: null, gsap: null, ScrollTrigger: null })

function loadGsapRuntime() {
  if (_bcMotionState.gsap) return Promise.resolve(_bcMotionState)
  if (!_bcMotionState.promise) {
    _bcMotionState.promise = Promise.all([
      import("https://esm.sh/gsap@3.12.5"),
      import("https://esm.sh/gsap@3.12.5/ScrollTrigger").catch(() => null)
    ])
      .then(([gsapMod, stMod]) => {
        const gsap = gsapMod?.gsap || gsapMod?.default || null
        const ScrollTrigger = stMod?.ScrollTrigger || stMod?.default || null
        if (gsap) {
          if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger)
          gsap.defaults({ duration: 0.56, ease: "power3.out" })
        }
        _bcMotionState.gsap = gsap
        _bcMotionState.ScrollTrigger = ScrollTrigger
        return _bcMotionState
      })
      .catch(() => _bcMotionState)
  }
  return _bcMotionState.promise
}

function bcNormalizeTargets(targets) {
  if (!targets) return []
  if (targets instanceof Element) return [targets]
  return Array.from(targets).filter(el => el instanceof Element)
}

function bcAnimateSwap(targets, opts = {}) {
  const list = bcNormalizeTargets(targets)
  if (!list.length) return
  const run = gsap => {
    if (!gsap) return
    gsap.killTweensOf(list)
    gsap.fromTo(
      list,
      {
        opacity: 0,
        y: opts.y ?? 16,
        scale: opts.scale ?? 0.985
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: opts.duration ?? 0.48,
        stagger: opts.stagger ?? 0.055,
        delay: opts.delay ?? 0,
        ease: opts.ease ?? "power3.out",
        overwrite: "auto",
        clearProps: "transform,opacity"
      }
    )
  }
  if (_bcMotionState.gsap) run(_bcMotionState.gsap)
  else loadGsapRuntime().then(({ gsap }) => run(gsap))
}

function bcAnimatePanel(panel, opening, origin = "top right") {
  if (!panel) return
  if (opening) {
    panel.hidden = false
    if (_bcMotionState.gsap) {
      const gsap = _bcMotionState.gsap
      gsap.killTweensOf(panel)
      gsap.fromTo(
        panel,
        { opacity: 0, y: -8, scale: 0.96, transformOrigin: origin },
        { opacity: 1, y: 0, scale: 1, duration: 0.24, ease: "power3.out", overwrite: "auto", clearProps: "transform,opacity" }
      )
    }
  } else {
    const finish = () => {
      panel.hidden = true
    }
    if (!_bcMotionState.gsap) {
      finish()
      return
    }
    const gsap = _bcMotionState.gsap
    gsap.killTweensOf(panel)
    gsap.to(panel, {
      opacity: 0,
      y: -5,
      scale: 0.97,
      duration: 0.18,
      ease: "power2.in",
      overwrite: "auto",
      onComplete: () => {
        finish()
        gsap.set(panel, { clearProps: "transform,opacity" })
      }
    })
  }
}

function setupMotion(shell) {
  if (!shell || shell.dataset.motionWired === "1") return
  shell.dataset.motionWired = "1"
  const signal = shell.listeners?.signal

  loadGsapRuntime().then(({ gsap, ScrollTrigger }) => {
    if (!gsap || !shell.isConnected || signal?.aborted) return

    if (bcReducedMotion()) return
    const scroller = shell.closest(".stMain") || undefined
    const context = gsap.context(() => {
      // The curtain owns first paint. Late imports must never hide visible copy.
      const revealSelectors = [
        ".analytics-inner",
        ".van-band .scene-heading",
        ".van-controls",
        ".civic-preview-band .civic-head",
        ".real-map-grid",
        ".sc-dossier",
        ".sc-feedback-box",
        ".steward-band",
        ".mp-matrix-band",
        ".art-card",
        ".audit-kpi",
        ".gap-card",
        ".foot-inner"
      ].join(", ")

      const candidates = Array.from(shell.querySelectorAll(revealSelectors)).filter(el => {
        const rect = el.getBoundingClientRect()
        return rect.top > window.innerHeight * 0.92
      })

      if (ScrollTrigger && candidates.length) {
        ScrollTrigger.batch(candidates, {
          scroller,
          start: "top 90%",
          once: true,
          interval: 0.08,
          batchMax: 6,
          onEnter: batch => {
            gsap.fromTo(
              batch,
              { opacity: 0, y: 24, scale: 0.985 },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.62,
                stagger: 0.065,
                ease: "power3.out",
                overwrite: "auto",
                clearProps: "transform,opacity"
              }
            )
          }
        })
      }

      // Smooth left-to-right fill on scenario meters
      const meters = Array.from(shell.querySelectorAll(".scenario-line i"))
      if (ScrollTrigger && meters.length) {
        ScrollTrigger.batch(meters, {
          scroller,
          start: "top 92%",
          once: true,
          onEnter: batch => {
            gsap.fromTo(
              batch,
              { scaleX: 0, transformOrigin: "left center" },
              { scaleX: 1, duration: 0.78, stagger: 0.08, ease: "power3.out", clearProps: "transform" }
            )
          }
        })
      }
    }, shell)

    if (ScrollTrigger) {
      requestAnimationFrame(() => {
        if (shell.isConnected) ScrollTrigger.refresh()
      })
    }

    signal?.addEventListener("abort", () => context.revert(), { once: true })
  })
}
