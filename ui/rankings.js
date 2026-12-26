function renderPage({ parentElement }) {
  const root = parentElement.querySelector(".rankings-page")
  if (!root || root.ready) return
  root.ready = true

  const find = s => root.querySelector(s)
  const raw = find("#rankings-data")
  let civic = {}
  try { civic = JSON.parse(raw.textContent) } catch { civic = {} }
  const rankings = civic.rankings || {}

  const yrBtns = Array.from(root.querySelectorAll("[data-year]"))
  const edition = find("#rk-edition")
  const framework = find("#rk-framework")
  const source = find("#rk-source")
  const bhopalNote = find("#rk-bhopal-note")
  const list = find("#rk-list")

  let gsapLib = null
  import("https://esm.sh/gsap@3.12.5")
    .then(mod => { gsapLib = mod.gsap || mod.default || null })
    .catch(() => {})

  const AWARD_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="5"/><path d="M9 13.5 7 22l5-2.5L17 22l-2-8.5"/></svg>'

  function buildTicket(row) {
    const el = document.createElement("article")
    el.className = "ticket-card" + (row.bhopal ? " is-bhopal" : "")
    el.dataset.tone = row.tone || "teal"

    const sat = document.createElement("div")
    sat.className = "ticket-sat"
    sat.style.backgroundImage = `url('/app/static/cities/${row.slug}.webp')`

    const veil = document.createElement("div")
    veil.className = "ticket-veil"

    const left = document.createElement("div")
    left.className = "ticket-left"

    const topRow = document.createElement("div")
    topRow.className = "ticket-top-row"

    const boxNum = document.createElement("span")
    boxNum.className = "ticket-box-num"
    boxNum.textContent = String(row.rank).padStart(2, "0")

    const stateHead = document.createElement("span")
    stateHead.className = "ticket-state-head"
    stateHead.textContent = row.state

    const stub = document.createElement("span")
    stub.className = "ticket-stub"
    stub.innerHTML = `${AWARD_ICON}<span>${row.badge || "TOP 10"}</span>`

    topRow.append(boxNum, stateHead, stub)

    const botRow = document.createElement("div")
    botRow.className = "ticket-bottom-row"

    const crest = document.createElement("span")
    crest.className = "ticket-crest"
    crest.textContent = row.code || "IN"

    const cityBlock = document.createElement("div")
    cityBlock.className = "ticket-city-block"
    const h2 = document.createElement("h2")
    h2.className = "ticket-city-name"
    h2.textContent = row.city
    const sub = document.createElement("span")
    sub.className = "ticket-tier-sub"
    sub.textContent = row.tier
    cityBlock.append(h2, sub)

    botRow.append(crest, cityBlock)
    left.append(topRow, botRow)

    const right = document.createElement("div")
    right.className = "ticket-right"

    const statA = document.createElement("div")
    statA.className = "ticket-stat"
    statA.innerHTML = `<span class="ticket-stat-lbl">${row.metric_a_lbl || "Rank"}</span><span class="ticket-stat-val">${row.metric_a || row.rank}</span>`

    const statB = document.createElement("div")
    statB.className = "ticket-stat"
    statB.innerHTML = `<span class="ticket-stat-lbl">${row.metric_b_lbl || "Tier"}</span><span class="ticket-stat-val">${row.metric_b || "IN"}</span>`

    right.append(statA, statB)
    el.append(sat, veil, left, right)
    return el
  }

  function renderYear(year) {
    const data = rankings[year]
    if (!data) return
    for (const btn of yrBtns) {
      btn.setAttribute("aria-selected", btn.dataset.year === year ? "true" : "false")
    }
    if (edition) edition.textContent = `Swachh Survekshan ${year} · ${data.edition}`
    if (framework) framework.textContent = data.framework
    if (source) {
      source.href = data.source_url
      source.textContent = `${data.source_label} ↗`
    }
    if (bhopalNote) bhopalNote.textContent = `Bhopal focus: ${data.bhopal_note}`
    if (!list) return
    list.replaceChildren()
    const cards = []
    for (const row of data.entries) {
      const card = buildTicket(row)
      cards.push(card)
      list.append(card)
    }
    if (gsapLib && cards.length) {
      gsapLib.fromTo(
        cards,
        { opacity: 0, y: 18, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 0.42, stagger: 0.045, ease: "power3.out", clearProps: "transform" }
      )
    }
  }

  for (const btn of yrBtns) {
    btn.onclick = () => renderYear(btn.dataset.year)
  }
  renderYear("2025-26")
}
