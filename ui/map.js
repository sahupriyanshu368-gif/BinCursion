function renderPage({ parentElement, data, setStateValue }) {
  const root = parentElement.querySelector(".map-page")
  if (!root) return

  const find = s => root.querySelector(s)
  const raw = find("#map-civic-data")
  let civic = {}
  try { civic = JSON.parse(raw.textContent) } catch { civic = {} }
  const wards = civic.wards || []

  const wardList = find("#mp-ward-list")
  const tableBody = find("#mp-table-body")
  const hudWard = find("#mp-hud-ward")
  const hudCoords = find("#mp-hud-coords")
  const resolveOut = find("#mp-resolve-out")
  const resolveInput = find("#mp-resolve-input")
  const resolveForm = find("#mp-resolve-form")
  const mapEl = find("#mp-leaflet")
  const layerBtns = Array.from(root.querySelectorAll("#mp-layers [data-layer]"))

  const state = root.mapState ??= { seq: 0, map: null, markers: new Map(), layers: {}, activeBase: null }

  function focusWard(wardCode) {
    const w = wards.find(x => x.ward === String(wardCode))
    if (!w) return
    if (wardList) {
      for (const b of wardList.querySelectorAll(".mp-ward-btn")) {
        b.setAttribute("aria-pressed", b.dataset.ward === w.ward ? "true" : "false")
      }
    }
    if (hudWard) hudWard.textContent = `${w.name} (${w.status} · ${w.rules_verified} verified rules · Handover: ${w.handover_status})`
    if (hudCoords) hudCoords.textContent = `${w.lat.toFixed(4)}°N, ${w.lng.toFixed(4)}°E`
    if (state.map) {
      state.map.flyTo([w.lat, w.lng], w.ward === "48" ? 14 : 13, { duration: 0.9 })
      const m = state.markers.get(w.ward)
      if (m) m.openPopup()
    }
  }

  function sendResolve(query) {
    state.seq++
    setStateValue("event", { seq: state.seq, query })
  }

  if (!root.ready) {
    root.ready = true

    if (wardList) {
      wardList.replaceChildren()
      for (const w of wards) {
        const btn = document.createElement("button")
        btn.type = "button"
        btn.className = "mp-ward-btn"
        btn.dataset.ward = w.ward
        btn.dataset.live = w.ward === "48" ? "true" : "false"
        btn.setAttribute("aria-pressed", w.ward === "48" ? "true" : "false")
        btn.innerHTML = `<div><strong>${w.name}</strong><small>${w.localities.join(", ")}</small></div><span class="mp-ward-pill">${w.ward === "48" ? "LIVE" : "MATRIX"}</span>`
        btn.onclick = () => focusWard(w.ward)
        wardList.append(btn)
      }
    }

    if (tableBody) {
      tableBody.replaceChildren()
      for (const w of wards) {
        const tr = document.createElement("tr")
        if (w.ward === "48") tr.className = "is-live"
        tr.innerHTML =
          `<td>${w.name}</td><td>${w.zone}</td><td>${w.status}</td>` +
          `<td>${w.rules_verified}</td><td>${w.matrix_cases}</td>` +
          `<td>${w.handover_status}</td><td>${w.ambiguity_note}</td>`
        tableBody.append(tr)
      }
    }

    if (resolveForm) {
      resolveForm.onsubmit = event => {
        event.preventDefault()
        sendResolve(resolveInput.value)
      }
    }
    for (const btn of root.querySelectorAll("[data-loc]")) {
      btn.onclick = () => {
        resolveInput.value = btn.dataset.loc
        sendResolve(btn.dataset.loc)
      }
    }

    async function initLeaflet() {
      if (!mapEl) return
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

        const map = L.map(mapEl, { center: [23.2167, 77.4344], zoom: 13, scrollWheelZoom: false })
        state.map = map

        const sat = L.layerGroup([
          L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { attribution: "Imagery © Esri", maxZoom: 18 }),
          L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", { maxZoom: 18, opacity: 0.9 })
        ])
        const terrain = L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", { attribution: "Terrain © OpenTopoMap · OSM", maxZoom: 17 })
        const street = L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", { attribution: "© OpenStreetMap · CARTO", maxZoom: 19 })

        state.layers = { satellite: sat, terrain, street }
        state.activeBase = sat.addTo(map)

        L.circle([23.2167, 77.4344], { radius: 1200, color: "#c52e21", weight: 2.5, fillColor: "#c52e21", fillOpacity: 0.16 }).addTo(map)

        for (const w of wards) {
          const isLive = w.ward === "48"
          const marker = L.circleMarker([w.lat, w.lng], {
            radius: isLive ? 10 : 7,
            color: "#ffffff",
            weight: 2.5,
            fillColor: isLive ? "#c52e21" : "#1d4ed8",
            fillOpacity: 0.95
          }).addTo(map)
          marker.bindPopup(`<strong>${w.name}</strong><br>${w.status} · ${w.rules_verified} verified rules<br><small>${w.ambiguity_note}</small>`)
          marker.on("click", () => focusWard(w.ward))
          state.markers.set(w.ward, marker)
        }

        for (const btn of layerBtns) {
          btn.onclick = () => {
            const key = btn.dataset.layer
            if (!state.layers[key] || state.layers[key] === state.activeBase) return
            if (state.activeBase) map.removeLayer(state.activeBase)
            state.activeBase = state.layers[key].addTo(map)
            for (const b of layerBtns) b.setAttribute("aria-pressed", b.dataset.layer === key ? "true" : "false")
          }
        }
        setTimeout(() => map.invalidateSize(), 260)
      } catch {
        if (hudWard) hudWard.textContent = "Satellite tiles require internet access · Ward 48 active"
      }
    }
    initLeaflet()
  }

  if (data && data.seq === state.seq && data.resolution && resolveOut) {
    const res = data.resolution
    resolveOut.dataset.status = res.status
    resolveOut.replaceChildren()
    const strong = document.createElement("strong")
    strong.textContent = res.label
    const msg = document.createElement("div")
    msg.textContent = res.message
    resolveOut.append(strong, msg)
    if (res.ward) focusWard(res.ward)
    if (Array.isArray(res.candidates) && res.candidates.length) {
      const wrap = document.createElement("div")
      wrap.className = "mp-cand-list"
      for (const c of res.candidates) {
        const b = document.createElement("button")
        b.type = "button"
        b.className = "mp-cand-btn"
        b.textContent = `Fly to ${c.label} →`
        b.onclick = () => focusWard(c.ward)
        wrap.append(b)
      }
      resolveOut.append(wrap)
    }
    if (typeof bcAnimateSwap === "function") bcAnimateSwap(resolveOut, { y: 10, duration: 0.36 })
  }
}
