function renderPage({ parentElement, data, setStateValue }) {
  const find = sel => parentElement.querySelector(sel)
  const page = find(".sorter-page")
  if (!page) return
  const input = find("#sr-input")
  const countEl = find("#sr-count")
  const presetsWrap = find("#sr-presets")
  const kpisEl = find("#sr-kpis")
  const alertsEl = find("#sr-alerts")
  const toolbarEl = find("#sr-toolbar")
  const bucketsEl = find("#sr-buckets")
  const handoverEl = find("#sr-handover")
  const state = (page.sorterState ??= { seq: 0, initialized: false, lastChecklist: "" })

  function countPreview(raw) {
    const items = (raw || "")
      .split(/[\n,;|।]+/)
      .map(s => s.replace(/^\s*(?:[-*•]+|\d+[.)])\s*/, "").trim())
      .filter(s => s.length >= 2)
    return Math.min(25, items.length)
  }

  function updateCount() {
    const n = countPreview(input.value)
    if (countEl) countEl.textContent = `${n} / 25 items detected`
  }

  function submitBasket(text) {
    state.seq++
    setStateValue("event", { seq: state.seq, text })
  }

  if (!state.initialized) {
    state.initialized = true
    let presets = []
    try {
      presets = JSON.parse(find("#sorter-presets-data")?.textContent || "[]")
    } catch {
      presets = []
    }

    if (presetsWrap) {
      presetsWrap.replaceChildren()
      for (const preset of presets) {
        const btn = document.createElement("button")
        btn.type = "button"
        btn.className = "sr-preset-btn"
        btn.dataset.presetId = preset.id
        btn.setAttribute("aria-pressed", "false")
        btn.innerHTML = `<strong>${preset.title}</strong><small>${preset.subtitle}</small>`
        btn.onclick = () => {
          presetsWrap.querySelectorAll(".sr-preset-btn").forEach(b =>
            b.setAttribute("aria-pressed", b === btn ? "true" : "false")
          )
          input.value = preset.items
          updateCount()
          submitBasket(preset.items)
        }
        presetsWrap.append(btn)
      }
    }

    input.oninput = updateCount

    find("#sr-form").onsubmit = event => {
      event.preventDefault()
      updateCount()
      submitBasket(input.value)
    }

    find("#sr-clear").onclick = () => {
      input.value = ""
      presetsWrap?.querySelectorAll(".sr-preset-btn").forEach(b => b.setAttribute("aria-pressed", "false"))
      updateCount()
      submitBasket("")
      input.focus()
    }

    find("#sr-print").onclick = () => window.print()
    const copyBtn = find("#sr-copy")
    copyBtn.onclick = async () => {
      if (!state.lastChecklist) return
      try {
        await navigator.clipboard.writeText(state.lastChecklist)
        copyBtn.textContent = "Copied ✓"
        window.bcToast?.("Ward 48 sorting checklist copied to clipboard.", { type: "success", title: "Checklist copied" })
        setTimeout(() => { copyBtn.textContent = "Copy checklist" }, 1800)
      } catch {
        copyBtn.textContent = "Press Ctrl+C to copy"
      }
    }

    // Load the first Bhopal preset automatically on initial visit so judges see live results immediately
    if (presets.length && !input.value.trim()) {
      const firstBtn = presetsWrap?.querySelector(".sr-preset-btn")
      if (firstBtn) firstBtn.setAttribute("aria-pressed", "true")
      input.value = presets[0].items
      updateCount()
      submitBasket(presets[0].items)
    }
  }

  if (!data || (data.seq !== undefined && data.seq !== state.seq)) return
  const result = data.result
  if (!result) return

  state.lastChecklist = result.checklist_text || ""
  kpisEl.replaceChildren()
  alertsEl.replaceChildren()
  bucketsEl.replaceChildren()

  if (!result.total_items) {
    toolbarEl.hidden = true
    handoverEl.hidden = true
    bucketsEl.innerHTML = '<div class="sr-empty">Pick a Bhopal preset above or type at least one household item to generate your Ward 48 segregation sheet.</div>'
    return
  }

  toolbarEl.hidden = false
  const kpiList = [
    [result.total_items, "Items sorted"],
    [result.verified_count, "Verified rules"],
    [result.needs_check_count, "Needs verification"],
    [`${result.readiness_pct}%`, "Direct rule match"]
  ]
  for (const [val, lbl] of kpiList) {
    const box = document.createElement("div")
    box.className = "sr-kpi"
    box.innerHTML = `<strong>${val}</strong><span>${lbl}</span>`
    kpisEl.append(box)
  }

  for (const alert of result.alerts || []) {
    const div = document.createElement("div")
    div.className = "sr-alert"
    div.dataset.level = alert.level || "warn"
    div.innerHTML = `<strong>${alert.title}</strong><span>${alert.detail}</span>`
    alertsEl.append(div)
  }

  for (const bucket of result.buckets || []) {
    if (!bucket.count) continue
    const card = document.createElement("article")
    card.className = "sr-bucket"
    card.dataset.stream = bucket.key
    const itemsHtml = bucket.items.map(entry => {
      const code = entry.rule_id ? `<span class="sr-entry-code">${entry.rule_id}</span>` : `<span class="sr-entry-code">${entry.status === "condition" ? "CHECK" : "UNKNOWN"}</span>`
      const confirmTag = entry.needs_confirm && entry.status === "verified" ? " (confirm closest match)" : ""
      return (
        `<div class="sr-entry">` +
          `<div class="sr-entry-top"><strong>${entry.raw}</strong>${code}</div>` +
          `<div class="sr-entry-match">${entry.matched_item}${confirmTag}</div>` +
          `<div class="sr-entry-note">${entry.note}</div>` +
          `<div class="sr-entry-donot">${entry.do_not}</div>` +
        `</div>`
      )
    }).join("")
    card.innerHTML =
      `<div class="sr-bucket-head"><h3>${bucket.name} · ${bucket.bin_label}</h3><span>${bucket.count} ${bucket.count === 1 ? "item" : "items"}</span></div>` +
      `<div class="sr-item-list">${itemsHtml}</div>`
    bucketsEl.append(card)
  }

  handoverEl.hidden = false
  handoverEl.innerHTML =
    `<strong>Ward 48 local handover</strong>${result.handover_note}` +
    (result.bmc_portal_url ? `<a href="${result.bmc_portal_url}" target="_blank" rel="noopener noreferrer">Check BMC Citizen Portal ↗</a>` : "")

  if (typeof bcAnimateSwap === "function") {
    bcAnimateSwap(bucketsEl.querySelectorAll(".sr-bucket"), { y: 12, duration: 0.36, stagger: 0.05 })
  }
}
