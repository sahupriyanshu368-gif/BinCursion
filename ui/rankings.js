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

  const shell=root.closest(".shell")
  let currentYear
  function renderYear(year) {
    currentYear=year
    const hi=shell.dataset.lang==="hi"
    const editions={"2025-26":10,"2024-25":9,"2023":8}
    const notes={"2025-26":"भोपाल के लिए स्थानीय सफ़ाई के ताज़ा अंक उपलब्ध नहीं हैं।","2024-25":"भोपाल दस लाख से अधिक आबादी वाले प्रमुख स्वच्छ शहरों में शामिल रहा।","2023":"एक लाख से अधिक आबादी वाले शहरों में भोपाल पाँचवें स्थान पर रहा।"}

    const data = rankings[year]
    if (!data) return
    for (const btn of yrBtns) {
      const n=editions[btn.dataset.year]
      btn.textContent=btn.dataset.year+(hi?" ("+n+"वाँ संस्करण)":" ("+n+"th Ed.)")
      btn.setAttribute("aria-selected", btn.dataset.year === year ? "true" : "false")
    }
    if (edition) edition.textContent = hi?`स्वच्छ सर्वेक्षण ${year} · ${editions[year]}वाँ संस्करण`:`Swachh Survekshan ${year} · ${data.edition}`
    if (framework) framework.textContent = hi?["राष्ट्रीय स्वच्छता रैंकिंग","जनसंख्या के अनुसार शहरों की श्रेणियाँ","सुपर स्वच्छ लीग और स्वच्छ शहर जोड़ी"][editions[year]-8]:data.framework
    if (source) {
      source.href = data.source_url
      source.textContent = hi?"स्वच्छ सर्वेक्षण का आधिकारिक स्रोत ↗":`${data.source_label} ↗`
    }
    if (bhopalNote) bhopalNote.textContent = hi?notes[year]:year==="2025-26"?"Local cleanliness scores for Bhopal are unavailable.":data.bhopal_note
    if (!list) return
    list.replaceChildren()
    const cards = []
    for (const row of data.entries) {
      const card = buildTicket(rankingLabel(row,hi))
      cards.push(card)
      list.append(card)
    }
    if (typeof bcAnimateSwap === "function" && cards.length) {
      bcAnimateSwap(cards, { y: 20, duration: 0.54, stagger: 0.055 })
    }
  }

  for (const btn of yrBtns) {
    btn.onclick = () => renderYear(btn.dataset.year)
  }
  shell.addEventListener("bc-lang-change",()=>renderYear(currentYear),{signal:shell.listeners.signal})
  renderYear("2025-26")
}
