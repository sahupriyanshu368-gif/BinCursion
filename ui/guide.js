function renderPage({ parentElement, data, setStateValue }) {
  const find = selector => parentElement.querySelector(selector)
  const page = find(".page")
  const hero = find(".hero-band")
  const shelf = find(".bin-shelf")
  const input = find("input")
  const results = find("#results")
  const intro = find("#intro")
  const area = find("#area")
  const stage = find(".hero-stage")
  const stageNote = find("#stage-note")
  const binTiles = Array.from(parentElement.querySelectorAll(".bin-tile"))
  const state = page.guideState ??= { seq: 0, query: "", ward: "48", previewBin: "" }

  const DEFAULT_NOTE = "Four household streams for Ward 48. Search above or select any bin."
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
    if (stageNote) {
      if (noteText) stageNote.textContent = noteText
      else if (category && STREAM_INFO[category]) stageNote.textContent = STREAM_INFO[category]
      else stageNote.textContent = DEFAULT_NOTE
    }
  }

  function clear() {
    clearTimeout(state.timer)
    state.seq++
    state.previewBin = ""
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
    intro.textContent = "Search 60 verified Ward 48 rules in English, Hindi or Hinglish — press Enter or pick a suggestion."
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

  function unknown() {
    setActiveBin("Unknown")
    const card = make("div", undefined, "result-card")
    card.dataset.stream = "unknown"
    const row = make("div", undefined, "stream-row", card)
    make("span", "Unknown", "stream-badge", row)
    make("p", "Rule could not be verified", "result-item", card)
    make("p", "Try a more specific item name or check with your local waste collector before disposing.", "guidance-note", card)
    const handover = make("div", undefined, "handover-note", card)
    make("strong", "Local handover", undefined, handover)
    handover.append("Ward 48 handover point and pickup time are unverified.")
  }

  function clarify(match) {
    clear()
    const card = make("div", undefined, "clarify-card")
    make("h2", "Does this describe your item?", undefined, card)
    make("p", match.item, undefined, card)
    const actions = make("div", undefined, "clarify-actions", card)
    action("Yes, show guidance", () => send({ id: match.id, confirmed: true }), "primary", actions).focus()
    action("I’m not sure", () => { clear(); unknown() }, "option", actions)
  }

  if (!state.ready) {
    state.ready = true
    activateWard48()
    const shell = parentElement.querySelector(".shell")
    const scrollSignal = shell?.listeners?.signal
    if (hero && shelf) {
      let ticking = false
      const updateLift = () => {
        ticking = false
        const rect = hero.getBoundingClientRect()
        const scrolled = Math.max(0, -rect.top)
        const progress = Math.min(1, scrolled / Math.max(rect.height, 1))
        shelf.style.setProperty("--scroll-lift", `${(-progress * 20).toFixed(1)}px`)
      }
      document.addEventListener("scroll", () => {
        if (!ticking) {
          ticking = true
          requestAnimationFrame(updateLift)
        }
      }, { signal: scrollSignal, capture: true, passive: true })
    }

    for (const tile of binTiles) {
      tile.onclick = () => {
        const chosen = tile.dataset.bin
        if (state.previewBin === chosen) {
          state.previewBin = ""
          setActiveBin("")
        } else {
          state.previewBin = chosen
          setActiveBin(chosen)
        }
      }
    }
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
      search(input.value)
    }
    const quick = find(".quick")
    for (const name of ["Battery", "Banana peel", "Newspaper", "Plastic bottle", "Sanitary pad"]) {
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
    state.previewBin = ""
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
  } else if (state.query.trim()) {
    if (!data.matches.length) unknown()
    else {
      setActiveBin("")
      make("h2", "Choose your item", "result-heading")
      const list = make("div", undefined, "option-list")
      for (const match of data.matches) action(match.item, () => clarify(match), "option", list)
    }
  } else {
    setActiveBin("")
  }
}
