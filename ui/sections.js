function setupSections(parentElement) {
  const page = parentElement.querySelector(".page")
  if (!page || page.sectionsReady) return
  page.sectionsReady = true
  const options = page.querySelectorAll("[data-setup]")
  for (const button of options) {
    button.onclick = () => {
      if (button.getAttribute("aria-pressed") === "true") return
      for (const option of options) {
        const selected = button === option
        option.setAttribute("aria-pressed", String(selected))
        const step = page.querySelector("#" + option.getAttribute("aria-controls"))
        step.hidden = !selected
        if (selected) bcAnimateSwap(step.children, { y: 10, duration: 0.32, stagger: 0.04 })
      }
    }
  }
  setupVehicle(page)
  setupShowcase(page)
}

/* Wire Home Satellite Ticket Rankings Preview (GSAP) & Real Interactive Satellite/Terrain Bhopal Map (Leaflet) */
function setupHomeCivic(parentElement) {
  const page = parentElement.querySelector(".page")
  if (!page || page.civicReady) return
  page.civicReady = true
  const raw = page.querySelector("#civic-data")
  const grid = page.querySelector("#home-rank-grid")
  const pills = Array.from(page.querySelectorAll("#home-yr-pills [data-yr]"))
  if (!raw) return

  let civic = {}
  try { civic = JSON.parse(raw.textContent) } catch { civic = {} }
  const rankings = civic.rankings || {}
  const wards = civic.wards || []

  const host=page.closest(".shell")
  let currentYear
  function renderYear(year) {
    currentYear=year
    const data = rankings[year]
    if (!data || !grid) return
    for (const p of pills) p.setAttribute("aria-selected", p.dataset.yr === year ? "true" : "false")
    const top2 = data.entries.slice(0, 2)
    const bhopal = data.entries.find(e => e.bhopal)
    const picks = bhopal && !top2.includes(bhopal) ? [...top2, bhopal] : data.entries.slice(0, 3)
    grid.replaceChildren()
    const cards = []
    for (const item of picks) {
      const row=rankingLabel(item,host.dataset.lang==="hi")
      const card = document.createElement("article")
      card.className = "ht-card"
      card.dataset.tone = row.tone || "teal"
      card.innerHTML =
        `<div class="ht-sat" style="background-image:url('/app/static/cities/${row.slug}.webp')"></div>` +
        `<div class="ht-veil"></div>` +
        `<div class="ht-left">` +
          `<div class="ht-top"><span class="ht-num">${String(row.rank).padStart(2, "0")}</span>` +
          `<span class="ht-state">${row.state}</span><span class="ht-stub">${row.badge || "TOP 10"}</span></div>` +
          `<div class="ht-bot"><span class="ht-code">${row.code || "IN"}</span>` +
          `<div><h3 class="ht-city">${row.city}</h3><span class="ht-tier">${row.tier}</span></div></div>` +
        `</div>` +
        `<div class="ht-right">` +
          `<div><span class="ht-metric-lbl">${row.metric_a_lbl || "Rank"}</span><span class="ht-metric-val">${row.metric_a || row.rank}</span></div>` +
          `<div><span class="ht-metric-lbl">${row.metric_b_lbl || "Year"}</span><span class="ht-metric-val">${row.metric_b || year}</span></div>` +
        `</div>`
      cards.push(card)
      grid.append(card)
    }
    if (typeof bcAnimateSwap === "function" && cards.length) {
      bcAnimateSwap(cards, { y: 16, duration: 0.48, stagger: 0.06 })
    }
  }

  for (const pill of pills) pill.onclick = () => renderYear(pill.dataset.yr)
  host.addEventListener("bc-lang-change",()=>renderYear(currentYear),{signal:host.listeners.signal})
  renderYear("2025-26")

  /* Paint & wire the cardboard-taped India Cleanliness Heatmap preview on Home */
  const indiaWrap = page.querySelector("#home-india-svg")
  const indiaHover = page.querySelector("#home-india-hover")
  const stateMap = new Map((civic.states || []).map(s => [s.state, s]))
  if (indiaWrap) {
    for (const path of indiaWrap.querySelectorAll("path[data-state]")) {
      const info = stateMap.get(path.dataset.state)
      if (info?.band) path.dataset.band = info.band
      path.addEventListener("mouseenter", () => {
        if (!indiaHover || !info) return
        const nm = host.dataset.lang === "hi" && info.hi ? info.hi : info.state
        indiaHover.textContent = `${nm} · ${info.score}`
      }, { signal: host.listeners.signal })
    }
  }

  /* Real Interactive Satellite / Terrain / Street Map of Bhopal (Leaflet + Esri World Imagery + OpenTopoMap) */
  const mapEl = page.querySelector("#bhopal-real-map")
  const wardListEl = page.querySelector("#home-ward-list")
  const mapStatusEl = page.querySelector("#home-map-status")
  const layerBtns = Array.from(page.querySelectorAll("#home-map-layers [data-layer]"))
  if (!mapEl || !wards.length) return

  let mapInstance = null
  let activeBase = null
  let tileLayers = {}
  const markers = new Map()

  const navShell = page.closest(".shell")
  const isHindi = () => navShell.dataset.lang==="hi"
  const areaName = w => localityName(w,isHindi())
  const areaStatus = w => w.ward==="48"
    ? (isHindi()?"169 वस्तुओं के नियम उपलब्ध हैं":"169 items covered")
    : (isHindi()?"स्थानीय पुष्टि बाकी है":"Local confirmation pending")
  let current = wards[0]
  function syncArea() {
    const id = host.querySelector("#locality-select").value
    const area = BHOPAL_LOCALITIES[id]
    const hindi = isHindi()
    const covered = area?.ward === "48"
    const name = hindi ? area?.hiTitle : area?.enTitle
    const badge = page.querySelector(".coverage-place")
    badge.textContent = name + " · " + (covered ? (hindi?"वार्ड 48 · 169 वस्तुएँ":"Ward 48 · 169 items") :
      (hindi?"स्थानीय नियमों की पुष्टि बाकी है":"Local rules not yet verified"))
    page.querySelector(".radar-panel").hidden = !covered
    page.querySelector(".coverage-viz-grid").classList.toggle("pending-area", !covered)
    const ward = wards.find(w=>String(w.ward)===id.split("-").at(-1))
    current = ward || null
    for(const button of wardListEl.querySelectorAll(".ward-fly-btn"))
      button.setAttribute("aria-pressed",String(button.dataset.ward===String(current?.ward)))
    const activeNameEl = page.querySelector("#home-active-name")
    const activeBadgeEl = page.querySelector("#home-active-badge")
    const activeDescEl = page.querySelector("#home-active-desc")
    if (activeNameEl) activeNameEl.textContent = name || "Arera Colony"
    if (activeBadgeEl) activeBadgeEl.textContent = covered ? (hindi ? "सक्रिय इलाका" : "Verified locality") : (hindi ? "पुष्टि बाकी" : "Check locally")
    if (activeDescEl) activeDescEl.textContent = covered
      ? (hindi ? "169 वस्तुओं के नियम उपलब्ध हैं। कचरा उठने का समय स्थानीय स्तर पर पक्का करें।" : "169 verified items covered. Confirm collection timings locally.")
      : (hindi ? "स्थानीय नियमों की पुष्टि बाकी है। पूरा भोपाल नक्शा खोलकर विवरण देखें।" : "Local guidance pending verification. Open the full Bhopal map for details.")
    if (mapStatusEl) mapStatusEl.textContent = name + " · " + (covered ? (hindi?"169 वस्तुएँ":"169 items") : (hindi?"पुष्टि बाकी":"Unverified"))
    if (mapInstance && area) mapInstance.setView([area.lat,area.lng],13)
  }
  function selectWard(wardObj) {
    current = wardObj
    if (wardListEl) {
      for (const b of wardListEl.querySelectorAll(".ward-fly-btn")) {
        b.setAttribute("aria-pressed", b.dataset.ward === wardObj.ward ? "true" : "false")
      }
    }
    if (mapStatusEl) {
      mapStatusEl.textContent = areaName(wardObj) + " · " + areaStatus(wardObj)
    }
    if (mapInstance) {
      mapInstance.flyTo([wardObj.lat, wardObj.lng], wardObj.ward === "48" ? 14 : 13, { duration: 0.85 })
      const marker = markers.get(wardObj.ward)
      if (marker) marker.openPopup()
    }
  }

  if (wardListEl) {
    wardListEl.replaceChildren()
    for (const w of wards) {
      const btn = document.createElement("button")
      btn.type = "button"
      btn.className = "ward-fly-btn"
      btn.dataset.ward = w.ward
      btn.dataset.activePilot = w.ward === "48" ? "true" : "false"
      btn.setAttribute("aria-pressed", w.ward === "48" ? "true" : "false")

      btn.onclick = () => selectWard(w)
      wardListEl.append(btn)
    }
  }

  function localizeMap(){
    for(const w of wards) {
      const btn = wardListEl?.querySelector(`[data-ward="${w.ward}"]`)
      const tag = w.ward==="48" ? (isHindi()?"उपलब्ध":"Available") : (isHindi()?"जाँचें":"Check")
      if(btn)btn.innerHTML=`<div><strong>${areaName(w)}</strong></div><span class="ward-fly-tag">${tag}</span>`
      markers.get(w.ward)?.setPopupContent(areaName(w)+" · "+areaStatus(w))
    }
    if(mapStatusEl && current)mapStatusEl.textContent=areaName(current)+" · "+areaStatus(current)
  }
  localizeMap()
  navShell.addEventListener("bc-lang-change",localizeMap,{signal:navShell.listeners.signal})

  syncArea()
  for(const event of ["bc-lang-change","bc-locality-change"])
    host.addEventListener(event,syncArea,{signal:host.listeners.signal})

  async function initRealMap() {
    try {
      const rootNode = mapEl.getRootNode()
      if (rootNode && !rootNode.querySelector('link[data-leaflet-css="1"]')) {
        const link = document.createElement("link")
        link.rel = "stylesheet"
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        link.dataset.leafletCss = "1"
        if (rootNode instanceof ShadowRoot) rootNode.prepend(link)
        else document.head.append(link)
      }
      const mod = await import("https://esm.sh/leaflet@1.9.4")
      const L = mod.default || mod

      mapInstance = L.map(mapEl, {
        center: [23.2167, 77.4344],
        zoom: 13,
        scrollWheelZoom: false
      })

      const satBase = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
        attribution: "Imagery © Esri",
        maxZoom: 18
      })
      const satLabels = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 18,
        opacity: 0.9
      })
      const satGroup = L.layerGroup([satBase, satLabels])

      const terrainLayer = L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
        attribution: "Terrain © OpenTopoMap · OSM",
        maxZoom: 17
      })

      tileLayers = { satellite: satGroup, terrain: terrainLayer }
      activeBase = satGroup.addTo(mapInstance)

      for (const w of wards) {
        const isLive = w.ward === "48"
        const marker = L.circleMarker([w.lat, w.lng], {
          radius: isLive ? 10 : 7,
          color: "#ffffff",
          weight: 2.5,
          fillColor: isLive ? "#c52e21" : "#1d4ed8",
          fillOpacity: 0.95
        }).addTo(mapInstance)
        marker.bindPopup(areaName(w)+" · "+areaStatus(w))
        marker.on("click", () => selectWard(w))
        markers.set(w.ward, marker)
      }

      for (const btn of layerBtns) {
        btn.onclick = () => {
          const key = btn.dataset.layer
          if (!tileLayers[key] || tileLayers[key] === activeBase) return
          if (activeBase) mapInstance.removeLayer(activeBase)
          activeBase = tileLayers[key].addTo(mapInstance)
          for (const b of layerBtns) b.setAttribute("aria-pressed", b.dataset.layer === key ? "true" : "false")
        }
      }
      syncArea()
      setTimeout(() => mapInstance && mapInstance.invalidateSize(), 260)
    } catch {
      if (mapStatusEl) mapStatusEl.textContent = isHindi()?"नक्शे के लिए इंटरनेट ज़रूरी है।":"Map tiles need internet access."
    }
  }

  nearViewport(mapEl, navShell.listeners.signal).then(() => {
    if (!navShell.listeners.signal.aborted && mapEl.isConnected) initRealMap()
  })
}
