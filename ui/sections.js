function setupSections(parentElement) {
  const page = parentElement.querySelector(".page")
  if (!page || page.sectionsReady) return
  page.sectionsReady = true

  const find = selector => page.querySelector(selector)
  const findAll = selector => Array.from(page.querySelectorAll(selector))

  const dataNode = find("#catalog-data")
  let catalog = []
  try {
    catalog = dataNode ? JSON.parse(dataNode.textContent) : []
  } catch {
    catalog = []
  }

  /* 1. Interactive Municipal Collection Van Cutout */
  const VAN_BAYS = {
    "overview": {
      stream: "overview",
      badge: "Overview",
      title: "Four separate compartments at pickup",
      desc: "Segregating at home keeps wet kitchen scraps from contaminating clean paper, plastics and hazardous items inside the vehicle.",
      points: [
        "Click any coloured bay on the vehicle to zoom into its compartment.",
        "Keep sanitary and domestic hazardous items packed separately.",
        "Never mix batteries or expired medicines with wet or dry bins."
      ],
      zoom: ["0%", "0%", 1]
    },
    "Wet": {
      stream: "wet",
      badge: "Green hopper · Wet",
      title: "Biodegradable kitchen and organic waste",
      desc: "Empty loose fruit and vegetable peels, cooked leftovers, tea leaves and wilted flowers directly into the green wet hopper.",
      points: [
        "Drain excess gravy or water before tipping.",
        "Remove plastic carry bags, foil and food containers first.",
        "Helps keep compostable waste clean for processing."
      ],
      zoom: ["24%", "10%", 1.65]
    },
    "Dry": {
      stream: "dry",
      badge: "Blue hopper · Dry",
      title: "Clean paper, cardboard, plastic, metal and glass",
      desc: "Keep dry recyclables clean and oil-free so paper, PET bottles, jars and metal caps can be recovered.",
      points: [
        "Empty and rinse bottles, cans and jars before storing.",
        "Flatten dry cardboard boxes and keep paper free from grease.",
        "If a pizza box is oil-soaked, check BinCursion instead of guessing."
      ],
      zoom: ["8%", "10%", 1.65]
    },
    "Sanitary": {
      stream: "sanitary",
      badge: "Red compartment · Sanitary",
      title: "Wrapped diapers, pads and hygiene waste",
      desc: "Always wrap used sanitary pads, diapers, tampons and similar hygiene items securely in newspaper or a marked pouch before handover.",
      points: [
        "Never toss unwrapped hygiene waste into wet or dry bins.",
        "Protects sanitation workers during manual sorting and handling.",
        "Keep dry and sealed in the red household stream."
      ],
      zoom: ["-14%", "20%", 1.75]
    },
    "Special care": {
      stream: "special-care",
      badge: "Black sealed box · Special care",
      title: "Batteries, expired medicines and domestic hazards",
      desc: "Household hazardous items such as spent AA/AAA batteries, CFL bulbs, paint cans and expired tablets must stay out of regular bins.",
      points: [
        "Store spent batteries and broken bulbs separately in a rigid container.",
        "Hand over batteries to an authorised collector or take-back point.",
        "Avoid crushing CFL bulbs or tube lights."
      ],
      zoom: ["-14%", "-8%", 1.75]
    }
  }

  const vanStage = find(".van-stage")
  const vanSvg = find(".van-svg")
  const vanDetail = find("#van-detail")
  const vanBadge = find("#van-badge")
  const vanTitle = find("#van-title")
  const vanDesc = find("#van-desc")
  const vanPoints = find("#van-points")
  const vanReset = find("#van-reset")
  const vanPills = findAll("[data-bay-btn]")
  let activeBay = "overview"

  function setVanBay(name) {
    const target = name === activeBay && name !== "overview" ? "overview" : name
    const info = VAN_BAYS[target] || VAN_BAYS.overview
    activeBay = target
    if (vanStage) vanStage.dataset.zoom = target
    if (vanSvg) {
      vanSvg.style.setProperty("--vx", info.zoom[0])
      vanSvg.style.setProperty("--vy", info.zoom[1])
      vanSvg.style.setProperty("--vz", String(info.zoom[2]))
    }
    if (vanDetail) vanDetail.dataset.stream = info.stream
    if (vanBadge) vanBadge.textContent = info.badge
    if (vanTitle) vanTitle.textContent = info.title
    if (vanDesc) vanDesc.textContent = info.desc
    if (vanPoints) {
      vanPoints.replaceChildren()
      for (const pt of info.points) {
        const li = document.createElement("li")
        li.textContent = pt
        vanPoints.append(li)
      }
    }
    if (vanReset) vanReset.hidden = target === "overview"
    for (const btn of vanPills) {
      btn.setAttribute("aria-pressed", btn.dataset.bayBtn === target ? "true" : "false")
    }
  }

  for (const bay of findAll(".van-bay")) {
    bay.onclick = () => setVanBay(bay.dataset.bay)
    bay.onkeydown = event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault()
        setVanBay(bay.dataset.bay)
      }
    }
  }
  for (const btn of vanPills) {
    btn.onclick = () => setVanBay(btn.dataset.bayBtn)
  }
  if (vanReset) vanReset.onclick = () => setVanBay("overview")

  /* 2. Compact Full-Bleed Radial-Reveal 4-Bin Showcase + Sub-Category Graph */
  const SHOWCASE_META = {
    "Wet": {
      key: "wet",
      bg: "#113a23",
      img: "/app/static/bins/green.webp",
      alt: "Green bin for wet waste",
      pill: "Green bin · Wet waste",
      title: "Kitchen peels, leftovers and compostable organics",
      copy: "Drain excess liquid before placing food scraps, fruit peels, loose tea leaves and wilted flowers into the green bin. Remove plastic wrappers and foil first.",
      source: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2219676&lang=1&reg=6",
      sourceLabel: "Official wet waste rules ↗"
    },
    "Dry": {
      key: "dry",
      bg: "#122c63",
      img: "/app/static/bins/blue.webp",
      alt: "Blue bin for dry waste",
      pill: "Blue bin · Dry waste",
      title: "Clean paper, cardboard, plastics, glass and metal",
      copy: "Keep recyclables empty, clean and dry. Oil-stained paper or unwashed food containers can contaminate an entire dry batch.",
      source: "https://swm.cpcb.gov.in/images/solid-waste-management-rules-2026.pdf#page=81",
      sourceLabel: "Solid Waste Rules 2026 ↗"
    },
    "Sanitary": {
      key: "sanitary",
      bg: "#5e1814",
      img: "/app/static/bins/red.webp",
      alt: "Red bin for sanitary waste",
      pill: "Red bin · Sanitary waste",
      title: "Used diapers, pads and personal hygiene items",
      copy: "Wrap used pads, diapers and tampons securely in newspaper or a sealed pouch before placing them in the red sanitary stream.",
      source: "https://swm.cpcb.gov.in/images/solid-waste-management-rules-2026.pdf#page=82",
      sourceLabel: "Sanitary waste rules ↗"
    },
    "Special care": {
      key: "special-care",
      bg: "#1a1d24",
      img: "/app/static/bins/black.webp",
      alt: "Black bin for special care waste",
      pill: "Black bin · Special care",
      title: "Batteries, expired medicines, bulbs and paint cans",
      copy: "Keep domestic hazardous items separate from household wet and dry bins. Use an authorised collector or take-back channel for spent batteries.",
      source: "https://eprbattery.cpcb.gov.in/upload/adminDoc/Battery-WasteManagementRules-2022.pdf#page=30",
      sourceLabel: "Battery Waste Rules 2022 ↗"
    }
  }

  const scBand = find("#bin-showcase")
  const radialLayer = find("#radial-layer")
  const scImg = find("#sc-img")
  const scCount = find("#sc-count")
  const scPill = find("#sc-pill")
  const scTitle = find("#sc-title")
  const scCopy = find("#sc-copy")
  const scGraph = find("#sc-graph")
  const scChips = find("#sc-chips")
  const scOpenCat = find("#sc-open-cat")
  const scSource = find("#sc-source")
  const scTabs = findAll("[data-sc-bin]")
  let activeShowcase = "Wet"
  let radialTimer = null

  function jumpToSearch(itemName) {
    const hero = find(".hero-band")
    if (hero) hero.scrollIntoView({ behavior: "smooth", block: "start" })
    const wards = find("#wards")
    const confirmBtn = find("#confirm")
    const input = find("#search input")
    if (wards && !wards.hidden && confirmBtn) {
      confirmBtn.click()
      setTimeout(() => {
        if (input) {
          input.value = itemName
          input.dispatchEvent(new Event("input", { bubbles: true }))
          input.focus()
        }
      }, 180)
    } else if (input) {
      input.value = itemName
      input.dispatchEvent(new Event("input", { bubbles: true }))
      input.focus()
    }
  }

  function renderShowcase(stream, originEvent) {
    const meta = SHOWCASE_META[stream] || SHOWCASE_META.Wet
    const items = catalog.filter(r => r.category === stream)
    const changed = stream !== activeShowcase
    activeShowcase = stream

    if (changed && scBand && radialLayer) {
      clearTimeout(radialTimer)
      let rx = "50%"
      let ry = "20%"
      if (originEvent && typeof originEvent.clientX === "number") {
        const rect = scBand.getBoundingClientRect()
        rx = `${Math.round(originEvent.clientX - rect.left)}px`
        ry = `${Math.round(originEvent.clientY - rect.top)}px`
      }
      radialLayer.classList.remove("expanding")
      radialLayer.style.setProperty("--rx", rx)
      radialLayer.style.setProperty("--ry", ry)
      radialLayer.style.setProperty("--radial-next", meta.bg)
      void radialLayer.offsetWidth
      radialLayer.classList.add("expanding")
      radialTimer = setTimeout(() => {
        scBand.dataset.stream = meta.key
        radialLayer.classList.remove("expanding")
      }, 480)
    } else if (scBand) {
      scBand.dataset.stream = meta.key
    }

    for (const tab of scTabs) {
      tab.setAttribute("aria-selected", tab.dataset.scBin === stream ? "true" : "false")
    }
    if (scImg) {
      if (changed) scImg.classList.add("swap")
      scImg.src = meta.img
      scImg.alt = meta.alt
      setTimeout(() => scImg.classList.remove("swap"), 90)
    }
    if (scCount) scCount.textContent = `${items.length} verified Ward 48 items`
    if (scPill) scPill.textContent = meta.pill
    if (scTitle) scTitle.textContent = meta.title
    if (scCopy) scCopy.textContent = meta.copy
    if (scOpenCat) {
      scOpenCat.href = `/bins?stream=${encodeURIComponent(stream)}`
      scOpenCat.textContent = `Open ${stream} category page (${items.length}) →`
    }
    if (scSource) {
      scSource.href = meta.source
      scSource.textContent = meta.sourceLabel
    }

    if (scGraph) {
      const grouped = new Map()
      for (const entry of items) {
        grouped.set(entry.group, (grouped.get(entry.group) || 0) + 1)
      }
      scGraph.replaceChildren()
      for (const [groupName, count] of grouped.entries()) {
        const pct = items.length ? Math.round((count / items.length) * 100) : 0
        const row = document.createElement("div")
        row.className = "sc-graph-row"
        const top = document.createElement("div")
        top.className = "sc-graph-meta"
        const lbl = document.createElement("strong")
        lbl.textContent = groupName
        const val = document.createElement("span")
        val.textContent = `${count} items · ${pct}%`
        top.append(lbl, val)
        const track = document.createElement("div")
        track.className = "sc-graph-track"
        const fill = document.createElement("div")
        fill.className = "sc-graph-fill"
        fill.style.width = `${pct}%`
        track.append(fill)
        row.append(top, track)
        scGraph.append(row)
      }
    }

    if (scChips) {
      scChips.replaceChildren()
      for (const entry of items.slice(0, 4)) {
        const chip = document.createElement("button")
        chip.type = "button"
        chip.className = "sc-chip"
        chip.textContent = entry.item
        chip.onclick = () => jumpToSearch(entry.item)
        scChips.append(chip)
      }
    }
  }

  for (const tab of scTabs) {
    tab.onclick = event => renderShowcase(tab.dataset.scBin, event)
  }

  for (const statBtn of findAll("[data-jump-stream]")) {
    statBtn.onclick = event => {
      const stream = statBtn.dataset.jumpStream
      renderShowcase(stream, event)
      if (scBand) scBand.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  renderShowcase("Wet")
}

const _baseRenderPage = renderPage
renderPage = function wrappedRenderPage(component) {
  _baseRenderPage(component)
  setupSections(component.parentElement)
}
