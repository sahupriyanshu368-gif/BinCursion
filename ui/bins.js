function renderPage({ parentElement, data }) {
  const root = parentElement.querySelector(".bins-page")
  if (!root) return

  const find = selector => root.querySelector(selector)
  const host = root.closest(".shell")
  const hi = () => host.dataset.lang==="hi"
  const {groupsHi,hindi}=binTranslations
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
      heading: "Wet waste bin studio",
      summary: "Biodegradable kitchen peels, cooked leftovers, loose tea leaves and wilted flowers. Drain excess liquid and remove wrappers before disposing."
    },
    "Dry": {
      key: "dry",
      img: "/app/static/bins/blue.webp",
      heading: "Dry waste bin studio",
      summary: "Clean, dry paper, cardboard, rinsed PET bottles, metal caps and intact glass jars. Keep oil and food residue out of dry recyclables."
    },
    "Sanitary": {
      key: "sanitary",
      img: "/app/static/bins/red.webp",
      heading: "Sanitary waste bin studio",
      summary: "Used diapers, disposable menstrual pads, tampons and hygiene items. Always wrap securely before placing in the red sanitary stream."
    },
    "Special care": {
      key: "special-care",
      img: "/app/static/bins/black.webp",
      heading: "Special care bin studio",
      summary: "Spent household batteries, expired tablets, CFL bulbs, tube lights and paint cans. Keep separate from regular waste and use an authorised collector."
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

  const state = root.binsState ??= {
    stream: data?.stream && STREAM_INFO[data.stream] ? data.stream : "Wet",
    group: "All",
    query: "",
    lidDeg: 22
  }

  const switcher = find("#bins-switcher")
  const subgrid = find("#bins-subgrid")
  const gallery = find("#bins-gallery")
  const heading = find("#bins-heading")
  const summary = find("#bins-summary")
  const countNode = find("#bins-count")
  const searchInput = find("#bins-search")
  const canvas = find("#bin-3d-canvas")
  const fallbackImg = find("#bin-3d-fallback")
  const hintNode = find("#studio-hint")
  const lidSlider = find("#lid-slider")
  const lidDegNode = find("#lid-deg")
  const lidBtns = Array.from(root.querySelectorAll("[data-lid]"))
  const reset3dBtn = find("#bin-3d-reset")

  let viewer3d = null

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

  async function init3DViewer() {
    let angle = -.35
    const draw = await modelScene(canvas, 2.65, 4.5, ({scene, tools, draw}) => {
      const bins = new Map()
      viewer3d = {draw}
      return blend => {
        if (!bins.has(state.stream)) bins.set(state.stream, buildBin(tools,scene,state.stream))
        for (const [name, bin] of bins) bin.root.visible = name === state.stream
        const {root,body,lid} = bins.get(state.stream)
        root.position.y = -1.65
        body.rotation.y = angle
        return approach(lid.rotation,"x",-state.lidDeg*Math.PI/180,blend)
      }
    })
    if (!draw) {
      hintNode.textContent = hi()?"3डी उपलब्ध नहीं है। स्थिर चित्र दिखाया गया है।":"3D unavailable. Showing a still preview."
      find(".lid-controls").hidden = true
      return
    }
    hintNode.textContent = hi()?"घुमाने के लिए खींचें या ढक्कन दबाएँ":"Drag to rotate or tap the lid"
    turnModel(canvas, delta => {
      angle += delta
      draw()
    }, () => setLidDegrees(state.lidDeg ? 0 : 72))
    reset3dBtn.onclick = () => { angle = -.35; draw() }
  }

  function renderGallery() {
    const streamItems = catalog.filter(
      entry => entry.category === state.stream && (state.group === "All" || entry.group === state.group)
    )
    const q = (state.query || "").trim().toLowerCase()
    const items = q
      ? streamItems.filter(entry =>
          entry.item.toLowerCase().includes(q) || entry.hi.includes(q) || groupsHi[entry.group]?.includes(q) ||
          entry.id.toLowerCase().includes(q) ||
          entry.group.toLowerCase().includes(q)
        )
      : streamItems
    if (countNode) {
      countNode.textContent = hi() ? `कुल ${streamItems.length} में से ${items.length} वस्तुएँ` : q
        ? `Showing ${items.length} of ${streamItems.length} verified ${state.stream.toLowerCase()} items`
        : `Showing ${items.length} verified ${state.stream.toLowerCase()} ${items.length === 1 ? "item" : "items"}`
    }
    gallery.replaceChildren()
    if (!items.length) {
      const empty = document.createElement("div")
      empty.className = "bins-empty"
      empty.textContent = hi() ? "कोई मेल नहीं मिला। दूसरी श्रेणी चुनें या खोज हटाएँ।" : `No ${state.stream.toLowerCase()} items match "${state.query.trim()}". Try another bin category or clear the filter.`
      gallery.append(empty)
      return
    }
    for (const entry of items) {
      const card = document.createElement("article")
      card.className = "studio-item"
      card.dataset.photoSlot = entry.id

      const visual = document.createElement("div")
      visual.className = "studio-visual"
      visual.innerHTML = iconSvg(entry.group)
      const badge = document.createElement("span")
      badge.className = "studio-badge"
      badge.textContent = entry.id
      visual.append(badge)

      const body = document.createElement("div")
      body.className = "studio-body"
      const grp = document.createElement("span")
      grp.className = "studio-cat"
      grp.textContent = hi()?groupsHi[entry.group]:entry.group
      const title = document.createElement("h2")
      title.textContent = hi()?entry.hi:entry.item

      const links = document.createElement("div")
      links.className = "studio-links"
      const homeLink = document.createElement("a")
      homeLink.className = "studio-home"
      homeLink.href = "/"
      homeLink.target = "_self"
      homeLink.textContent = hi()?"होम पेज पर खोजें ↑":"Search on home page ↑"
      links.append(homeLink)

      if (entry.sources && entry.sources[0]) {
        const srcLink = document.createElement("a")
        srcLink.href = entry.sources[0]
        srcLink.target = "_blank"
        srcLink.rel = "noopener noreferrer"
        srcLink.textContent = hi()?"आधिकारिक स्रोत ↗":"Official source ↗"
        links.append(srcLink)
      }

      body.append(grp, title, links)
      card.append(visual, body)
      gallery.append(card)
    }
    if (typeof bcAnimateSwap === "function") {
      bcAnimateSwap(Array.from(gallery.children).slice(0, 18), { y: 16, duration: 0.46, stagger: 0.032 })
    }
  }

  function renderStream(stream) {
    state.stream = STREAM_INFO[stream] ? stream : "Wet"
    state.group = "All"
    const meta = STREAM_INFO[state.stream]
    root.dataset.stream = meta.key
    if (heading) heading.textContent = hi()?hindi[state.stream][0]+" कचरा":meta.heading
    if (summary) summary.textContent = hi()?hindi[state.stream][1]:meta.summary
    if (fallbackImg) {
      fallbackImg.src = meta.img
      fallbackImg.alt = meta.heading
    }
    viewer3d?.draw()

    for (const btn of switcher.querySelectorAll(".bin-switch-btn")) {
      btn.setAttribute("aria-selected", btn.dataset.stream === state.stream ? "true" : "false")
    }

    const items = catalog.filter(entry => entry.category === state.stream)
    const groupCounts = new Map([["All", items.length]])
    for (const entry of items) {
      groupCounts.set(entry.group, (groupCounts.get(entry.group) || 0) + 1)
    }
    subgrid.replaceChildren()
    for (const [groupName, count] of groupCounts.entries()) {
      const btn = document.createElement("button")
      btn.type = "button"
      btn.className = "sub-card"
      btn.setAttribute("aria-pressed", groupName === state.group ? "true" : "false")
      btn.innerHTML = `${iconSvg(groupName)}<span>${hi()?groupsHi[groupName]:groupName}</span><span class="sub-n">(${count})</span>`
      btn.onclick = () => {
        state.group = groupName
        for (const c of subgrid.querySelectorAll(".sub-card")) {
          c.setAttribute("aria-pressed", c === btn ? "true" : "false")
        }
        renderGallery()
      }
      subgrid.append(btn)
    }
    renderGallery()
  }

  if (!root.ready) {
    root.ready = true
    for (const [label, meta] of Object.entries(STREAM_INFO)) {
      const count = catalog.filter(entry => entry.category === label).length
      const btn = document.createElement("button")
      btn.type = "button"
      btn.role = "tab"
      btn.className = "bin-switch-btn"
      btn.dataset.stream = label
      btn.innerHTML = `<img src="${meta.img}" alt="" width="34" height="55"><span class="bin-switch-meta"><strong>${label}</strong><span>${count} verified rules</span></span>`
      btn.onclick = () => renderStream(label)
      switcher.append(btn)
    }
    for (const btn of lidBtns) {
      btn.onclick = () => setLidDegrees(btn.dataset.lid)
    }
    if (lidSlider) lidSlider.oninput = () => setLidDegrees(lidSlider.value)
    if (searchInput) {
      searchInput.oninput = () => {
        state.query = searchInput.value
        renderGallery()
      }
    }
    function translateStudio(){
      for(const btn of switcher.querySelectorAll("[data-stream]")){
        const key=btn.dataset.stream
        const n=catalog.filter(e=>e.category===key).length
        btn.querySelector("strong").textContent=hi()?hindi[key][0]:key
        btn.querySelector(".bin-switch-meta span").textContent=n+(hi()?" सत्यापित नियम":" verified rules")
      }
      searchInput.placeholder=hi()?"वस्तु या नियम संख्या खोजें":"Filter by item or rule ID..."
      hintNode.textContent=hi()?"घुमाने के लिए खींचें या ढक्कन दबाएँ":"Drag to rotate or tap the lid"
      const group=state.group
      renderStream(state.stream)
      if(group!=="All"){
        const groupIndex=[...new Set(catalog.filter(e=>e.category===state.stream).map(e=>e.group))].indexOf(group)
        subgrid.children[groupIndex+1]?.click()
      }
    }
    host.addEventListener("bc-lang-change",translateStudio,{signal:host.listeners.signal})
    translateStudio()
    init3DViewer()
  }
}
