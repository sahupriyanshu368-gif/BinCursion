function renderPage({ parentElement, data }) {
  const root = parentElement.querySelector(".bins-page")
  if (!root) return

  const find = selector => root.querySelector(selector)
  const host = root.closest(".shell")
  const hi = () => host.dataset.lang === "hi"
  const { groupsHi, hindi } = binTranslations

  const dataNode = find("#bins-catalog-data")
  let catalog = []
  try {
    catalog = dataNode ? JSON.parse(dataNode.textContent) : []
  } catch {
    catalog = []
  }

  const STREAM_INFO = {
    "Wet": {
      key: "wet",
      img: "/app/static/bins/green.webp",
      labelEn: "Wet",
      labelHi: "गीला कचरा",
      shortEn: "Green bin",
      shortHi: "हरा डिब्बा",
      descEn: "Peels, tea leaves & cooked leftovers",
      descHi: "छिलके, चायपत्ती और बचा खाना",
      heading: "Wet waste bin studio",
      summary: "Biodegradable kitchen peels, cooked leftovers, loose tea leaves and wilted flowers. Drain excess liquid and remove wrappers before disposing.",
      keywords: "wet gila geela green organic compost kitchen"
    },
    "Dry": {
      key: "dry",
      img: "/app/static/bins/blue.webp",
      labelEn: "Dry",
      labelHi: "सूखा कचरा",
      shortEn: "Blue bin",
      shortHi: "नीला डिब्बा",
      descEn: "Clean paper, cardboard, bottles & metal",
      descHi: "साफ़ कागज़, गत्ता, बोतल और धातु",
      heading: "Dry waste bin studio",
      summary: "Clean, dry paper, cardboard, rinsed PET bottles, metal caps and intact glass jars. Keep oil and food residue out of dry recyclables.",
      keywords: "dry sukha sookha blue recyclable paper plastic glass metal"
    },
    "Sanitary": {
      key: "sanitary",
      img: "/app/static/bins/red.webp",
      labelEn: "Sanitary",
      labelHi: "सैनिटरी",
      shortEn: "Red bin",
      shortHi: "लाल डिब्बा",
      descEn: "Wrapped diapers, pads & hygiene items",
      descHi: "लपेटे हुए डायपर, पैड और स्वच्छता कचरा",
      heading: "Sanitary waste bin studio",
      summary: "Used diapers, disposable menstrual pads, tampons and hygiene items. Always wrap securely before placing in the red sanitary stream.",
      keywords: "sanitary hygiene red diaper pad napkin wrapped"
    },
    "Special care": {
      key: "special-care",
      img: "/app/static/bins/black.webp",
      labelEn: "Hazardous / Special care",
      labelHi: "खतरनाक / विशेष देखभाल",
      shortEn: "Black bin",
      shortHi: "काला डिब्बा",
      descEn: "Batteries, CFL bulbs, medicines & paint",
      descHi: "बैटरियाँ, सीएफ़एल बल्ब, दवाएँ और पेंट",
      heading: "Hazardous / Special care studio",
      summary: "Spent household batteries, expired tablets, CFL bulbs, tube lights and paint cans. Keep separate from regular waste and use an authorised collector.",
      keywords: "hazardous special care khatarnak black battery bulb medicine paint chemical sharps"
    }
  }

  const GROUP_ICONS = {
    "All": '<path d="M4 6h16M4 12h16M4 18h16"/>',
    "Fruit & vegetable peels": '<path d="M12 20c5 0 8-4 8-9 0-4-3-7-8-7s-8 3-8 7c0 5 3 9 8 9Z"/><path d="M12 4c1-2 3-2 4-2"/>',
    "Cooked leftovers & kitchen": '<path d="M4 12h16a8 8 0 0 1-16 0Z"/><path d="M8 8c0-1.5 1-2.5 1-4M12 8c0-1.5 1-2.5 1-4M16 8c0-1.5 1-2.5 1-4"/>',
    "Tea, coffee & flowers": '<path d="M17 8h1a3 3 0 0 1 0 6h-1"/><path d="M4 8h13v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8Z"/>',
    "Paper & cardboard": '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/>',
    "Plastics & packaging": '<path d="M9 3h6M10 3v3l-3 4v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9l-3-4V3"/>',
    "Glass & metal": '<rect x="6" y="4" width="12" height="16" rx="2"/><path d="M6 9h12M9 4V2h6v2"/>',
    "Diapers": '<path d="M12 3 4 7v6c0 5 3.5 7.5 8 8 4.5-.5 8-3 8-8V7l-8-4Z"/>',
    "Menstrual & hygiene": '<rect x="5" y="4" width="14" height="16" rx="5"/><path d="M9 12h6"/>',
    "Batteries": '<rect x="5" y="6" width="14" height="14" rx="2"/><path d="M9 6V3h6v3M12 10v6M9 13h6"/>',
    "Bulbs & tubes": '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2Z"/>',
    "Medicines & household hazards": '<path d="M10.5 3.5 20.5 13.5a4.95 4.95 0 1 1-7 7L3.5 10.5a4.95 4.95 0 0 1 7-7Z"/><path d="m8.5 8.5 7 7"/>'
  }

  const QUICK_EXAMPLES = [
    { en: "Banana peel", hi: "केले का छिलका", img: "/app/static/items/banana-peel.webp" },
    { en: "Orange peel", hi: "संतरे का छिलका", img: "/app/static/items/orange-peel.webp" },
    { en: "Chai patti", hi: "चाय पत्ती", img: "/app/static/items/tea-leaves.webp" },
    { en: "Cardboard", hi: "अख़बार", img: "/app/static/items/cardboard.webp" },
    { en: "Battery", hi: "बैटरी", img: "/app/static/items/batteries.webp" }
  ]

  function normalizeQuery(text) {
    return (text || "").normalize("NFKC").toLowerCase().replace(/-/g, " ").replace(/\s+/g, " ").trim()
  }

  const urlParams = (() => {
    try {
      const sp = new URLSearchParams(window.location.search)
      const s = sp.get("stream") || ""
      return { stream: STREAM_INFO[s] ? s : "", q: (sp.get("q") || "").slice(0, 60) }
    } catch {
      return { stream: "", q: "" }
    }
  })()

  const initialStream = data?.stream && STREAM_INFO[data.stream] ? data.stream : urlParams.stream
  const initialQuery = (data?.q || urlParams.q || "").trim()

  const state = root.binsState ??= {
    stream: initialStream,
    group: "All",
    query: initialQuery,
    lidDeg: 22
  }

  const switcher = find("#bins-switcher")
  const quickChips = find("#bins-quick-chips")
  const heroResults = find("#bins-hero-results")
  const heroCount = find("#bins-hero-count")
  const heroGallery = find("#bins-hero-gallery")
  const heroClear = find("#bins-hero-clear")
  const pickPrompt = find("#bins-pick-prompt")
  const studioBand = find("#bins-studio-band")
  const resultsBand = find("#bins-results-band")
  const subgrid = find("#bins-subgrid")
  const gallery = find("#bins-gallery")
  const heading = find("#bins-heading")
  const summary = find("#bins-summary")
  const streamPill = find("#bins-stream-pill")
  const homeCta = find("#bins-home-cta")
  const quizCta = find("#bins-quiz-cta")
  const countNode = find("#bins-count")
  const searchInput = find("#bins-search")
  const searchClear = find("#bins-search-clear")
  const clearCatBtn = find("#bins-clear-cat")
  const resetFiltersBtn = find("#bins-reset-filters")
  const canvas = find("#bin-3d-canvas")
  const fallbackImg = find("#bin-3d-fallback")
  const hintNode = find("#studio-hint")
  const lidSlider = find("#lid-slider")
  const lidDegNode = find("#lid-deg")
  const lidBtns = Array.from(root.querySelectorAll("[data-lid]"))
  const reset3dBtn = find("#bin-3d-reset")

  let viewer3d = null
  let viewerBooted = false
  let manualOpen = false

  function iconSvg(name) {
    const paths = GROUP_ICONS[name] || GROUP_ICONS.All
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`
  }

  function setLidDegrees(deg) {
    const clamped = Math.max(0, Math.min(75, Number(deg) || 0))
    state.lidDeg = clamped
    if (lidSlider) lidSlider.value = String(clamped)
    if (lidDegNode) lidDegNode.textContent = `${clamped}°`
    for (const btn of lidBtns) {
      btn.setAttribute("aria-pressed", Number(btn.dataset.lid) === clamped ? "true" : "false")
    }
    viewer3d?.draw()
  }

  async function ensure3DViewer() {
    if (viewerBooted || !state.stream) return
    viewerBooted = true
    let angle = -0.32
    const draw = await modelScene(canvas, 2.75, 4.5, ({ scene, tools, draw }) => {
      const bins = new Map()
      viewer3d = { draw }
      return blend => {
        const active = state.stream || "Wet"
        if (!bins.has(active)) bins.set(active, buildBin(tools, scene, active))
        for (const [name, bin] of bins) bin.root.visible = name === active
        const { root: binRoot, body, lid } = bins.get(active)
        const t = performance.now() / 1000
        const alive = !bcReducedMotion()
        // Playful Home-style living bin motion: gentle bounce, sway, dance spin & lid chatter!
        const danceCycle = t % 6.5
        const spinPhase = alive && danceCycle > 4.6 ? Math.min(1, (danceCycle - 4.6) / 1.35) : 0
        const spinEase = spinPhase < 0.5 ? 2 * spinPhase * spinPhase : 1 - Math.pow(-2 * spinPhase + 2, 2) / 2
        const lidWave = alive ? (0.32 + 0.34 * Math.abs(Math.sin(t * 2.1))) : 0.38
        const targetLid = manualOpen ? -1.18 : -lidWave
        const targetBounce = alive ? Math.abs(Math.sin(t * 2.6)) * 0.085 : 0
        const targetTilt = alive ? Math.sin(t * 1.9) * 0.045 : 0
        const targetYaw = angle + (alive ? Math.sin(t * 1.25) * 0.24 + spinEase * Math.PI * 2 : 0)

        binRoot.position.y = -1.62 + targetBounce
        body.rotation.y = targetYaw
        body.rotation.z = targetTilt
        approach(lid.rotation, "x", targetLid, blend)
        return alive
      }
    })
    if (!draw) {
      hintNode.textContent = hi() ? "3डी उपलब्ध नहीं है। स्थिर चित्र दिखाया गया है।" : "3D unavailable. Showing a still preview."
      return
    }
    hintNode.textContent = hi() ? "घुमाने के लिए खींचें · ढक्कन खोलने के लिए दबाएँ" : "Drag to rotate · Tap to open lid"
    turnModel(canvas, delta => {
      angle += delta
      draw()
    }, () => {
      manualOpen = !manualOpen
      setLidDegrees(manualOpen ? 72 : 0)
    })
    if (reset3dBtn) reset3dBtn.onclick = () => { angle = -0.32; draw() }
  }

  function editDistance(a, b) {
    const m = a.length, n = b.length
    if (Math.abs(m - n) > 2) return 3
    const dp = Array.from({ length: m + 1 }, () => new Uint8Array(n + 1))
    for (let i = 0; i <= m; i++) dp[i][0] = i
    for (let j = 0; j <= n; j++) dp[0][j] = j
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1
        let best = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost)
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          best = Math.min(best, dp[i - 2][j - 2] + 1)
        }
        dp[i][j] = best
      }
    }
    return dp[m][n]
  }

  const hayCache = new WeakMap()
  function entryHaystack(entry) {
    let cached = hayCache.get(entry)
    if (cached) return cached
    const itemEn = normalizeQuery(entry.item)
    const itemHi = normalizeQuery(entry.hi)
    const aliasList = String(entry.aliases || "")
      .split(/[,;|/]+/)
      .map(s => normalizeQuery(s))
      .filter(Boolean)
    const primary = [itemEn, itemHi, ...aliasList, normalizeQuery(entry.id)].filter(Boolean)
    const text = primary.join(" ")
    const tokens = Array.from(new Set(text.split(" ").filter(tok => tok.length >= 2)))
    cached = { itemEn, itemHi, aliasList, primary, text, tokens }
    hayCache.set(entry, cached)
    return cached
  }

  function wordScore(word, hay) {
    for (const tok of hay.tokens) {
      if (tok === word) return 90
      if (word.length >= 3 && tok.startsWith(word)) return 76
    }
    if (hay.text.includes(word)) return 64
    if (word.length < 4) return 0
    const maxDist = word.length <= 6 ? 1 : 2
    let best = 0
    for (const tok of hay.tokens) {
      if (tok.length < 3 || Math.abs(tok.length - word.length) > maxDist) continue
      if (tok[0] !== word[0] && tok.length <= 5 && word.length <= 5) continue
      const d = editDistance(word, tok)
      if (d <= maxDist) {
        const sc = 56 - d * 12
        if (sc > best) best = sc
      }
    }
    return best
  }

  function scoreEntry(entry, normQ) {
    if (!normQ) return 1
    const hay = entryHaystack(entry)
    if (hay.itemEn === normQ || hay.itemHi === normQ || hay.aliasList.includes(normQ)) return 140
    if (hay.itemEn.startsWith(normQ) || hay.itemHi.startsWith(normQ) || hay.aliasList.some(a => a.startsWith(normQ))) {
      return 120 - Math.min(20, hay.itemEn.length * 0.2)
    }
    const words = normQ.split(" ").filter(Boolean)
    let sum = 0
    for (const w of words) {
      const ws = wordScore(w, hay)
      if (!ws) return 0
      sum += ws
    }
    const avg = sum / words.length
    // Prefer everyday concise items (e.g. AA/AAA household battery) over niche long descriptions
    const commonBoost = /\b(aa|aaa|banana|orange|tea leaves|newspaper|cardboard|sanitary pad|diaper|pet)\b/.test(hay.itemEn) ? 6 : 0
    return avg + commonBoost - Math.min(14, hay.itemEn.length * 0.15)
  }

  function rankedMatches(list, normQ, limit = 0) {
    if (!normQ) return list
    const scored = []
    for (const entry of list) {
      const score = scoreEntry(entry, normQ)
      if (score > 0) scored.push({ entry, score })
    }
    scored.sort((a, b) => b.score - a.score || a.entry.item.length - b.entry.item.length)
    const results = scored.map(row => row.entry)
    return limit > 0 ? results.slice(0, limit) : results
  }

  function entryMatches(entry, normQ) {
    return scoreEntry(entry, normQ) > 0
  }

  function renderQuickChips() {
    if (!quickChips) return
    quickChips.replaceChildren()
    for (const pair of QUICK_EXAMPLES) {
      const label = hi() ? pair.hi : pair.en
      const chip = document.createElement("button")
      chip.type = "button"
      chip.className = "bins-qchip"
      chip.innerHTML = `<img class="bins-qchip-ico" src="${pair.img}" alt="" width="30" height="24" loading="lazy" decoding="async"><span class="bins-qchip-lbl">${label}</span>`
      chip.onclick = () => {
        state.query = label
        if (searchInput) searchInput.value = label
        renderAll()
      }
      quickChips.append(chip)
    }
  }

  function renderSubgroups() {
    subgrid.replaceChildren()
    if (!state.stream) {
      subgrid.hidden = true
      return
    }
    subgrid.hidden = false
    const items = catalog.filter(entry => entry.category === state.stream)
    const groupCounts = new Map([["All", items.length]])
    for (const entry of items) {
      groupCounts.set(entry.group, (groupCounts.get(entry.group) || 0) + 1)
    }
    for (const [groupName, count] of groupCounts.entries()) {
      const btn = document.createElement("button")
      btn.type = "button"
      btn.className = "sub-card"
      btn.dataset.group = groupName
      btn.setAttribute("aria-pressed", groupName === state.group ? "true" : "false")
      btn.innerHTML = `${iconSvg(groupName)}<span>${hi() ? groupsHi[groupName] : groupName}</span><span class="sub-n">(${count})</span>`
      btn.onclick = () => {
        state.group = groupName
        for (const c of subgrid.querySelectorAll(".sub-card")) {
          c.setAttribute("aria-pressed", c === btn ? "true" : "false")
        }
        renderGallery()
      }
      subgrid.append(btn)
    }
  }

  function buildItemCard(entry, inStream) {
    const card = document.createElement("article")
    card.className = "studio-item"
    card.dataset.photoSlot = entry.id
    card.dataset.stream = entry.category

    const meta = STREAM_INFO[entry.category]
    const visual = document.createElement("div")
    visual.className = "studio-visual"

    const img = document.createElement("img")
    img.src = entry.img
    img.alt = hi() ? entry.hi : entry.item
    img.width = 400
    img.height = 300
    img.loading = "lazy"
    img.decoding = "async"
    visual.append(img)

    const sTag = document.createElement("span")
    sTag.className = "studio-stream-tag"
    sTag.textContent = hi() ? meta.labelHi : meta.labelEn
    visual.append(sTag)

    const badge = document.createElement("span")
    badge.className = "studio-badge"
    badge.textContent = entry.id
    visual.append(badge)

    const body = document.createElement("div")
    body.className = "studio-body"
    const grp = document.createElement("span")
    grp.className = "studio-cat"
    grp.textContent = hi() ? groupsHi[entry.group] : entry.group
    const title = document.createElement("h3")
    title.textContent = hi() ? entry.hi : entry.item

    const links = document.createElement("div")
    links.className = "studio-links"

    if (!inStream) {
      const openBin = document.createElement("button")
      openBin.type = "button"
      openBin.className = "studio-open-bin"
      openBin.textContent = hi() ? `${meta.shortHi} 3D देखें →` : `Open ${meta.shortEn} 3D →`
      openBin.onclick = () => selectStream(entry.category, { scroll: true })
      links.append(openBin)
    } else {
      const inspectBtn = document.createElement("button")
      inspectBtn.type = "button"
      inspectBtn.className = "studio-open-bin"
      inspectBtn.textContent = hi() ? "3D डिब्बा खोलें ↑" : "Inspect 3D bin ↑"
      inspectBtn.onclick = () => {
        manualOpen = true
        setLidDegrees(72)
        studioBand?.scrollIntoView({ behavior: "smooth", block: "start" })
      }
      links.append(inspectBtn)
    }

    if (entry.sources && entry.sources[0]) {
      const srcLink = document.createElement("a")
      srcLink.href = entry.sources[0]
      srcLink.target = "_blank"
      srcLink.rel = "noopener noreferrer"
      srcLink.textContent = hi() ? "आधिकारिक स्रोत ↗" : "Official source ↗"
      links.append(srcLink)
    }

    body.append(grp, title, links)
    card.append(visual, body)
    return card
  }

  function renderHeroSearch() {
    const normQ = normalizeQuery(state.query)
    if (!heroResults || !heroGallery) return
    if (!normQ) {
      heroResults.hidden = true
      heroGallery.replaceChildren()
      return
    }
    heroResults.hidden = false
    const allMatches = rankedMatches(catalog, normQ)
    const matches = allMatches.slice(0, 3)
    if (heroCount) {
      if (allMatches.length > 3) {
        heroCount.textContent = hi()
          ? `"${state.query.trim()}" के सबसे करीबी 3 परिणाम`
          : `Top 3 closest matches for "${state.query.trim()}"`
      } else {
        heroCount.textContent = hi()
          ? `"${state.query.trim()}" के लिए ${matches.length} मेल खाते परिणाम`
          : `Found ${matches.length} matching ${matches.length === 1 ? "item" : "items"} for "${state.query.trim()}"`
      }
    }
    heroGallery.replaceChildren()
    if (!matches.length) {
      const empty = document.createElement("div")
      empty.className = "bins-empty"
      const msg = document.createElement("p")
      msg.textContent = hi()
        ? `"${state.query.trim()}" अभी हमारी सूची में नहीं मिला।`
        : `No verified rule matched "${state.query.trim()}".`
      const actions = document.createElement("div")
      actions.className = "bins-empty-actions"
      const req = document.createElement("a")
      req.className = "bins-action-link"
      req.href = "/schemes?issue=missing-item#report"
      req.target = "_self"
      req.textContent = hi() ? "नई वस्तु जोड़ने का अनुरोध →" : "Request new item →"
      actions.append(req)
      empty.append(msg, actions)
      heroGallery.append(empty)
      return
    }
    for (const entry of matches.slice(0, 18)) {
      heroGallery.append(buildItemCard(entry, false))
    }
  }

  function renderGallery() {
    const normQ = normalizeQuery(state.query)
    const inStream = Boolean(state.stream)
    if (!inStream) {
      gallery.replaceChildren()
      return
    }
    const baseItems = catalog.filter(entry => entry.category === state.stream && (state.group === "All" || entry.group === state.group))
    const items = normQ ? baseItems.filter(entry => entryMatches(entry, normQ)) : baseItems

    if (resetFiltersBtn) {
      resetFiltersBtn.hidden = !(normQ || state.group !== "All")
    }

    if (countNode) {
      const streamName = hi() ? STREAM_INFO[state.stream].labelHi : STREAM_INFO[state.stream].labelEn
      countNode.textContent = hi()
        ? `${streamName}: ${baseItems.length} में से ${items.length} सत्यापित वस्तुएँ`
        : normQ
          ? `Showing ${items.length} of ${baseItems.length} verified ${streamName.toLowerCase()} items`
          : `Showing ${items.length} verified ${streamName.toLowerCase()} ${items.length === 1 ? "item" : "items"}`
    }

    gallery.replaceChildren()
    if (!items.length) {
      const empty = document.createElement("div")
      empty.className = "bins-empty"
      const msg = document.createElement("p")
      msg.textContent = hi()
        ? `"${state.query.trim()}" के लिए इस श्रेणी में कोई मेल नहीं मिला।`
        : `No items match "${state.query.trim()}" in this bin category.`
      const actions = document.createElement("div")
      actions.className = "bins-empty-actions"
      const clearBtn = document.createElement("button")
      clearBtn.type = "button"
      clearBtn.className = "bins-reset-btn"
      clearBtn.textContent = hi() ? "खोज हटाएँ" : "Clear filter"
      clearBtn.onclick = () => {
        state.query = ""
        state.group = "All"
        if (searchInput) searchInput.value = ""
        renderAll()
      }
      actions.append(clearBtn)
      empty.append(msg, actions)
      gallery.append(empty)
      return
    }

    for (const entry of items) {
      gallery.append(buildItemCard(entry, true))
    }

    if (typeof bcAnimateSwap === "function") {
      bcAnimateSwap(Array.from(gallery.children).slice(0, 12), { y: 12, duration: 0.36, stagger: 0.025 })
    }
  }

  function syncSwitcherSelection() {
    const tabs = Array.from(switcher.querySelectorAll(".bin-switch-btn"))
    for (const btn of tabs) {
      const selected = btn.dataset.stream === state.stream
      btn.setAttribute("aria-selected", selected ? "true" : "false")
      const check = btn.querySelector(".bin-switch-check")
      if (check) check.textContent = selected ? "✓" : "+"
    }
  }

  function renderAll() {
    const normQ = normalizeQuery(state.query)
    if (searchClear) searchClear.hidden = !normQ

    syncSwitcherSelection()

    const hasStream = Boolean(state.stream && STREAM_INFO[state.stream])

    root.dataset.stream = hasStream ? STREAM_INFO[state.stream].key : "none"
    if (pickPrompt) pickPrompt.hidden = hasStream
    if (studioBand) studioBand.hidden = !hasStream
    if (resultsBand) resultsBand.hidden = !hasStream

    renderHeroSearch()

    if (hasStream) {
      const meta = STREAM_INFO[state.stream]
      if (heading) heading.textContent = hi() ? `${meta.labelHi} स्टूडियो` : meta.heading
      if (summary) summary.textContent = hi() ? hindi[state.stream][1] : meta.summary
      if (streamPill) streamPill.textContent = hi() ? `${meta.shortHi} · ${meta.labelHi}` : `${meta.shortEn} · ${meta.labelEn}`
      if (homeCta) homeCta.textContent = hi() ? "होम पेज पर खोजें ↗" : "Search an item on Home ↗"
      if (quizCta) quizCta.textContent = hi() ? "छँटाई क्विज़ खेलें →" : "Practise in Sorting Quiz →"
      if (fallbackImg) {
        fallbackImg.src = meta.img
        fallbackImg.alt = hi() ? meta.labelHi : meta.heading
      }
      ensure3DViewer()
      viewer3d?.draw()
      renderSubgroups()
      renderGallery()
    } else {
      subgrid.replaceChildren()
      gallery.replaceChildren()
    }
  }

  function selectStream(stream, { scroll = false } = {}) {
    if (!STREAM_INFO[stream]) return
    state.stream = stream
    state.group = "All"
    renderAll()
    if (scroll && studioBand) {
      studioBand.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  function buildSwitcherButtons() {
    switcher.replaceChildren()
    const entries = Object.entries(STREAM_INFO)
    for (const [label, meta] of entries) {
      const count = catalog.filter(entry => entry.category === label).length
      const btn = document.createElement("button")
      btn.type = "button"
      btn.role = "tab"
      btn.className = "bin-switch-btn"
      btn.dataset.stream = label
      btn.setAttribute("aria-selected", "false")
      btn.innerHTML =
        `<span class="bin-switch-check" aria-hidden="true">+</span>` +
        `<img src="${meta.img}" alt="" width="78" height="126" loading="lazy" decoding="async">` +
        `<span class="bin-switch-tape">${meta.labelEn}</span>` +
        `<span class="bin-switch-meta">` +
        `<span class="bin-switch-desc">${meta.descEn}</span>` +
        `<span class="bin-switch-count">${count} verified rules</span>` +
        `</span>`
      btn.onclick = () => selectStream(label, { scroll: true })
      btn.onkeydown = event => {
        const tabs = Array.from(switcher.querySelectorAll(".bin-switch-btn"))
        const idx = tabs.indexOf(btn)
        if (event.key === "ArrowRight") {
          event.preventDefault()
          tabs[(idx + 1) % tabs.length].focus()
        } else if (event.key === "ArrowLeft") {
          event.preventDefault()
          tabs[(idx - 1 + tabs.length) % tabs.length].focus()
        } else if (event.key === "Home") {
          event.preventDefault()
          tabs[0].focus()
        } else if (event.key === "End") {
          event.preventDefault()
          tabs[tabs.length - 1].focus()
        }
      }
      switcher.append(btn)
    }
  }

  function translateStudio() {
    for (const btn of switcher.querySelectorAll("[data-stream]")) {
      const key = btn.dataset.stream
      const meta = STREAM_INFO[key]
      const n = catalog.filter(e => e.category === key).length
      btn.querySelector(".bin-switch-tape").textContent = hi() ? meta.labelHi : meta.labelEn
      btn.querySelector(".bin-switch-desc").textContent = hi() ? meta.descHi : meta.descEn
      btn.querySelector(".bin-switch-count").textContent = n + (hi() ? " सत्यापित नियम" : " verified rules")
    }
    if (searchInput) {
      searchInput.placeholder = hi()
        ? "केले का छिलका, chai patti, akhbar या बैटरी खोजें..."
        : "Try banana peel, chai patti, संतरे का छिलका or battery..."
    }
    if (hintNode && viewerBooted) {
      hintNode.textContent = hi() ? "घुमाने के लिए खींचें या ढक्कन दबाएँ" : "Drag to rotate or tap the lid"
    }
    renderQuickChips()
    renderAll()
  }

  if (!root.ready) {
    root.ready = true
    buildSwitcherButtons()
    for (const btn of lidBtns) {
      btn.onclick = () => setLidDegrees(btn.dataset.lid)
    }
    if (lidSlider) lidSlider.oninput = () => setLidDegrees(lidSlider.value)
    if (searchInput) {
      searchInput.oninput = () => {
        state.query = searchInput.value
        renderAll()
      }
    }
    if (searchClear) {
      searchClear.onclick = () => {
        state.query = ""
        if (searchInput) {
          searchInput.value = ""
          searchInput.focus()
        }
        renderAll()
      }
    }
    if (heroClear) {
      heroClear.onclick = () => {
        state.query = ""
        if (searchInput) {
          searchInput.value = ""
          searchInput.focus()
        }
        renderAll()
      }
    }
    if (clearCatBtn) {
      clearCatBtn.onclick = () => {
        state.stream = ""
        state.group = "All"
        renderAll()
        switcher?.scrollIntoView({ behavior: "smooth", block: "center" })
      }
    }
    if (resetFiltersBtn) {
      resetFiltersBtn.onclick = () => {
        state.query = ""
        state.group = "All"
        if (searchInput) searchInput.value = ""
        renderAll()
      }
    }
    if (searchInput && state.query) searchInput.value = state.query
    host.addEventListener("bc-lang-change", translateStudio, { signal: host.listeners.signal })
    translateStudio()
    if (initialStream && studioBand) {
      requestAnimationFrame(() => studioBand.scrollIntoView({ behavior: "instant", block: "start" }))
    }
  }
}
