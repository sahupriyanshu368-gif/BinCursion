/* Shared GSAP 3 + ScrollTrigger choreography for all BinCursion routes.
   - Loads GSAP & ScrollTrigger once and caches the promise across components.
   - Respects prefers-reduced-motion via gsap.matchMedia().
   - Uses GPU-only properties (x, y, scale, opacity, clipPath) and cleans up on unmount.
   - Never leaves content hidden if offline or CDN-blocked. */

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

function bcReducedMotion() {
  return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
}

function bcNormalizeTargets(targets) {
  if (!targets) return []
  if (targets instanceof Element) return [targets]
  return Array.from(targets).filter(el => el instanceof Element)
}

function bcAnimateSwap(targets, opts = {}) {
  const list = bcNormalizeTargets(targets)
  if (!list.length) return
  const reduce = bcReducedMotion()
  const run = gsap => {
    if (!gsap) return
    gsap.killTweensOf(list)
    if (reduce) {
      gsap.fromTo(
        list,
        { opacity: 0.01 },
        { opacity: 1, duration: 0.2, stagger: 0.02, ease: "power2.out", overwrite: "auto", clearProps: "opacity" }
      )
      return
    }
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
  const reduce = bcReducedMotion()
  if (opening) {
    panel.hidden = false
    const run = gsap => {
      if (!gsap) return
      gsap.killTweensOf(panel)
      if (reduce) {
        gsap.fromTo(panel, { opacity: 0 }, { opacity: 1, duration: 0.16, ease: "power2.out", clearProps: "opacity" })
        return
      }
      gsap.fromTo(
        panel,
        { opacity: 0, y: -8, scale: 0.96, transformOrigin: origin },
        { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: "power3.out", overwrite: "auto", clearProps: "transform,opacity" }
      )
    }
    if (_bcMotionState.gsap) run(_bcMotionState.gsap)
    else loadGsapRuntime().then(({ gsap }) => run(gsap))
  } else {
    const finish = () => {
      panel.hidden = true
    }
    if (reduce || !_bcMotionState.gsap) {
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

    const scroller = shell.closest(".stMain") || undefined
    const mm = gsap.matchMedia()

    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        reduce: "(prefers-reduced-motion: reduce)"
      },
      context => {
        const { reduce } = context.conditions

        // 1. Subtle first-paint hero entrance for above-the-fold copy
        const heroBits = shell.querySelectorAll(
          ".hero-copy h1, .hero-copy #intro, .hero-copy #search, .sc-hero h1, .sc-hero > .sc-inner > p, .rk-hero h1, .mp-hero h1, .art-hero h1, .bins-hero h1"
        )
        if (heroBits.length && !reduce) {
          gsap.fromTo(
            heroBits,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.58, stagger: 0.075, delay: 0.08, ease: "power3.out", overwrite: "auto", clearProps: "transform,opacity" }
          )
        }

        // 2. Scroll-triggered section & card reveals (only elements currently below the fold)
        const revealSelectors = [
          ".analytics-inner",
          ".coverage-row",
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

        if (ScrollTrigger && candidates.length && !reduce) {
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

        // 3. Smooth left-to-right fill on Ward 48 coverage & scenario meters
        const meters = Array.from(shell.querySelectorAll(".coverage-meter i, .scenario-line i"))
        if (ScrollTrigger && meters.length && !reduce) {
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

        return () => {}
      },
      shell
    )

    if (ScrollTrigger) {
      requestAnimationFrame(() => {
        if (shell.isConnected) ScrollTrigger.refresh()
      })
    }

    signal?.addEventListener("abort", () => mm.revert(), { once: true })
  })
}
