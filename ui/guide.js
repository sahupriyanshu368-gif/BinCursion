function renderPage({ parentElement, data, setStateValue }) {
  const find = selector => parentElement.querySelector(selector)
  const page = find(".page")
  const input = find("input")
  const results = find("#results")
  const intro = find("#intro")
  const area = find("#area")
  const stage = find(".hero-stage")
  const stageNote = find("#stage-note")
  const binTiles = Array.from(parentElement.querySelectorAll(".bin-tile"))
  const state = page.guideState ??= { seq: 0, query: "", ward: "48" }

  const DEFAULT_NOTE = "Tap any bin to open its lid. Drag to rotate."
  const introCopy = state.introCopy ??= intro.textContent
  const STREAM_INFO = {
    "Wet": "Wet: food scraps, fruit peels and tea leaves.",
    "Dry": "Dry: clean paper, cardboard and dry packaging.",
    "Special care": "Special care: keep batteries, bulbs and expired medicines separate.",
    "Sanitary": "Sanitary: wrap used pads and diapers securely before disposing.",
    "Unknown": "No bin highlighted. Verify before disposing."
  }
  const CLOUD_LINES = {
    "Wet": {
      tag: "Wet says!",
      copy: "Aaj itna kachra daala! Banana peels & poha theek, par plastic wrap kyun daala?"
    },
    "Dry": {
      tag: "Dry replies!",
      copy: "Chill Wet! Clean pizza box, paper & dry bottles mere andar bhejo!"
    },
    "Sanitary": {
      tag: "Sanitary says!",
      copy: "Aur mujhe mat bhoolna! Pads & diapers wrap karke sirf Red bin mein."
    },
    "Special care": {
      tag: "Special Care!",
      copy: "Batteries, CFL bulbs & expired meds? Dono se door, seedha Black bin!"
    }
  }
  const QUICK_STICKERS = [
    {
      name: "Banana peel",
      svg: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 5c1 5-1 10-7 16-3 3-4 4-3 5 3 2 9-1 13-6 2 3 5 5 8 4 1-1-1-4-3-6-3-3-4-8-4-13Z" fill="#facc15" stroke="#854d0e" stroke-width="1.8" stroke-linejoin="round"/><path d="M15 6c0 6-3 12-9 17" fill="none" stroke="#fef08a" stroke-width="1.6" stroke-linecap="round"/><path d="M15 5h4v3h-4Z" fill="#713f12"/></svg>'
    },
    {
      name: "Pizza box",
      svg: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 13l12-6 12 6-12 6Z" fill="#e6b67d" stroke="#7c4a1d" stroke-width="1.7" stroke-linejoin="round"/><path d="M4 13v7l12 6 12-6v-7" fill="#d49b5c" stroke="#7c4a1d" stroke-width="1.7" stroke-linejoin="round"/><path d="M16 19v7" stroke="#7c4a1d" stroke-width="1.6"/><path d="M11 12.5l5-2.6 5 2.6-5 2.4Z" fill="#ef4444"/><circle cx="15.5" cy="12.3" r="1.2" fill="#fde047"/><circle cx="18" cy="12.8" r="1" fill="#fde047"/></svg>'
    },
    {
      name: "Sanitary pad",
      svg: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="7" y="6" width="18" height="20" rx="5" fill="#fee2e2" stroke="#b91c1c" stroke-width="1.7"/><path d="M16 11v10M11 16h10" stroke="#dc2626" stroke-width="2.4" stroke-linecap="round"/><path d="M7 12l-2 2v4l2 2M25 12l2 2v4l-2 2" fill="#fecaca" stroke="#b91c1c" stroke-width="1.5" stroke-linejoin="round"/></svg>'
    },
    {
      name: "Battery",
      svg: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="12" y="4" width="8" height="3.5" rx="1.2" fill="#64748b" stroke="#1e293b" stroke-width="1.5"/><rect x="8.5" y="7.5" width="15" height="20" rx="3" fill="#334155" stroke="#0f172a" stroke-width="1.7"/><rect x="10.5" y="10" width="11" height="5" rx="1" fill="#f59e0b"/><path d="M17.5 16.5l-3.5 5h2.7l-1.2 4 4-5.5h-2.8Z" fill="#fde047"/></svg>'
    },
    {
      name: "खिचड़ी",
      svg: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 16h22c0 6.5-4.5 11-11 11S5 22.5 5 16Z" fill="#15803d" stroke="#14532d" stroke-width="1.7"/><path d="M7 16c2-3.5 5.5-5 9-5s7 1.5 9 5Z" fill="#fde047" stroke="#a16207" stroke-width="1.5"/><path d="M12 8.5c0-1.6 1.2-2.2 1.2-3.5M16.5 8c0-1.6 1.2-2.2 1.2-3.5M20.5 8.5c0-1.6 1.2-2.2 1.2-3.5" fill="none" stroke="#9a5b13" stroke-width="1.6" stroke-linecap="round"/></svg>'
    },
    {
      name: "Thermometer",
      svg: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M14 5a2 2 0 0 1 4 0v13.2a4.5 4.5 0 1 1-4 0Z" fill="#f8fafc" stroke="#1e293b" stroke-width="1.7"/><circle cx="16" cy="22.5" r="2.7" fill="#dc2626"/><path d="M16 11v11" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round"/><path d="M19.5 9h3M19.5 12.5h2.2M19.5 16h3" stroke="#475569" stroke-width="1.5" stroke-linecap="round"/></svg>'
    }
  ]
  const STREAM_KEYS = {
    "Wet": "wet",
    "Dry": "dry",
    "Special care": "special-care",
    "Sanitary": "sanitary"
  }
  const UNKNOWN_TAGS = {
    ewaste: "Possible e-waste",
    automotive: "Outside household scope",
    hazard: "Safety caution",
    construction: "Separate municipal route",
    condition: "Contaminated or mixed",
    general: "Needs confirmation"
  }

  function syncBinAria() {
    const opened = state.opened
    const active = stage?.dataset.active || ""
    for (const tile of binTiles) {
      const name = tile.dataset.bin
      const pressed = active ? active === name : Boolean(opened?.has(name))
      tile.setAttribute("aria-pressed", pressed ? "true" : "false")
    }
  }

  function setActiveBin(category, noteText) {
    if (stage) stage.dataset.active = category || ""
    if (category) {
      state.stopAutoTour?.()
      state.finishIntro?.()
    } else if (state.opened) {
      state.opened.clear()
    }
    syncBinAria()
    state.drawBins?.()
    if (stageNote) {
      if (noteText) stageNote.textContent = noteText
      else if (category && STREAM_INFO[category]) stageNote.textContent = STREAM_INFO[category]
      else stageNote.textContent = find(".bin-shelf").classList.contains("model-unavailable")
        ? "Select a bin to see what goes inside." : DEFAULT_NOTE
    }
    if (!category && !state.userTouched) state.scheduleAutoTour?.(900)
  }

  function clear() {
    clearTimeout(state.timer)
    clearTimeout(state.loadingTimer)
    state.seq++
    results.replaceChildren()
    setActiveBin("")
  }

  function send(extra = {}) {
    clear()
    const expectedSeq = state.seq
    state.loadingTimer = setTimeout(() => {
      if (state.seq !== expectedSeq || results.childElementCount) return
      const loader = make("div", undefined, "stage-panel search-loading")
      loader.innerHTML = '<span class="loader-dot" aria-hidden="true"></span><span>Checking Ward 48 verified rules...</span>'
    }, 140)
    setStateValue("event", { seq: state.seq, ward: state.ward, query: state.query, ...extra })
  }

  function make(tag, text, className, parent = results) {
    const node = document.createElement(tag)
    if (text !== undefined) node.textContent = text
    if (className) node.className = className
    parent.append(node)
    return node
  }

  function action(label, handler, type = "option", parent = results) {
    const button = make("button", label, type, parent)
    button.type = "button"
    button.onclick = handler
    return button
  }

  function activateWard48() {
    state.ward = "48"
    find("#wards").hidden = true
    find("#search").hidden = false
    const aside = find("#search aside")
    if (aside) aside.hidden = false
    intro.textContent = introCopy
    const wardLabel = find("#ward-label")
    if (wardLabel) wardLabel.textContent = "Ward 48"
    const wardBtn = find("#ward-48")
    if (wardBtn) wardBtn.setAttribute("aria-pressed", "true")
  }

  function showOtherWard() {
    clear()
    state.ward = ""
    input.value = state.query = ""
    find("#wards").hidden = false
    find("#search").hidden = true
    const wardLabel = find("#ward-label")
    if (wardLabel) wardLabel.textContent = "Select ward"
    const wardBtn = find("#ward-48")
    if (wardBtn) wardBtn.setAttribute("aria-pressed", "false")
    intro.textContent = "Only Ward 48 in Bhopal is covered right now. Please check with your local waste collector."
  }

  function search(query) {
    if (state.ward !== "48") activateWard48()
    input.value = query
    state.query = query
    if (query.trim().length >= 2) send()
    else input.focus()
  }

  function appendHandoverBox(parent, noteText, portalUrl) {
    const handover = make("div", undefined, "handover-note", parent)
    make("strong", "Local handover", undefined, handover)
    handover.append(noteText || "Ward 48 handover point and pickup time are unverified.")
    if (portalUrl) {
      const link = make("a", "Check BMC Citizen Portal ↗", undefined, handover)
      link.href = portalUrl
      link.target = "_blank"
      link.rel = "noopener noreferrer"
    }
    return handover
  }

  function unknown(reason, guidance) {
    setActiveBin("Unknown")
    const card = make("div", undefined, "result-card")
    card.dataset.stream = "unknown"

    const row = make("div", undefined, "stream-row", card)
    const badges = make("div", undefined, "stream-badges", row)
    make("span", "Unknown", "stream-badge", badges)
    const kindLabel = UNKNOWN_TAGS[guidance?.kind] || "Needs confirmation"
    make("span", kindLabel, "bin-pill", badges)

    make("p", guidance?.headline || "Rule could not be verified", "result-item", card)
    make(
      "p",
      guidance?.explanation || reason || "Try a more specific item name or check with your local waste collector before disposing.",
      "guidance-note",
      card
    )
    if (guidance?.safety_note) {
      make("p", guidance.safety_note, "avoid-note", card)
    }

    appendHandoverBox(card, guidance?.handover_note, guidance?.bmc_portal_url)

    const foot = make("div", undefined, "result-foot", card)
    action("Search again", () => { clear(); search("") }, "reset-btn", foot)
    const flagLink = make("a", "Flag missing item →", "result-secondary-link", foot)
    flagLink.href = "/schemes"
    flagLink.target = "_self"

    if (typeof bcAnimateSwap === "function") bcAnimateSwap(card, { y: 14, duration: 0.44 })
  }

  function askCondition(prompt) {
    setActiveBin("")
    const card = make("div", undefined, "clarify-card condition-check")
    const header = make("div", undefined, "stage-header", card)
    make("span", "Condition check · Verify before sorting", "stage-pill", header)
    action("Clear", () => { clear(); search("") }, "stage-clear", header)
    make("h2", prompt.question, undefined, card)
    const choices = make("div", undefined, "clarify-actions", card)
    for (const [answer, label] of [["yes", prompt.yes], ["no", prompt.no], ["unsure", "I’m not sure"]]) {
      action(label, () => send({
        answer, id: prompt.id, confirmed: answer === "yes"
      }), "option", choices).dataset.answer = answer
    }
    if (typeof bcAnimateSwap === "function") bcAnimateSwap(card, { y: 14, duration: 0.42 })
  }

  function clarify(match) {
    clear()
    const card = make("div", undefined, "clarify-card")
    const header = make("div", undefined, "stage-header", card)
    make("span", "Step 2 of 2 · Confirm item", "stage-pill", header)
    action("Clear", () => { clear(); search("") }, "stage-clear", header)
    make("h2", "Does this describe your item?", undefined, card)
    make("p", match.item, undefined, card)
    const actions = make("div", undefined, "clarify-actions", card)
    action("Yes, show guidance", () => send({ id: match.id, confirmed: true }), "primary", actions).focus()
    action("I’m not sure", () => { clear(); unknown() }, "option", actions)
    if (typeof bcAnimateSwap === "function") bcAnimateSwap(card, { y: 14, duration: 0.42 })
  }

  if (!state.ready) {
    state.ready = true
    setupSections(parentElement)
    setupHomeCivic(parentElement)
    activateWard48()

    const signal = page.closest(".shell")?.listeners?.signal
    const reduceMotion = typeof bcReducedMotion === "function" && bcReducedMotion()
    const angles = [-.33, -.2, .22, .34]
    const swayOffsets = [0, 0, 0, 0]
    const hopOffsets = [0, 0, 0, 0]
    const reveal = reduceMotion ? [1, 1, 1, 1] : [0, 0, 0, 0]
    const opened = new Set()
    state.opened = opened
    state.userTouched = false

    let autoIndex = -1
    let autoStepTimer = 0
    let typeTimer = 0
    let isTyping = false
    let tourStep = 0
    let dragging = false
    let banterPaused = false
    let forceFullMotion = false
    let speakStartedAt = 0
    const tourOrder = [0, 1, 2, 3]
    const cloudCoords = [
      { x: "14%", y: "92%", side: "left" },
      { x: "36%", y: "96%", side: "mid-left" },
      { x: "64%", y: "96%", side: "mid-right" },
      { x: "86%", y: "92%", side: "right" }
    ]

    const cloud = find("#bin-cloud")
    const cloudTag = cloud?.querySelector(".bin-cloud-tag")
    const cloudText = cloud?.querySelector(".bin-cloud-text")
    const vanIntro = find("#hero-van-intro")
    const replayBtn = find("#hero-replay-van")
    const toggleBanterBtn = find("#hero-toggle-banter")

    // Individual per-bin circular percentage buffer while WebGL initializes (no static-image flash!)
    const pctNodes = binTiles.map(t => t.querySelector(".bin-pct"))
    const ringNodes = binTiles.map(t => t.querySelector(".ring-fg"))
    const pctVals = [8, 4, 2, 0]
    const loaderInterval = setInterval(() => {
      if (signal?.aborted) { clearInterval(loaderInterval); return }
      const shelf = find(".bin-shelf")
      if (!shelf || shelf.classList.contains("webgl-ready") || shelf.classList.contains("model-unavailable")) {
        pctNodes.forEach(n => { if (n) n.textContent = "100%" })
        ringNodes.forEach(r => { if (r) r.style.strokeDashoffset = "0" })
        clearInterval(loaderInterval)
        return
      }
      pctVals.forEach((v, idx) => {
        const cap = 92 - idx * 2
        if (v < cap) pctVals[idx] = Math.min(cap, v + 5 + idx)
        if (pctNodes[idx]) pctNodes[idx].textContent = pctVals[idx] + "%"
        if (ringNodes[idx]) ringNodes[idx].style.strokeDashoffset = String(88 * (1 - pctVals[idx] / 100))
      })
    }, 85)

    function clearCloud() {
      clearTimeout(typeTimer)
      if (cloud) cloud.dataset.visible = "false"
      binTiles.forEach(t => delete t.dataset.auto)
    }

    function stopAutoTour() {
      clearTimeout(autoStepTimer)
      isTyping = false
      clearCloud()
      if (autoIndex !== -1) {
        swayOffsets.fill(0)
        hopOffsets.fill(0)
        autoIndex = -1
        state.drawBins?.()
      }
    }

    function typeCloudCopy(text, idx = 0) {
      if (!cloudText || signal?.aborted) return
      cloudText.textContent = text.slice(0, idx)
      if (idx < text.length) {
        isTyping = true
        typeTimer = setTimeout(() => typeCloudCopy(text, idx + 1), 24)
      } else {
        isTyping = false
      }
    }

    function runAutoStep() {
      if (signal?.aborted || banterPaused || dragging || state.userTouched || stage.dataset.active || opened.size) {
        stopAutoTour()
        return
      }
      const nextIdx = tourOrder[tourStep % tourOrder.length]
      tourStep++
      autoIndex = nextIdx
      speakStartedAt = performance.now()
      isTyping = true
      const name = binTiles[nextIdx].dataset.bin
      binTiles.forEach((t, i) => {
        if (i === nextIdx) t.dataset.auto = "true"
        else delete t.dataset.auto
      })

      // Turn adjacent neighbor bins playfully toward the speaker like Cars characters listening!
      swayOffsets.fill(0)
      hopOffsets.fill(0)
      if (nextIdx + 1 < 4) swayOffsets[nextIdx + 1] = -0.32
      if (nextIdx - 1 >= 0) swayOffsets[nextIdx - 1] = 0.32
      state.drawBins?.()

      const info = CLOUD_LINES[name]
      const pos = cloudCoords[nextIdx]
      if (cloud && info && pos) {
        cloud.style.setProperty("--cloud-x", pos.x)
        cloud.style.setProperty("--cloud-y", pos.y)
        cloud.dataset.side = pos.side
        cloud.dataset.stream = name
        if (cloudTag) cloudTag.textContent = info.tag
        if (cloudText) cloudText.textContent = ""
        cloud.dataset.visible = "true"
        clearTimeout(typeTimer)
        typeTimer = setTimeout(() => typeCloudCopy(info.copy, 1), 110)
      }

      // Hold long enough to enjoy the full talking wiggle + dialogue, then hand off smoothly
      autoStepTimer = setTimeout(() => {
        if (autoIndex !== nextIdx) return
        swayOffsets.fill(0)
        isTyping = false
        clearCloud()
        autoIndex = -1
        state.drawBins?.()
        autoStepTimer = setTimeout(runAutoStep, 520)
      }, 3900)
    }

    function scheduleAutoTour(delay = 450) {
      if (banterPaused || signal?.aborted) return
      clearTimeout(autoStepTimer)
      autoStepTimer = setTimeout(runAutoStep, delay)
    }

    let introRaf = 0
    let introAnims = []
    let introDone = false
    function finishIntro() {
      if (introDone) return
      introDone = true
      cancelAnimationFrame(introRaf)
      introAnims.forEach(a => { try { a.cancel() } catch {} })
      introAnims = []
      for (let i = 0; i < 4; i++) {
        reveal[i] = 1
        const label = binTiles[i].querySelector("span")
        if (label) label.style.opacity = ""
      }
      if (vanIntro) {
        vanIntro.style.opacity = "0"
        vanIntro.style.display = "none"
      }
      state.drawBins?.()
    }

    state.stopAutoTour = stopAutoTour
    state.scheduleAutoTour = scheduleAutoTour
    state.finishIntro = finishIntro

    modelScene(find(".bin-shelf canvas"), 8.8, 3.85, ({scene, tools, draw}) => {
      state.drawBins = draw
      const bins = binTiles.map((tile, i) => {
        const bin = buildBin(tools, scene, tile.dataset.bin)
        bin.root.position.set((i - 1.5)*2.2, -1.58, 0)
        bin.lid.rotation.x = 0
        if (!reduceMotion) {
          bin.root.scale.setScalar(0.01)
        }
        return bin
      })
      return blend => {
        let moving = false
        const t = (performance.now() - speakStartedAt) / 1000
        const talkingNow = !stage.dataset.active && !opened.size && autoIndex !== -1 && !banterPaused
        bins.forEach(({root, lid, body}, i) => {
          const name = binTiles[i].dataset.bin
          const chosen = stage.dataset.active === name
          const manuallyOpen = !stage.dataset.active && opened.has(name)
          const autoOpen = talkingNow && autoIndex === i

          // Pixar Cars-style living character body language while speaking:
          // continuous left-right 3D rotation, playful tilt rock, talking bounce & chattering lid!
          let targetLid = chosen ? -1.02 : manuallyOpen ? -0.92 : 0
          let targetYaw = angles[i] + swayOffsets[i]
          let targetTilt = 0
          let talkBounce = 0

          if (autoOpen) {
            const chatter = isTyping ? Math.sin(t * 15) * 0.16 : Math.sin(t * 4.5) * 0.05
            targetLid = -0.78 + chatter
            targetYaw = angles[i] + Math.sin(t * 2.9) * 0.56
            targetTilt = Math.sin(t * 4.8) * 0.075
            talkBounce = Math.abs(Math.sin(t * 4.8)) * 0.13
            moving = true
          } else if (talkingNow && Math.abs(i - autoIndex) === 1) {
            // Adjacent bin tilts slightly toward speaker like it's listening!
            targetTilt = (i < autoIndex ? -1 : 1) * 0.045
            moving = true
          }

          const s = Math.max(0.01, reveal[i])
          root.scale.setScalar(s)
          const targetY = -1.58 + (1 - Math.min(1, reveal[i])) * 0.72 + hopOffsets[i] + talkBounce
          const smooth = autoOpen ? Math.min(0.28, blend) : blend
          moving = approach(root.position, "y", targetY, smooth) || moving
          moving = approach(body.rotation, "y", targetYaw, smooth) || moving
          moving = approach(body.rotation, "z", targetTilt, smooth) || moving
          moving = approach(lid.rotation, "x", targetLid, smooth) || moving
        })
        return moving
      }
    }).then(draw => {
      clearInterval(loaderInterval)
      if (!draw) {
        finishIntro()
        if (!stage.dataset.active) stageNote.textContent = "Select a bin to see what goes inside."
        return
      }
      if (!reduceMotion) {
        binTiles.forEach(t => {
          const lbl = t.querySelector("span")
          if (lbl) lbl.style.opacity = "0"
        })
      }

      // Bulletproof native Web Animations + rAF Van Drop-Off (zero CDN dependency!)
      const runVanDropoff = (manualReplay = false) => {
        if (signal?.aborted) return
        if (!manualReplay && (introDone || state.userTouched || stage.dataset.active)) {
          finishIntro()
          if (!state.userTouched && !stage.dataset.active && !opened.size) scheduleAutoTour(350)
          return
        }
        if (manualReplay) {
          stopAutoTour()
          cancelAnimationFrame(introRaf)
          introAnims.forEach(a => { try { a.cancel() } catch {} })
          introAnims = []
          introDone = false
          forceFullMotion = true
          state.userTouched = false
          opened.clear()
          stage.dataset.active = ""
          syncBinAria()
          for (let i = 0; i < 4; i++) {
            reveal[i] = 0
            const lbl = binTiles[i].querySelector("span")
            if (lbl) lbl.style.opacity = "0"
          }
          state.drawBins?.()
        }
        const totalMs = 2150
        if (vanIntro) {
          vanIntro.style.display = "flex"
          vanIntro.style.opacity = "1"
          const drive = vanIntro.animate(
            [
              { transform: "translateX(106%)", opacity: 0 },
              { transform: "translateX(84%)", opacity: 1, offset: 0.1 },
              { transform: "translateX(-92%)", opacity: 1, offset: 0.88 },
              { transform: "translateX(-118%)", opacity: 0 }
            ],
            { duration: totalMs, easing: "cubic-bezier(0.32, 0.04, 0.68, 0.96)", fill: "forwards" }
          )
          introAnims.push(drive)
          vanIntro.querySelectorAll(".hero-van-wheel").forEach(wheel => {
            introAnims.push(wheel.animate(
              [{ transform: "rotate(0deg)" }, { transform: "rotate(-780deg)" }],
              { duration: totalMs, easing: "linear", fill: "forwards" }
            ))
          })
          const svgEl = vanIntro.querySelector("svg")
          if (svgEl) {
            introAnims.push(svgEl.animate(
              [{ transform: "translateY(0px)" }, { transform: "translateY(-4px)" }, { transform: "translateY(0px)" }],
              { duration: 240, iterations: 9, easing: "ease-in-out" }
            ))
          }
        }
        // Drop bins sequentially from right to left behind the van: 3 -> 2 -> 1 -> 0
        const dropStartMs = [1540, 1180, 820, 460]
        const dropDurMs = 460
        const t0 = performance.now()
        const easeOutBack = t => {
          const c1 = 1.70158, c3 = c1 + 1
          return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
        }
        function step(now) {
          if (signal?.aborted || introDone) return
          const elapsed = now - t0
          for (let idx = 0; idx < 4; idx++) {
            const p = Math.max(0, Math.min(1, (elapsed - dropStartMs[idx]) / dropDurMs))
            reveal[idx] = p > 0 ? Math.max(0.01, easeOutBack(p)) : 0
            const lbl = binTiles[idx].querySelector("span")
            if (lbl) lbl.style.opacity = String(Math.min(1, p * 1.4))
          }
          state.drawBins?.()
          if (elapsed < totalMs + 180) {
            introRaf = requestAnimationFrame(step)
          } else {
            finishIntro()
            if (!state.userTouched && !stage.dataset.active && !opened.size) scheduleAutoTour(320)
          }
        }
        introRaf = requestAnimationFrame(step)
      }

      if (replayBtn) {
        replayBtn.onclick = () => runVanDropoff(true)
      }
      if (toggleBanterBtn) {
        toggleBanterBtn.onclick = () => {
          banterPaused = !banterPaused
          toggleBanterBtn.setAttribute("aria-pressed", String(!banterPaused))
          toggleBanterBtn.textContent = banterPaused ? "▶ Play bin chat" : "⏸ Pause bin chat"
          if (banterPaused) {
            stopAutoTour()
          } else {
            state.userTouched = false
            opened.clear()
            syncBinAria()
            scheduleAutoTour(180)
          }
        }
      }

      if (reduceMotion) {
        finishIntro()
        // Even under Windows OS Reduced Motion, play the gentle non-spinning banter cloud automatically!
        scheduleAutoTour(550)
        return
      }

      // Wait until the 5-strip transition curtain finishes ("idle") so the van drive-by is 100% visible!
      const curtain = page.closest(".shell")?.querySelector(".bc-transition")
      if (curtain && curtain.dataset.phase !== "idle") {
        let launched = false
        const goOnce = () => {
          if (launched) return
          launched = true
          obs.disconnect()
          clearTimeout(fallbackTimer)
          setTimeout(() => runVanDropoff(false), 120)
        }
        const obs = new MutationObserver(() => {
          if (curtain.dataset.phase === "idle") goOnce()
        })
        obs.observe(curtain, { attributes: true, attributeFilter: ["data-phase"] })
        const fallbackTimer = setTimeout(goOnce, 1250)
        signal?.addEventListener("abort", () => { obs.disconnect(); clearTimeout(fallbackTimer) }, { once: true })
      } else {
        setTimeout(() => runVanDropoff(false), 160)
      }
    })

    binTiles.forEach((tile, i) => {
      const name = tile.dataset.bin
      turnModel(tile, delta => {
        dragging = true
        finishIntro()
        stopAutoTour()
        state.userTouched = true
        angles[i] += delta
        state.drawBins?.()
        clearTimeout(state.dragEndTimer)
        state.dragEndTimer = setTimeout(() => { dragging = false }, 350)
      }, () => {
        finishIntro()
        stopAutoTour()
        state.userTouched = true
        if (stage.dataset.active) {
          const wasActive = stage.dataset.active === name
          stage.dataset.active = ""
          opened.clear()
          if (!wasActive) opened.add(name)
        } else if (opened.has(name)) {
          opened.delete(name)
        } else {
          opened.add(name)
        }
        syncBinAria()
        state.drawBins?.()
        if (stageNote) {
          if (opened.has(name)) {
            const extra = opened.size > 1 ? ` (${opened.size} lids open)` : ""
            stageNote.textContent = `${STREAM_INFO[name]}${extra}`
          } else if (opened.size) {
            const last = Array.from(opened).pop()
            stageNote.textContent = STREAM_INFO[last]
          } else {
            stageNote.textContent = DEFAULT_NOTE
            state.userTouched = false
            scheduleAutoTour(1100)
          }
        }
      })
    })

    signal?.addEventListener("abort", () => {
      clearInterval(loaderInterval)
      stopAutoTour()
      finishIntro()
    }, { once: true })

    const ward48Btn = find("#ward-48")
    if (ward48Btn) {
      ward48Btn.onclick = () => {
        area.click()
        activateWard48()
        input.focus()
      }
    }
    const otherWardMenu = find("#other-ward")
    if (otherWardMenu) {
      otherWardMenu.onclick = () => {
        area.click()
        showOtherWard()
      }
    }
    const otherBtn = find("#other")
    if (otherBtn) otherBtn.onclick = () => showOtherWard()
    const confirmBtn = find("#confirm")
    if (confirmBtn) {
      confirmBtn.onclick = () => {
        activateWard48()
        send()
        input.focus()
      }
    }
    input.oninput = () => {
      clear()
      state.query = input.value
      if (state.query.trim().length >= 2) state.timer = setTimeout(() => send(), 220)
    }
    find("form").onsubmit = event => {
      event.preventDefault()
      if (input.value.trim().length < 2) {
        clear()
        const panel = make("div", undefined, "stage-panel")
        make("p", "Enter at least two characters to search.", "result-heading", panel)
        input.focus()
        return
      }
      search(input.value)
    }
    const quick = find(".quick")
    for (const item of QUICK_STICKERS) {
      const button = document.createElement("button")
      button.type = "button"
      button.innerHTML = `<span class="sticker-ico" aria-hidden="true">${item.svg}</span><span class="sticker-lbl">${item.name}</span>`
      button.onclick = () => { search(item.name); input.focus() }
      quick.append(button)
    }

    // Wire Interactive Ward 48 5-Question Sorting Quiz
    const quizRaw = find("#quiz-data")
    const quizApp = find("#quiz-app")
    const quizRestart = find("#quiz-restart")
    if (quizRaw && quizApp) {
      let bank = []
      try { bank = JSON.parse(quizRaw.textContent) } catch { bank = [] }
      let round = [], qIdx = 0, score = 0, safetyOk = 0, safetyTotal = 0, answered = false

      function pickRound() {
        const traps = bank.filter(q => q.is_safety_trap).sort(() => Math.random() - 0.5)
        const regular = bank.filter(q => !q.is_safety_trap).sort(() => Math.random() - 0.5)
        round = [...traps.slice(0, 2), ...regular.slice(0, 3)].sort(() => Math.random() - 0.5)
        qIdx = 0; score = 0; safetyOk = 0; safetyTotal = round.filter(q => q.is_safety_trap).length; answered = false
        renderQuiz()
      }

      function renderQuiz() {
        if (!round.length) return
        if (qIdx >= round.length) {
          const pct = Math.round((100 * score) / round.length)
          const tier = pct >= 80 && safetyOk === safetyTotal ? "Ward 48 Ready" : pct >= 60 ? "Almost There" : "Keep Practicing"
          quizApp.innerHTML =
            `<div class="quiz-summary">` +
              `<span class="quiz-tier-badge">${tier}</span>` +
              `<h3>You sorted ${score} of ${round.length} items right (${pct}%)</h3>` +
              `<p>Safety &amp; contamination traps caught: <strong>${safetyOk} / ${safetyTotal}</strong>. When an item is oil-soaked or unverified, choosing <em>Not sure / Verify</em> keeps Ward 48 dry recyclables uncontaminated.</p>` +
              `<button type="button" class="primary" id="quiz-again">Play another 5-item round →</button>` +
            `</div>`
          const again = quizApp.querySelector("#quiz-again")
          if (again) again.onclick = pickRound
          if (typeof bcAnimateSwap === "function") bcAnimateSwap(quizApp.firstElementChild, { y: 12, duration: 0.4 })
          return
        }
        const q = round[qIdx]
        answered = false
        const pct = Math.round((100 * qIdx) / round.length)
        quizApp.innerHTML =
          `<div class="quiz-card">` +
            `<div class="quiz-top">` +
              `<span class="quiz-step">Question ${qIdx + 1} of ${round.length}</span>` +
              `<div class="quiz-bar"><i style="width:${pct}%"></i></div>` +
              `<span class="quiz-score">Score: ${score}/${qIdx}</span>` +
            `</div>` +
            `<div class="quiz-prompt-row">` +
              `<h3>${q.prompt}</h3>` +
              `<span class="quiz-hindi">${q.hindi_hint}</span>` +
            `</div>` +
            `<p class="quiz-context">${q.context}</p>` +
            `<div class="quiz-choices">` +
              `<button type="button" class="q-choice" data-pick="Wet">Wet (Green)</button>` +
              `<button type="button" class="q-choice" data-pick="Dry">Dry (Blue)</button>` +
              `<button type="button" class="q-choice" data-pick="Sanitary">Sanitary (Red)</button>` +
              `<button type="button" class="q-choice" data-pick="Special care">Special care (Black)</button>` +
              `<button type="button" class="q-choice" data-pick="Unknown">Not sure / Verify</button>` +
            `</div>` +
            `<div class="quiz-feedback" hidden></div>` +
          `</div>`
        const fb = quizApp.querySelector(".quiz-feedback")
        quizApp.querySelectorAll(".q-choice").forEach(btn => {
          btn.onclick = () => {
            if (answered) return
            answered = true
            const pick = btn.dataset.pick
            const ok = pick === q.expected
            if (ok) score++
            if (q.is_safety_trap && ok) safetyOk++
            quizApp.querySelectorAll(".q-choice").forEach(b => {
              b.disabled = true
              if (b.dataset.pick === q.expected) b.dataset.state = "correct"
              else if (b === btn && !ok) b.dataset.state = "wrong"
            })
            if (fb) {
              fb.hidden = false
              fb.dataset.ok = ok ? "true" : "false"
              fb.innerHTML =
                `<strong>${ok ? "Spot on!" : `Actually: ${q.expected === "Unknown" ? "Unknown (Verify first)" : q.expected}`}</strong>` +
                `<p>${q.explanation}</p>` +
                `<div class="quiz-fb-foot"><span class="quiz-basis">${q.legal_basis}</span>` +
                `<button type="button" class="primary quiz-next">${qIdx + 1 < round.length ? "Next item →" : "See my score →"}</button></div>`
              fb.querySelector(".quiz-next").onclick = () => { qIdx++; renderQuiz() }
              if (typeof bcAnimateSwap === "function") bcAnimateSwap(fb, { y: 8, duration: 0.32 })
            }
          }
        })
      }
      if (quizRestart) quizRestart.onclick = pickRound
      pickRound()
    }
  }

  if (data?.seq !== state.seq || data.coverage !== "confirmed") return
  clearTimeout(state.loadingTimer)
  results.replaceChildren()
  if (data.category) {
    const g = data.guidance || {}
    setActiveBin(data.category)
    const card = make("div", undefined, "result-card")
    card.dataset.stream = STREAM_KEYS[data.category] || "unknown"

    const row = make("div", undefined, "stream-row", card)
    const badges = make("div", undefined, "stream-badges", row)
    make("span", data.category, "stream-badge", badges)
    if (g.bin_label) make("span", g.bin_label, "bin-pill", badges)
    if (data.id || g.rule_id) make("span", data.id || g.rule_id, "rule-code", row)

    make("p", data.item, "result-item", card)
    if (g.legal_basis) make("p", g.legal_basis, "legal-basis", card)

    const grid = make("div", undefined, "answer-grid", card)

    const prepBox = make("div", undefined, "prep-box", grid)
    make("h3", "How to prepare", undefined, prepBox)
    if (Array.isArray(g.prep_steps) && g.prep_steps.length) {
      const ul = make("ul", undefined, "prep-list", prepBox)
      for (const step of g.prep_steps) make("li", step, undefined, ul)
    } else if (STREAM_INFO[data.category]) {
      make("p", STREAM_INFO[data.category], "guidance-note", prepBox)
    }
    if (g.do_not) make("p", g.do_not, "avoid-note", prepBox)

    const metaCol = make("div", undefined, "meta-col", grid)
    appendHandoverBox(metaCol, g.handover_note, g.bmc_portal_url)
    if (Array.isArray(data.sources) && data.sources.length) {
      const links = make("div", undefined, "source-links", metaCol)
      data.sources.forEach((url, index) => {
        const link = make("a", index ? "Battery rules ↗" : "Official source ↗", undefined, links)
        link.href = url
        link.target = "_blank"
        link.rel = "noopener noreferrer"
      })
    }

    const foot = make("div", undefined, "result-foot", card)
    action("Search again", () => { clear(); search("") }, "reset-btn", foot)
    const studioLink = make("a", `Browse ${data.category} bin in 3D →`, "result-secondary-link", foot)
    studioLink.href = "/bins?stream=" + encodeURIComponent(data.category)
    studioLink.target = "_self"

    if (typeof bcAnimateSwap === "function") bcAnimateSwap(card, { y: 14, duration: 0.44 })
  } else if (state.query.trim()) {
    if (data.prompt) askCondition(data.prompt)
    else if (!data.matches.length) unknown(data.reason, data.guidance)
    else {
      setActiveBin("")
      const panel = make("div", undefined, "stage-panel")
      const header = make("div", undefined, "stage-header", panel)
      make("span", "Step 1 of 2 · Choose match", "stage-pill", header)
      action("Clear", () => { clear(); search("") }, "stage-clear", header)
      make("h2", "Choose your item", "result-heading", panel)
      const list = make("div", undefined, "option-list", panel)
      for (const match of data.matches) action(match.item, () => clarify(match), "option", list)
      if (typeof bcAnimateSwap === "function") {
        bcAnimateSwap(panel, { y: 12, duration: 0.36 })
        bcAnimateSwap(list.querySelectorAll(".option"), { y: 8, duration: 0.34, stagger: 0.05 })
      }
    }
  } else {
    setActiveBin("")
  }
}
