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

  const DEFAULT_NOTE = "Tap a bin to move its lid. Drag to rotate."
  const introCopy = state.introCopy ??= intro.textContent
  const STREAM_INFO = {
    "Wet": "Wet: food scraps, fruit peels and tea leaves.",
    "Dry": "Dry: clean paper, cardboard and dry packaging.",
    "Special care": "Special care: keep batteries separate for an authorised collector.",
    "Sanitary": "Sanitary: wrap used pads securely and keep separate.",
    "Unknown": "No bin highlighted. Verify before disposing."
  }
  const STREAM_KEYS = {
    "Wet": "wet",
    "Dry": "dry",
    "Special care": "special-care",
    "Sanitary": "sanitary"
  }

  function setActiveBin(category, noteText) {
    if (stage) stage.dataset.active = category || ""
    for (const tile of binTiles) {
      const selected = Boolean(category) && tile.dataset.bin === category
      tile.setAttribute("aria-pressed", selected ? "true" : "false")
    }
    state.drawBins?.()
    if (stageNote) {
      if (noteText) stageNote.textContent = noteText
      else if (category && STREAM_INFO[category]) stageNote.textContent = STREAM_INFO[category]
      else stageNote.textContent = find(".bin-shelf").classList.contains("model-unavailable")
        ? "Select a bin to see what goes inside." : DEFAULT_NOTE
    }
  }

  function clear() {
    clearTimeout(state.timer)
    state.seq++
    results.replaceChildren()
    setActiveBin("")
  }

  function send(extra = {}) {
    clear()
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

  function unknown(reason) {
    setActiveBin("Unknown")
    const card = make("div", undefined, "result-card")
    card.dataset.stream = "unknown"
    const row = make("div", undefined, "stream-row", card)
    make("span", "Unknown", "stream-badge", row)
    make("p", "Rule could not be verified", "result-item", card)
    make("p", reason || "Try a more specific item name or check with your local waste collector before disposing.", "guidance-note", card)
    const handover = make("div", undefined, "handover-note", card)
    make("strong", "Local handover", undefined, handover)
    handover.append("Ward 48 handover point and pickup time are unverified.")
    action("Search again", () => { clear(); search("") }, "reset-btn", card)
    if (typeof bcAnimateSwap === "function") bcAnimateSwap(card, { y: 14, duration: 0.44 })
  }

  function askCondition(prompt) {
    setActiveBin("")
    const card = make("div", undefined, "clarify-card condition-check")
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
    const angles = [-.33, -.2, .22, .34]
    const closed = new Set()
    modelScene(find(".bin-shelf canvas"), 8.8, 4.2, ({scene, tools, draw}) => {
      state.drawBins = draw
      const bins = binTiles.map((tile, i) => {
        const bin = buildBin(tools, scene, tile.dataset.bin)
        bin.root.position.set((i - 1.5)*2.2, -1.65, 0)
        bin.lid.rotation.x = -.34
        return bin
      })
      return blend => {
        let moving = false
        bins.forEach(({lid, body}, i) => {
          const name = binTiles[i].dataset.bin
          const chosen = stage.dataset.active === name
          const open = stage.dataset.active ? chosen : !closed.has(name)
          body.rotation.y = angles[i]
          moving = approach(lid.rotation,"x",open ? (chosen ? -1.02 : -.34) : 0,blend) || moving
        })
        return moving
      }
    }).then(draw => {
      if (!draw && !stage.dataset.active) stageNote.textContent = "Select a bin to see what goes inside."
    })
    binTiles.forEach((tile, i) => {
      const name = tile.dataset.bin
      turnModel(tile, delta => {
        angles[i] += delta
        state.drawBins?.()
      }, () => {
        if (stage.dataset.active === name) {
          closed.add(name)
          setActiveBin("")
        } else {
          closed.delete(name)
          setActiveBin(name)
        }
      })
    })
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
        make("p", "Enter at least two characters to search.", "result-heading")
        input.focus()
        return
      }
      search(input.value)
    }
    const quick = find(".quick")
    for (const name of ["Banana peel", "Pizza box", "Sanitary pad", "Battery"]) {
      const button = document.createElement("button")
      button.type = "button"
      button.textContent = name
      button.onclick = () => { search(name); input.focus() }
      quick.append(button)
    }
  }

  if (data?.seq !== state.seq || data.coverage !== "confirmed") return
  results.replaceChildren()
  if (data.category) {
    setActiveBin(data.category)
    const card = make("div", undefined, "result-card")
    card.dataset.stream = STREAM_KEYS[data.category] || "unknown"
    const row = make("div", undefined, "stream-row", card)
    make("span", data.category, "stream-badge", row)
    make("p", data.item, "result-item", card)
    if (data.category === "Special care") {
      make("p", "Keep separate from regular waste. Hand over to an authorised collector.", "guidance-note", card)
    } else if (data.category === "Sanitary") {
      make("p", "Wrap securely and keep separate from wet and dry waste.", "guidance-note", card)
    } else if (STREAM_INFO[data.category]) {
      make("p", STREAM_INFO[data.category], "guidance-note", card)
    }
    const handover = make("div", undefined, "handover-note", card)
    make("strong", "Local handover", undefined, handover)
    handover.append("Ward 48 handover point and pickup time are unverified.")
    if (Array.isArray(data.sources) && data.sources.length) {
      const links = make("div", undefined, "source-links", card)
      data.sources.forEach((url, index) => {
        const link = make("a", index ? "Battery rules ↗" : "Official source ↗", undefined, links)
        link.href = url
        link.target = "_blank"
        link.rel = "noopener noreferrer"
      })
    }
    action("Search again", () => { clear(); search("") }, "reset-btn", card)
    if (typeof bcAnimateSwap === "function") bcAnimateSwap(card, { y: 14, duration: 0.44 })
  } else if (state.query.trim()) {
    if (data.prompt) askCondition(data.prompt)
    else if (!data.matches.length) unknown(data.reason)
    else {
      setActiveBin("")
      make("h2", "Choose your item", "result-heading")
      const list = make("div", undefined, "option-list")
      for (const match of data.matches) action(match.item, () => clarify(match), "option", list)
      if (typeof bcAnimateSwap === "function") {
        bcAnimateSwap(list.querySelectorAll(".option"), { y: 10, duration: 0.36, stagger: 0.05 })
      }
    }
  } else {
    setActiveBin("")
  }
}
