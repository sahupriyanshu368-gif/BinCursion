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

  function renderYear(year) {
    const data = rankings[year]
    if (!data || !grid) return
    for (const p of pills) p.setAttribute("aria-selected", p.dataset.yr === year ? "true" : "false")
    const top2 = data.entries.slice(0, 2)
    const bhopal = data.entries.find(e => e.bhopal)
    const picks = bhopal && !top2.includes(bhopal) ? [...top2, bhopal] : data.entries.slice(0, 3)
    grid.replaceChildren()
    const cards = []
    for (const row of picks) {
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
  renderYear("2025-26")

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

  function selectWard(wardObj) {
    if (wardListEl) {
      for (const b of wardListEl.querySelectorAll(".ward-fly-btn")) {
        b.setAttribute("aria-pressed", b.dataset.ward === wardObj.ward ? "true" : "false")
      }
    }
    if (mapStatusEl) {
      mapStatusEl.textContent = `${wardObj.name} (${wardObj.status} · ${wardObj.rules_verified} verified rules · Handover: ${wardObj.handover_status})`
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
      btn.innerHTML = `<div><strong>${w.name}</strong><small>${w.localities.slice(0, 2).join(", ")}</small></div><span class="ward-fly-tag">${w.ward === "48" ? "LIVE" : "MATRIX"}</span>`
      btn.onclick = () => selectWard(w)
      wardListEl.append(btn)
    }
  }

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

      const streetLayer = L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
        attribution: "© OpenStreetMap · CARTO",
        maxZoom: 19
      })

      tileLayers = { satellite: satGroup, terrain: terrainLayer, street: streetLayer }
      activeBase = satGroup.addTo(mapInstance)

      // Highlight active Ward 48 Arera Colony zone
      L.circle([23.2167, 77.4344], {
        radius: 1150,
        color: "#c52e21",
        weight: 2.5,
        fillColor: "#c52e21",
        fillOpacity: 0.16
      }).addTo(mapInstance)

      for (const w of wards) {
        const isLive = w.ward === "48"
        const marker = L.circleMarker([w.lat, w.lng], {
          radius: isLive ? 10 : 7,
          color: "#ffffff",
          weight: 2.5,
          fillColor: isLive ? "#c52e21" : "#1d4ed8",
          fillOpacity: 0.95
        }).addTo(mapInstance)
        marker.bindPopup(
          `<strong>${w.name}</strong><br>${w.status} · ${w.rules_verified} verified rules<br><small>${w.ambiguity_note}</small>`
        )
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
      setTimeout(() => mapInstance && mapInstance.invalidateSize(), 260)
    } catch {
      if (mapStatusEl) mapStatusEl.textContent = "Satellite tiles require internet access · Ward 48 (23.2167°N, 77.4344°E)"
    }
  }

  initRealMap()
}
