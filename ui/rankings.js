function renderPage({ parentElement }) {
  const root = parentElement.querySelector(".rankings-page")
  if (!root || root.ready) return
  root.ready = true

  const shell = root.closest(".shell")
  const { signal } = shell.listeners
  const find = s => root.querySelector(s)
  const isHi = () => shell.dataset.lang === "hi"
  const t = (en, hi) => (isHi() ? hi : en)

  let civic = {}
  try { civic = JSON.parse(find("#rankings-data").textContent) } catch { civic = {} }
  const rankings = civic.rankings || {}
  const years = civic.survey_years || Object.keys(rankings)
  const statesList = civic.states || []
  const streaksList = civic.streaks || []

  const stateByName = new Map(statesList.map(s => [s.state, s]))
  const streakByCity = new Map(streaksList.map(s => [s.city.toLowerCase(), s]))

  const BAND_LABELS = {
    leading: { en: "Leading (80+)", hi: "अग्रणी (80+)" },
    strong: { en: "Strong (68–79)", hi: "मजबूत (68–79)" },
    improving: { en: "Improving (55–67)", hi: "सुधार पथ (55–67)" },
    focus: { en: "Priority Focus (<55)", hi: "प्राथमिक ध्यान (<55)" }
  }

  const state = {
    mode: "year",
    year: years[0] || "2025-26",
    query: "",
    stateFilter: "all",
    sort: "rank-asc",
    mapBand: "all",
    previewState: "Madhya Pradesh",
    chartCities: new Set(["Indore", "Bhopal", "Surat", "Navi Mumbai", "Vijayawada"]),
    modal: null
  }

  const yrWrap = find("#rk-years")
  const modeBtns = Array.from(root.querySelectorAll("[data-mode]"))
  const bandBtns = Array.from(root.querySelectorAll("[data-band]"))
  const searchInput = find("#rk-search")
  const stateSelect = find("#rk-state-filter")
  const sortSelect = find("#rk-sort")
  const metaBar = find("#rk-meta-bar")
  const edition = find("#rk-edition")
  const framework = find("#rk-framework")
  const source = find("#rk-source")
  const bhopalNote = find("#rk-bhopal-note")
  const list = find("#rk-list")
  const podiumList = find("#rk-podium-list")
  const mapHover = find("#rk-map-hover")
  const statePreview = find("#rk-state-preview")
  const quickStatesEl = find("#rk-quick-states")
  const trendChart = find("#rk-trend-chart")
  const chartToggles = find("#rk-chart-toggles")
  const stateBars = find("#rk-state-bars")
  const modal = find("#rk-modal")
  const modalTitle = find("#rk-modal-title")
  const modalSub = find("#rk-modal-sub")
  const modalCrumbs = find("#rk-modal-crumbs")
  const modalBody = find("#rk-modal-body")
  const crumbCurrent = find("#rk-crumb-current")

  const stateName = s => (isHi() && s.hi ? s.hi : s.state)

  // Light-dismiss fallback for browsers without native <dialog closedby="any">
  if (modal && !("closedBy" in HTMLDialogElement.prototype)) {
    const outside = e => {
      const r = modal.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }
    let pressedOut = false
    modal.addEventListener("pointerdown", e => { pressedOut = outside(e) }, { signal })
    modal.addEventListener("pointerup", e => { if (pressedOut && outside(e)) modal.close() }, { signal })
  }

  function findCityHistory(cityName) {
    const norm = cityName.toLowerCase().split("·")[0].trim()
    const known = streakByCity.get(norm)
    const history = {}
    for (const yr of years) {
      const entry = (rankings[yr]?.entries || []).find(
        e => e.city.toLowerCase().split("·")[0].trim() === norm || e.city.toLowerCase().includes(norm)
      )
      if (entry) history[yr] = entry.rank
    }
    if (known) return { ...known.years, ...history }
    return history
  }

  function renderPodium() {
    if (!podiumList) return
    podiumList.replaceChildren()
    for (const item of streaksList.slice(0, 3)) {
      const btn = document.createElement("button")
      btn.type = "button"
      btn.className = "rk-podium-item"
      btn.dataset.medal = String(item.rank)
      const stObj = stateByName.get(item.state)
      btn.innerHTML =
        `<span class="rk-pod-rank">#${item.rank}</span>` +
        `<span class="rk-pod-copy"><strong>${item.city} · ${stObj ? stateName(stObj) : item.state}</strong>` +
        `<span>${isHi() ? item.streak_label_hi : item.streak_label}</span></span>` +
        `<span class="rk-pod-badge">${item.top10_count}/10 ${t("Yrs", "वर्ष")}</span>`
      btn.onclick = () => openCityModal(item.city, item.state, item.slug)
      podiumList.append(btn)
    }
  }

  function updateIndiaHeatmap() {
    const svg = find("#rk-india-svg")
    if (!svg) return
    for (const path of svg.querySelectorAll(".in-state")) {
      const st = stateByName.get(path.dataset.state)
      if (st) {
        path.dataset.band = st.band
        path.setAttribute("aria-label", `${stateName(st)}, ${t("Score", "स्कोर")} ${st.score}`)
      }
      const dim = state.mapBand !== "all" && (!st || st.band !== state.mapBand)
      path.classList.toggle("is-dim", dim)
      path.classList.toggle("is-selected", path.dataset.state === state.previewState)
    }
    for (const btn of bandBtns) {
      btn.setAttribute("aria-pressed", String(btn.dataset.band === state.mapBand))
    }
    renderStatePreview(state.previewState)
  }

  function renderStatePreview(name) {
    const st = stateByName.get(name) || statesList[0]
    if (!st || !statePreview) return
    state.previewState = st.state
    const bLbl = BAND_LABELS[st.band]?.[isHi() ? "hi" : "en"] || st.band
    const cityCount = (st.top_cities || []).length
    const topLblEn = cityCount >= 10 ? "Top 10" : `Top ${cityCount}`
    const topLblHi = cityCount >= 10 ? "शीर्ष 10" : `शीर्ष ${cityCount}`
    statePreview.innerHTML =
      `<div class="rk-sp-top"><h3>${stateName(st)} (${st.code})</h3>` +
      `<span class="rk-band-tag" data-band="${st.band}">${bLbl} · ${st.score}/100</span></div>` +
      `<p class="rk-sp-summary">${isHi() ? st.summary_hi : st.summary}</p>` +
      `<div class="rk-sp-actions">` +
      `<button type="button" class="rk-sp-open">${t("Open " + st.state + " " + topLblEn + " →", stateName(st) + " के " + topLblHi + " देखें →")}</button>` +
      `<small>${t("Best city", "शीर्ष शहर")}: <strong>${st.best_city}</strong> (#${st.best_rank}) · ${st.trend}</small>` +
      `</div>`
    statePreview.querySelector(".rk-sp-open").onclick = () => openStateModal(st.state)
    if (mapHover) {
      mapHover.textContent = `${stateName(st)} · ${st.score}/100 · ${st.best_city}`
    }
  }

  function wireIndiaMap() {
    const svg = find("#rk-india-svg")
    if (!svg || svg.dataset.wired) return
    svg.dataset.wired = "1"
    for (const path of svg.querySelectorAll(".in-state")) {
      const name = path.dataset.state
      path.addEventListener("mouseenter", () => {
        renderStatePreview(name)
        for (const p of svg.querySelectorAll(".in-state")) p.classList.toggle("is-selected", p === path)
      }, { signal })
      path.addEventListener("click", () => {
        renderStatePreview(name)
        openStateModal(name)
      }, { signal })
      path.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          renderStatePreview(name)
          openStateModal(name)
        }
      }, { signal })
    }
  }

  function renderQuickStates() {
    if (!quickStatesEl) return
    const featured = ["Maharashtra", "Madhya Pradesh", "Gujarat", "Andhra Pradesh", "Uttar Pradesh", "Karnataka", "Delhi", "Jammu and Kashmir", "Ladakh"]
    quickStatesEl.replaceChildren()
    for (const name of featured) {
      const st = stateByName.get(name)
      if (!st) continue
      const btn = document.createElement("button")
      btn.type = "button"
      btn.className = "rk-qstate-btn"
      btn.dataset.openState = st.state
      btn.textContent = stateName(st)
      btn.onclick = () => {
        renderStatePreview(st.state)
        updateIndiaHeatmap()
        openStateModal(st.state)
      }
      quickStatesEl.append(btn)
    }
  }

  function renderYearPills() {
    if (!yrWrap) return
    yrWrap.hidden = state.mode !== "year"
    yrWrap.replaceChildren()
    for (const yr of years) {
      const data = rankings[yr]
      if (!data) continue
      const btn = document.createElement("button")
      btn.type = "button"
      btn.role = "tab"
      btn.className = "rk-yr-btn"
      btn.dataset.year = yr
      btn.setAttribute("aria-selected", String(yr === state.year))
      btn.textContent = isHi() ? `${yr} (${data.edition_num}वाँ)` : `${yr} (${data.edition_num}${data.edition_num === 1 ? "st" : data.edition_num === 2 ? "nd" : data.edition_num === 3 ? "rd" : "th"})`
      btn.onclick = () => {
        state.year = yr
        renderExplorer()
      }
      yrWrap.append(btn)
    }
  }

  function populateDropdowns() {
    if (stateSelect) {
      const prev = state.stateFilter
      stateSelect.replaceChildren()
      const allOpt = document.createElement("option")
      allOpt.value = "all"
      allOpt.textContent = t("All States (36)", "सभी राज्य (36)")
      stateSelect.append(allOpt)
      for (const st of [...statesList].sort((a, b) => a.state.localeCompare(b.state))) {
        const opt = document.createElement("option")
        opt.value = st.state
        opt.textContent = `${stateName(st)} (${st.code})`
        stateSelect.append(opt)
      }
      stateSelect.value = prev
    }

    if (sortSelect) {
      const opts = state.mode === "state"
        ? [
            ["score-desc", t("Cleanliness Score (High → Low)", "स्वच्छता स्कोर (अधिक → कम)")],
            ["hits-desc", t("Most Top-10 Finishes", "सर्वाधिक शीर्ष-10 स्थान")],
            ["name-asc", t("State Name (A → Z)", "राज्य का नाम (A → Z)")],
            ["score-asc", t("Priority Focus First", "सुधार प्राथमिकता पहले")]
          ]
        : state.mode === "streaks"
          ? [
              ["wins-desc", t("Most #1 Wins & Streak", "सर्वाधिक #1 जीत और स्ट्रीक")],
              ["top10-desc", t("Most Top-10 Years", "सर्वाधिक शीर्ष-10 वर्ष")],
              ["name-asc", t("City Name (A → Z)", "शहर का नाम (A → Z)")]
            ]
          : [
              ["rank-asc", t("Rank (1 → 10)", "रैंक (1 → 10)")],
              ["rank-desc", t("Rank (10 → 1)", "रैंक (10 → 1)")],
              ["city-asc", t("City (A → Z)", "शहर (A → Z)")],
              ["state-asc", t("State (A → Z)", "राज्य (A → Z)")]
            ]
      const valid = opts.map(o => o[0])
      if (!valid.includes(state.sort)) state.sort = opts[0][0]
      sortSelect.replaceChildren()
      for (const [val, lbl] of opts) {
        const opt = document.createElement("option")
        opt.value = val
        opt.textContent = lbl
        sortSelect.append(opt)
      }
      sortSelect.value = state.sort
    }
  }

  function buildTicket(rawRow) {
    const hi = isHi()
    const row = typeof rankingLabel === "function" ? rankingLabel(rawRow, hi) : rawRow
    const el = document.createElement("article")
    el.className = "ticket-card" + (rawRow.bhopal ? " is-bhopal" : "")
    el.dataset.tone = rawRow.tone || "teal"

    const sat = document.createElement("div")
    sat.className = "ticket-sat"
    sat.style.backgroundImage = `url('/app/static/cities/${rawRow.slug}.webp')`

    const veil = document.createElement("div")
    veil.className = "ticket-veil"

    const left = document.createElement("div")
    left.className = "ticket-left"

    const topRow = document.createElement("div")
    topRow.className = "ticket-top-row"

    const boxNum = document.createElement("span")
    boxNum.className = "ticket-box-num"
    boxNum.textContent = String(rawRow.rank).padStart(2, "0")

    const stateBtn = document.createElement("button")
    stateBtn.type = "button"
    stateBtn.className = "ticket-state-btn"
    stateBtn.textContent = row.state + " ▾"
    stateBtn.onclick = () => openStateModal(rawRow.state)

    const stub = document.createElement("span")
    stub.className = "ticket-stub"
    stub.textContent = row.badge || "TOP 10"

    topRow.append(boxNum, stateBtn, stub)

    const botRow = document.createElement("div")
    botRow.className = "ticket-bottom-row"

    const crest = document.createElement("span")
    crest.className = "ticket-crest"
    crest.textContent = rawRow.code || "IN"

    const cityBtn = document.createElement("button")
    cityBtn.type = "button"
    cityBtn.className = "ticket-city-btn"
    cityBtn.innerHTML = `<div class="ticket-city-name">${row.city}</div><span class="ticket-tier-sub">${row.tier}</span>`
    cityBtn.onclick = () => openCityModal(rawRow.city, rawRow.state, rawRow.slug)

    botRow.append(crest, cityBtn)
    left.append(topRow, botRow)

    const right = document.createElement("div")
    right.className = "ticket-right"
    right.innerHTML =
      `<div class="ticket-stat"><span class="ticket-stat-lbl">${row.metric_a_lbl || "Rank"}</span><span class="ticket-stat-val">${row.metric_a || rawRow.rank}</span></div>` +
      `<div class="ticket-stat"><span class="ticket-stat-lbl">${row.metric_b_lbl || "Tier"}</span><span class="ticket-stat-val">${row.metric_b || "IN"}</span></div>`

    el.append(sat, veil, left, right)
    return el
  }

  function renderExplorer() {
    for (const btn of modeBtns) {
      btn.setAttribute("aria-selected", String(btn.dataset.mode === state.mode))
    }
    renderYearPills()
    populateDropdowns()

    if (crumbCurrent) {
      crumbCurrent.textContent = state.mode === "state"
        ? t("Swachh Rankings · States", "स्वच्छता रैंकिंग · राज्य")
        : state.mode === "streaks"
          ? t("Swachh Rankings · Streaks", "स्वच्छता रैंकिंग · स्ट्रीक")
          : `${t("Swachh Rankings", "स्वच्छता रैंकिंग")} · ${state.year}`
    }

    const q = state.query.trim().toLowerCase()
    list.replaceChildren()

    if (state.mode === "year") {
      list.dataset.layout = "stack"
      const data = rankings[state.year]
      if (!data) return
      metaBar.hidden = false
      bhopalNote.hidden = false
      edition.textContent = isHi() ? `स्वच्छ सर्वेक्षण ${state.year} · ${data.edition_num}वाँ संस्करण` : `Swachh Survekshan ${state.year} · ${data.edition}`
      framework.textContent = data.framework
      source.href = data.source_url
      source.textContent = isHi() ? "स्वच्छ सर्वेक्षण का आधिकारिक स्रोत ↗" : `${data.source_label} ↗`
      bhopalNote.textContent = data.bhopal_note

      let rows = [...data.entries]
      if (state.stateFilter !== "all") rows = rows.filter(r => r.state === state.stateFilter)
      if (q) rows = rows.filter(r => r.city.toLowerCase().includes(q) || r.state.toLowerCase().includes(q) || r.code.toLowerCase().includes(q))

      rows.sort((a, b) => {
        if (state.sort === "rank-desc") return b.rank - a.rank
        if (state.sort === "city-asc") return a.city.localeCompare(b.city)
        if (state.sort === "state-asc") return a.state.localeCompare(b.state) || a.rank - b.rank
        return a.rank - b.rank
      })

      if (!rows.length) {
        list.innerHTML = `<div class="rk-empty">${t("No ranked cities match this filter in " + state.year + ". Switch to 'By State' or clear filters.", state.year + " में इस फ़िल्टर से कोई शहर नहीं मिला। फ़िल्टर हटाएँ या 'राज्य के अनुसार' चुनें।")}</div>`
        return
      }
      const cards = rows.map(buildTicket)
      list.append(...cards)
      if (typeof bcAnimateSwap === "function") bcAnimateSwap(cards, { y: 16, duration: 0.44, stagger: 0.04 })
    } else if (state.mode === "state") {
      list.dataset.layout = "grid"
      metaBar.hidden = true
      bhopalNote.hidden = true
      let rows = [...statesList]
      if (state.stateFilter !== "all") rows = rows.filter(s => s.state === state.stateFilter)
      if (q) rows = rows.filter(s => s.state.toLowerCase().includes(q) || (s.hi || "").includes(q) || s.best_city.toLowerCase().includes(q) || s.code.toLowerCase().includes(q))

      rows.sort((a, b) => {
        if (state.sort === "hits-desc") return b.top10_hits - a.top10_hits || b.score - a.score
        if (state.sort === "name-asc") return a.state.localeCompare(b.state)
        if (state.sort === "score-asc") return a.score - b.score
        return b.score - a.score
      })

      if (!rows.length) {
        list.innerHTML = `<div class="rk-empty">${t("No matching states found.", "कोई राज्य नहीं मिला।")}</div>`
        return
      }
      for (const st of rows) {
        const card = document.createElement("button")
        card.type = "button"
        card.className = "state-card"
        card.dataset.stateCard = st.state
        const bLbl = BAND_LABELS[st.band]?.[isHi() ? "hi" : "en"] || st.band
        const nTop = (st.top_cities || []).length
        const topTag = nTop >= 10 ? t("Top 10 →", "शीर्ष 10 →") : t(`Top ${nTop} →`, `शीर्ष ${nTop} →`)
        card.innerHTML =
          `<div><div class="sc-top"><span class="sc-code-pill">${st.code}</span><span class="rk-band-tag" data-band="${st.band}">${st.score}/100 · ${bLbl}</span></div>` +
          `<h3>${stateName(st)}</h3>` +
          `<p>${isHi() ? st.summary_hi : st.summary}</p></div>` +
          `<div class="sc-foot"><span>${t("Top city", "शीर्ष शहर")}: ${st.best_city}</span><span class="sc-open-lbl">${topTag}</span></div>`
        card.onclick = () => openStateModal(st.state)
        list.append(card)
      }
    } else {
      list.dataset.layout = "stack"
      metaBar.hidden = true
      bhopalNote.hidden = true
      let rows = [...streaksList]
      if (state.stateFilter !== "all") rows = rows.filter(s => s.state === state.stateFilter)
      if (q) rows = rows.filter(s => s.city.toLowerCase().includes(q) || s.state.toLowerCase().includes(q))

      rows.sort((a, b) => {
        if (state.sort === "top10-desc") return b.top10_count - a.top10_count || b.wins - a.wins
        if (state.sort === "name-asc") return a.city.localeCompare(b.city)
        return b.wins - a.wins || b.top10_count - a.top10_count
      })

      if (!rows.length) {
        list.innerHTML = `<div class="rk-empty">${t("No streak records match this filter.", "कोई स्ट्रीक रिकॉर्ड नहीं मिला।")}</div>`
        return
      }
      for (const item of rows) {
        const card = document.createElement("article")
        card.className = "streak-card"
        const chips = years.slice().reverse().map(yr => {
          const r = item.years[yr]
          const cls = r === 1 ? "is-top1" : r && r <= 3 ? "is-top3" : ""
          return `<span class="yr-chip ${cls}">${yr.slice(2)}: #${r || "—"}</span>`
        }).join("")
        card.innerHTML =
          `<div><div class="streak-head"><span class="ticket-box-num">#${item.rank}</span><h3>${item.city}</h3><button type="button" class="ticket-state-btn">${item.state} ▾</button></div>` +
          `<p style="margin-top:8px;color:var(--muted)">${isHi() ? item.highlight_hi : item.highlight}</p>` +
          `<div class="streak-pills">${chips}</div></div>` +
          `<div><button type="button" class="rk-sp-open">${t("10-Yr Graph →", "10-साल ग्राफ़ →")}</button></div>`
        card.querySelector(".ticket-state-btn").onclick = () => openStateModal(item.state)
        card.querySelector(".rk-sp-open").onclick = () => openCityModal(item.city, item.state, item.slug)
        list.append(card)
      }
    }
  }

  // Decade SVG Line Graph + State Share Bar Chart
  const CHART_COLORS = {
    Indore: "#c52e21",
    Bhopal: "#173ead",
    Surat: "#15803d",
    "Navi Mumbai": "#d97706",
    Vijayawada: "#7c3aed"
  }

  function renderCharts() {
    const chronoYears = years.slice().reverse()
    if (chartToggles) {
      chartToggles.replaceChildren()
      for (const [city, color] of Object.entries(CHART_COLORS)) {
        const btn = document.createElement("button")
        btn.type = "button"
        btn.className = "rk-city-tog"
        btn.setAttribute("aria-pressed", String(state.chartCities.has(city)))
        btn.innerHTML = `<i class="sw-dot" style="background:${color}"></i><span>${city}</span>`
        btn.onclick = () => {
          if (state.chartCities.has(city) && state.chartCities.size > 1) state.chartCities.delete(city)
          else state.chartCities.add(city)
          renderCharts()
        }
        chartToggles.append(btn)
      }
    }

    if (trendChart) {
      const W = 620, H = 290, L = 44, R = 20, T = 20, B = 38
      const xStep = (W - L - R) / Math.max(1, chronoYears.length - 1)
      const yForRank = r => T + ((Math.min(25, Math.max(1, r)) - 1) / 24) * (H - T - B)

      let grid = ""
      for (const rankMark of [1, 5, 10, 15, 20, 25]) {
        const y = yForRank(rankMark)
        grid += `<line x1="${L}" y1="${y.toFixed(1)}" x2="${W - R}" y2="${y.toFixed(1)}" stroke="#e5ddd2" stroke-dasharray="4 4"/>`
        grid += `<text x="${L - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" font-weight="700" fill="#66554e">#${rankMark}</text>`
      }
      chronoYears.forEach((yr, idx) => {
        const x = L + idx * xStep
        grid += `<text x="${x.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="11" font-weight="700" fill="#66554e">${yr.replace("20", "'")}</text>`
      })

      let series = ""
      for (const [city, color] of Object.entries(CHART_COLORS)) {
        if (!state.chartCities.has(city)) continue
        const rec = streaksList.find(s => s.city === city)
        if (!rec) continue
        const pts = chronoYears.map((yr, idx) => {
          const r = rec.years[yr] || 20
          return [L + idx * xStep, yForRank(r), yr, r]
        })
        const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ")
        series += `<path d="${d}" fill="none" stroke="${color}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`
        for (const [x, y, yr, r] of pts) {
          series += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="${color}" stroke="#ffffff" stroke-width="1.8"><title>${city} (${yr}): #${r}</title></circle>`
        }
      }

      trendChart.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="10-year Swachh Survekshan rank chart">${grid}${series}</svg>`
    }

    if (stateBars) {
      const topStates = [...statesList].filter(s => s.top10_hits > 0).sort((a, b) => b.top10_hits - a.top10_hits).slice(0, 8)
      const maxHits = Math.max(...topStates.map(s => s.top10_hits), 1)
      stateBars.replaceChildren()
      for (const st of topStates) {
        const btn = document.createElement("button")
        btn.type = "button"
        btn.className = "rk-bar-row"
        const pct = Math.round((st.top10_hits / maxHits) * 100)
        btn.innerHTML =
          `<span class="rk-bar-lbl">${stateName(st)}</span>` +
          `<span class="rk-bar-track"><span class="rk-bar-fill" style="width:${pct}%"></span></span>` +
          `<span class="rk-bar-val">${st.top10_hits}</span>`
        btn.onclick = () => openStateModal(st.state)
        stateBars.append(btn)
      }
    }
  }

  // Interactive Pop-up Cards (<dialog>) for States (Year Top 10 + 10-Year History) and Cities
  function openStateModal(name, tab = "top10", yrKey = "2025-26") {
    const st = stateByName.get(name)
    if (!st || !modal) return
    state.modal = { type: "state", state: name, tab, yrKey }
    const bLbl = BAND_LABELS[st.band]?.[isHi() ? "hi" : "en"] || st.band

    modalCrumbs.innerHTML = `<span>${t("India", "भारत")}</span><span>/</span><span>${stateName(st)}</span>`
    modalTitle.textContent = `${stateName(st)} (${st.code})`
    modalSub.textContent = `${bLbl} · ${t("Composite Score", "स्कोर")}: ${st.score}/100 · ${st.trend}`

    modalBody.replaceChildren()

    const desc = document.createElement("p")
    desc.style.marginBottom = "16px"
    desc.textContent = isHi() ? st.summary_hi : st.summary
    modalBody.append(desc)

    const nCities = (st.top_cities || []).length
    const tabTopLbl = nCities >= 10 ? t("State Top 10", "राज्य के शीर्ष 10") : t(`State Top ${nCities}`, `राज्य के शीर्ष ${nCities}`)
    const bar = document.createElement("div")
    bar.className = "rk-m-toolbar"
    bar.innerHTML =
      `<div class="rk-m-tabs" role="tablist">` +
      `<button type="button" class="rk-m-tab" role="tab" data-mtab="top10" aria-selected="${tab === "top10"}">${tabTopLbl}</button>` +
      `<button type="button" class="rk-m-tab" role="tab" data-mtab="history" aria-selected="${tab === "history"}">${t("10-Year History", "10-वर्षीय इतिहास")}</button>` +
      `</div>`

    if (tab === "top10") {
      const sel = document.createElement("select")
      sel.className = "rk-m-year-sel"
      sel.setAttribute("aria-label", t("Select year for state top 10", "साल चुनें"))
      for (const yOpt of ["2025-26", "2024-25", "2023"]) {
        const o = document.createElement("option")
        o.value = yOpt
        o.textContent = `${t("Edition", "संस्करण")} ${yOpt}`
        sel.append(o)
      }
      sel.value = yrKey
      sel.onchange = () => openStateModal(name, "top10", sel.value)
      bar.append(sel)
    }

    for (const tb of bar.querySelectorAll("[data-mtab]")) {
      tb.onclick = () => openStateModal(name, tb.dataset.mtab, yrKey)
    }
    modalBody.append(bar)

    const rowsWrap = document.createElement("div")
    rowsWrap.className = "rk-m-list"

    if (tab === "top10") {
      const rankKey = yrKey === "2024-25" ? "rank_2024_25" : yrKey === "2023" ? "rank_2023" : "rank_2025_26"
      const sortedCities = [...(st.top_cities || [])].sort((a, b) => (a[rankKey] || 99) - (b[rankKey] || 99))
      for (const c of sortedCities) {
        const btn = document.createElement("button")
        btn.type = "button"
        btn.className = "rk-m-row"
        btn.innerHTML =
          `<span class="rk-m-num">#${c[rankKey]}</span>` +
          `<span><strong>${c.city}</strong><small>${c.note}</small></span>` +
          `<span class="rk-m-tag">${t("Best", "सर्वश्रेष्ठ")} #${c.best_rank}</span>`
        btn.onclick = () => openCityModal(c.city, st.state, null, st.state)
        rowsWrap.append(btn)
      }
    } else {
      let foundAny = false
      for (const yr of years) {
        const matches = (rankings[yr]?.entries || []).filter(e => e.state === st.state)
        if (!matches.length) continue
        foundAny = true
        for (const m of matches) {
          const btn = document.createElement("button")
          btn.type = "button"
          btn.className = "rk-m-row"
          btn.innerHTML =
            `<span class="rk-m-num">#${m.rank}</span>` +
            `<span><strong>${yr} · ${m.city}</strong><small>${m.tier}</small></span>` +
            `<span class="rk-m-tag">${m.badge}</span>`
          btn.onclick = () => openCityModal(m.city, st.state, m.slug, st.state)
          rowsWrap.append(btn)
        }
      }
      if (!foundAny) {
        rowsWrap.innerHTML = `<div class="rk-empty">${t("No city from " + st.state + " entered the National Top 10 (2016–2025-26), though " + st.best_city + " leads the state.", st.state + " से कोई शहर राष्ट्रीय शीर्ष 10 में नहीं आया, लेकिन " + st.best_city + " राज्य में अग्रणी है।")}</div>`
      }
    }
    modalBody.append(rowsWrap)

    const foot = document.createElement("div")
    foot.className = "rk-m-links"
    foot.innerHTML =
      `<a href="/schemes" target="_self">${t("SWM Rules 2026 →", "स्वच्छता नियम 2026 →")}</a>` +
      `<a href="/routine" target="_self">${t("Daily Sorting Routine →", "रोज़ की छँटाई →")}</a>` +
      (st.code === "MP" ? `<a href="/map" target="_self">${t("Open Bhopal Ward 48 Map →", "भोपाल वार्ड 48 नक्शा →")}</a>` : "")
    modalBody.append(foot)

    if (!modal.open) modal.showModal()
  }

  function openCityModal(cityName, stateStr, slug, backToState = null) {
    if (!modal) return
    const stObj = stateByName.get(stateStr)
    state.modal = { type: "city", city: cityName, state: stateStr, slug, backToState }
    const history = findCityHistory(cityName)
    const streak = streakByCity.get(cityName.toLowerCase().split("·")[0].trim())

    modalCrumbs.replaceChildren()
    if (backToState || stObj) {
      const backBtn = document.createElement("button")
      backBtn.type = "button"
      backBtn.textContent = `← ${stObj ? stateName(stObj) : stateStr} ${t("Top 10", "शीर्ष 10")}`
      backBtn.onclick = () => openStateModal(stateStr)
      modalCrumbs.append(backBtn)
    }

    modalTitle.textContent = cityName
    modalSub.textContent = `${stObj ? stateName(stObj) : stateStr} · ${streak ? (isHi() ? streak.streak_label_hi : streak.streak_label) : t("Swachh Survekshan Tracked City", "स्वच्छ सर्वेक्षण शहर")}`

    modalBody.replaceChildren()

    if (streak) {
      const p = document.createElement("p")
      p.style.marginBottom = "16px"
      p.textContent = isHi() ? streak.highlight_hi : streak.highlight
      modalBody.append(p)
    }

    const pillsWrap = document.createElement("div")
    pillsWrap.className = "streak-pills"
    pillsWrap.style.marginBottom = "18px"
    let hasHist = false
    for (const yr of years.slice().reverse()) {
      const r = history[yr]
      if (r) hasHist = true
      const span = document.createElement("span")
      span.className = "yr-chip " + (r === 1 ? "is-top1" : r && r <= 3 ? "is-top3" : "")
      span.textContent = `${yr}: ${r ? "#" + r : "—"}`
      pillsWrap.append(span)
    }
    if (!hasHist) {
      const note = document.createElement("p")
      note.style.color = "var(--muted)"
      note.textContent = t("Tracked at state-level Top 10 across recent Swachh Survekshan editions.", "हालिया स्वच्छ सर्वेक्षण संस्करणों में राज्य-स्तरीय शीर्ष 10 में शामिल।")
      modalBody.append(note)
    } else {
      modalBody.append(pillsWrap)
    }

    const actions = document.createElement("div")
    actions.className = "rk-m-links"
    if (stObj) {
      const stBtn = document.createElement("button")
      stBtn.type = "button"
      stBtn.className = "rk-sp-open"
      stBtn.textContent = t(`View all ${stObj.state} Top 10 →`, `${stateName(stObj)} के सभी शीर्ष 10 देखें →`)
      stBtn.onclick = () => openStateModal(stObj.state)
      actions.append(stBtn)
    }
    actions.insertAdjacentHTML("beforeend",
      `<a href="/map" target="_self">${t("Bhopal Map →", "भोपाल नक्शा →")}</a>` +
      `<a href="/bins" target="_self">${t("3D Bin Studio →", "3D डिब्बा स्टूडियो →")}</a>`
    )
    modalBody.append(actions)

    if (!modal.open) modal.showModal()
  }

  // Wire controls
  for (const btn of modeBtns) {
    btn.addEventListener("click", () => {
      state.mode = btn.dataset.mode
      renderExplorer()
    }, { signal })
  }
  for (const btn of bandBtns) {
    btn.addEventListener("click", () => {
      state.mapBand = btn.dataset.band
      updateIndiaHeatmap()
    }, { signal })
  }
  searchInput?.addEventListener("input", () => {
    state.query = searchInput.value
    renderExplorer()
  }, { signal })
  stateSelect?.addEventListener("change", () => {
    state.stateFilter = stateSelect.value
    renderExplorer()
  }, { signal })
  sortSelect?.addEventListener("change", () => {
    state.sort = sortSelect.value
    renderExplorer()
  }, { signal })

  function syncAll() {
    renderPodium()
    renderQuickStates()
    wireIndiaMap()
    updateIndiaHeatmap()
    renderExplorer()
    renderCharts()
  }

  shell.addEventListener("bc-lang-change", syncAll, { signal })
  syncAll()
}
