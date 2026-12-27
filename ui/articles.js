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
    if (typeof bcAnimateSwap === "function") {
      bcAnimateSwap(readerWrap.children, { y: 12, duration: 0.42, stagger: 0.04 })
    }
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

  const report = evalData.scenarios
  const summary = find("#scenario-summary")
  if (report) {
    const groups = report.groups.filter(row => row.stream !== "Unknown")
    const unknown = report.groups.find(row => row.stream === "Unknown")
    const sum = key => groups.reduce((count, row) => count + row[key], 0)
    summary.textContent = `Catalog v${report.catalog_version} · ${report.cases} scenarios. Of ${sum("total")} items with a known category, the guide classified ${sum("correct")} correctly and left ${sum("unresolved")} unresolved.`
    for (const row of groups) {
      const line = document.createElement("a")
      line.href = "/bins?stream=" + encodeURIComponent(row.stream)
      line.target = "_self"
      line.className = "scenario-line"
      line.dataset.stream = row.stream
      const label = document.createElement("span")
      label.textContent = row.stream
      const bar = document.createElement("i")
      bar.setAttribute("aria-hidden", "true")
      bar.style.setProperty("--fraction", (100 * row.correct / row.total) + "%")
      const count = document.createElement("b")
      count.textContent = `${row.correct} of ${row.total} correct`
      line.append(label, bar, count)
      find("#scenario-streams").append(line)
    }
    find("#scenario-unknown").textContent =
      `${unknown.correct} of ${unknown.total} unsupported cases stayed Unknown. ${sum("wrong_stream")} incorrect categories. ${unknown.unsafe_guess} guesses on Unknown cases.`
    find("#scenario-checks").textContent =
      `${report.missing_sources} answers without sources. ${report.unsupported_directions} unsupported handover claims. ${report.unexpected_suggestions} unexpected suggestions on Unknown cases.`
  } else {
    summary.textContent = "No saved scenario report is available for this catalog version."
    find("#scenario-method").hidden = true
  }

  if (scoreWrap && Number.isInteger(evalData.catalog_total)) {
    const checks = [
      [`${evalData.canonical_hits}/${evalData.catalog_total}`, "Catalog entries found in suggestions"],
      [`${evalData.robustness_passed}/${evalData.robustness_total}`, "Spelling, language and fallback checks passed"],
      [evalData.unsafe_guesses, "Unexpected matches in fallback checks"]
    ]
    for (const [value, label] of checks) {
      const div = document.createElement("div")
      div.className = "audit-kpi"
      const number = document.createElement("strong")
      number.textContent = value
      const description = document.createElement("span")
      description.textContent = label
      div.append(number, description)
      scoreWrap.append(div)
    }
  } else {
    scoreWrap.textContent = "Current checks unavailable."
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

  function selectMode(active, animate = false) {
    for (const btn of modeBtns) {
      const selected = btn === active
      const panel = find("#art-" + btn.dataset.mode + "-panel")
      btn.setAttribute("aria-selected", String(selected))
      btn.tabIndex = selected ? 0 : -1
      panel.hidden = !selected
      if (selected && animate && typeof bcAnimateSwap === "function") {
        bcAnimateSwap(panel, { y: 14, duration: 0.44 })
      }
    }
  }
  modeBtns.forEach((btn, index) => {
    const panel = find("#art-" + btn.dataset.mode + "-panel")
    btn.id = "tab-" + btn.dataset.mode
    btn.setAttribute("aria-controls", panel.id)
    panel.setAttribute("role", "tabpanel")
    panel.setAttribute("aria-labelledby", btn.id)
    btn.onclick = () => selectMode(btn, true)
    btn.onkeydown = event => {
      const last = modeBtns.length - 1
      const keys = {ArrowLeft:index ? index-1 : last, ArrowRight:index === last ? 0 : index+1, Home:0, End:last}
      if (!Object.hasOwn(keys, event.key)) return
      event.preventDefault()
      const next = modeBtns[keys[event.key]]
      selectMode(next, true)
      next.focus()
    }
  })
  const requested = new URLSearchParams(location.search).get("view")
  selectMode(modeBtns.find(btn => btn.dataset.mode === requested) || modeBtns[0])
}
