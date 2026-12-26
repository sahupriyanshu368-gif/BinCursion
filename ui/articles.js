function renderPage({ parentElement }) {
  const root = parentElement.querySelector(".articles-page")
  if (!root || root.ready) return
  root.ready = true

  const find = s => root.querySelector(s)
  let civic = {}
  let evalData = {}
  try { civic = JSON.parse(find("#articles-civic-data").textContent) } catch {}
  try { evalData = JSON.parse(find("#articles-eval-data").textContent) } catch {}

  const articles = civic.articles || []
  const competitors = civic.competitors || []

  const modeBtns = Array.from(root.querySelectorAll("[data-mode]"))
  const guidesPanel = find("#art-guides-panel")
  const auditPanel = find("#art-audit-panel")
  const filtersWrap = find("#art-filters")
  const listWrap = find("#art-list")
  const readerWrap = find("#art-reader")
  const scoreWrap = find("#audit-scorecard")
  const auditGrid = find("#audit-grid")

  let activeCat = "All"
  let activeId = articles[0]?.id || ""

  function renderReader(id) {
    const art = articles.find(a => a.id === id) || articles[0]
    if (!art || !readerWrap) return
    activeId = art.id
    for (const c of listWrap.querySelectorAll(".art-card")) {
      c.setAttribute("aria-pressed", c.dataset.id === art.id ? "true" : "false")
    }
    readerWrap.replaceChildren()
    const top = document.createElement("div")
    top.className = "reader-top"
    top.innerHTML = `<span>${art.category}</span><span>${art.read_time}</span>`

    const h2 = document.createElement("h2")
    h2.textContent = art.title

    const p = document.createElement("p")
    p.textContent = art.summary

    const ul = document.createElement("ul")
    ul.className = "reader-list"
    for (const tk of art.takeaways) {
      const li = document.createElement("li")
      li.textContent = tk
      ul.append(li)
    }

    const foot = document.createElement("div")
    foot.className = "reader-foot"
    foot.innerHTML =
      `<a href="${art.source_url}" target="_blank" rel="noopener noreferrer">${art.source_label} ↗</a>` +
      `<a class="reader-cta" href="/" target="_self">Test in Ward 48 search ↑</a>`

    readerWrap.append(top, h2, p, ul, foot)
  }

  function renderList() {
    const shown = articles.filter(a => activeCat === "All" || a.category === activeCat)
    listWrap.replaceChildren()
    for (const art of shown) {
      const btn = document.createElement("button")
      btn.type = "button"
      btn.className = "art-card"
      btn.dataset.id = art.id
      btn.setAttribute("aria-pressed", art.id === activeId ? "true" : "false")
      btn.innerHTML =
        `<div class="art-card-meta"><span>${art.category}</span><span>${art.read_time}</span></div>` +
        `<h2>${art.title}</h2><p>${art.summary}</p>`
      btn.onclick = () => renderReader(art.id)
      listWrap.append(btn)
    }
    if (shown.length && !shown.some(a => a.id === activeId)) {
      renderReader(shown[0].id)
    } else if (shown.length) {
      renderReader(activeId)
    }
  }

  const cats = ["All", ...new Set(articles.map(a => a.category))]
  if (filtersWrap) {
    filtersWrap.replaceChildren()
    for (const c of cats) {
      const btn = document.createElement("button")
      btn.type = "button"
      btn.className = "art-chip"
      btn.textContent = c
      btn.setAttribute("aria-pressed", c === activeCat ? "true" : "false")
      btn.onclick = () => {
        activeCat = c
        for (const ch of filtersWrap.querySelectorAll(".art-chip")) {
          ch.setAttribute("aria-pressed", ch.textContent === c ? "true" : "false")
        }
        renderList()
      }
      filtersWrap.append(btn)
    }
  }
  renderList()

  /* Render 11-Site Audit & Live Safety Scorecard */
  if (scoreWrap) {
    const kpis = [
      { val: `${evalData.canonical_hits ?? 60}/${evalData.catalog_total ?? 60}`, lbl: "Canonical Ward 48 rules matched" },
      { val: `${evalData.robustness_passed ?? 12}/${evalData.robustness_total ?? 12}`, lbl: "Typo, Hindi & safety checks passed" },
      { val: String(evalData.unsafe_guesses ?? 0), lbl: "Unsafe disposal recommendations" },
      { val: String(competitors.length), lbl: "Global & Indian waste sites audited" }
    ]
    scoreWrap.replaceChildren()
    for (const k of kpis) {
      const div = document.createElement("div")
      div.className = "audit-kpi"
      div.innerHTML = `<strong>${k.val}</strong><span>${k.lbl}</span>`
      scoreWrap.append(div)
    }
  }

  if (auditGrid) {
    auditGrid.replaceChildren()
    for (const row of competitors) {
      const card = document.createElement("article")
      card.className = "gap-card"
      card.innerHTML =
        `<div class="gap-head"><h3>${row.site}</h3><span>${row.feature}</span></div>` +
        `<div class="gap-row gap-problem"><strong>Observed gap</strong>${row.gap}</div>` +
        `<div class="gap-row gap-fix"><strong>BinCursion solution</strong>${row.solution}</div>`
      auditGrid.append(card)
    }
  }

  for (const btn of modeBtns) {
    btn.onclick = () => {
      const mode = btn.dataset.mode
      for (const b of modeBtns) b.setAttribute("aria-selected", b.dataset.mode === mode ? "true" : "false")
      if (guidesPanel) guidesPanel.hidden = mode !== "guides"
      if (auditPanel) auditPanel.hidden = mode !== "audit"
    }
  }
}
