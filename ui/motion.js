/* Shared GSAP 3 + ScrollTrigger choreography for all BinCursion routes.
   - Loads GSAP & ScrollTrigger once and caches the promise across components.
   - Uses GPU-only properties (x, y, scale, opacity, clipPath) and cleans up on unmount.
   - Never leaves content hidden if offline or CDN-blocked. */

// A presentation can opt in on this origin without changing the OS preference.
const bcDeviceMotion = matchMedia("(prefers-reduced-motion: reduce)")
let bcFullMotion = false
try { bcFullMotion = localStorage.getItem("bc-full-motion") === "1" } catch {}
function bcReducedMotion() {
  return bcDeviceMotion.matches && !bcFullMotion
}
function bcSetFullMotion(shell, enabled) {
  bcFullMotion = enabled
  shell.classList.toggle("bc-full-motion", enabled)
  try {
    if (enabled) localStorage.setItem("bc-full-motion", "1")
    else localStorage.removeItem("bc-full-motion")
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
