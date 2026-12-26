function renderPage({ parentElement, data, setStateValue }) {
  const root = parentElement.querySelector(".schemes-page")
  if (!root) return

  const find = s => root.querySelector(s)
  const raw = find("#schemes-civic-data")
  let civic = {}
  try { civic = JSON.parse(raw.textContent) } catch { civic = {} }
  const schemes = civic.schemes || []

  const tabsWrap = find("#sc-tabs")
  const codeNode = find("#sc-code")
  const effNode = find("#sc-eff")
  const titleNode = find("#sc-title")
  const agencyNode = find("#sc-agency")
  const summaryNode = find("#sc-summary")
  const listNode = find("#sc-checklist")
  const progNode = find("#sc-progress")
  const srcNode = find("#sc-source")
  const form = find("#fb-form")
  const statusNode = find("#fb-status")

  const state = root.schemesState ??= { seq: 0, activeId: schemes[0]?.id || "" }

  function renderScheme(id) {
    const sc = schemes.find(x => x.id === id) || schemes[0]
    if (!sc) return
    state.activeId = sc.id
    for (const btn of tabsWrap.querySelectorAll(".sc-tab-btn")) {
      btn.setAttribute("aria-selected", btn.dataset.id === sc.id ? "true" : "false")
    }
    if (codeNode) codeNode.textContent = sc.code
    if (effNode) effNode.textContent = sc.effective
    if (titleNode) titleNode.textContent = sc.title
    if (agencyNode) agencyNode.textContent = `${sc.agency} · ${sc.stream_focus}`
    if (summaryNode) summaryNode.textContent = sc.summary
    if (srcNode) {
      srcNode.href = sc.source_url
      srcNode.textContent = `${sc.source_label} ↗`
    }

    if (listNode) {
      listNode.replaceChildren()
      const updateProgress = () => {
        const boxes = Array.from(listNode.querySelectorAll("input[type='checkbox']"))
        const done = boxes.filter(b => b.checked).length
        if (progNode) progNode.textContent = `${done} / ${boxes.length} checked`
      }
      for (const actionText of sc.resident_actions) {
        const label = document.createElement("label")
        label.className = "sc-check-item"
        const cb = document.createElement("input")
        cb.type = "checkbox"
        cb.onchange = () => {
          label.classList.toggle("checked", cb.checked)
          updateProgress()
        }
        const span = document.createElement("span")
        span.textContent = actionText
        label.append(cb, span)
        listNode.append(label)
      }
      updateProgress()
    }
  }

  if (!root.ready) {
    root.ready = true
    if (tabsWrap) {
      tabsWrap.replaceChildren()
      for (const sc of schemes) {
        const btn = document.createElement("button")
        btn.type = "button"
        btn.role = "tab"
        btn.className = "sc-tab-btn"
        btn.dataset.id = sc.id
        btn.textContent = sc.code
        btn.onclick = () => renderScheme(sc.id)
        tabsWrap.append(btn)
      }
    }
    renderScheme(state.activeId)

    if (form) {
      form.onsubmit = event => {
        event.preventDefault()
        state.seq++
        setStateValue("event", {
          seq: state.seq,
          ward: "48",
          report_type: find("#fb-type").value,
          reason: find("#fb-reason").value,
          stream: find("#fb-stream").value,
          rule_id: find("#fb-rule").value.trim() || "UNSPECIFIED",
          note: find("#fb-note").value.trim()
        })
      }
    }
  }

  if (data && data.summary) {
    const s = data.summary
    if (find("#fb-total")) find("#fb-total").textContent = String(s.total ?? 0)
    if (find("#fb-open")) find("#fb-open").textContent = String(s.open ?? 0)
    if (find("#fb-worker")) find("#fb-worker").textContent = String(s.worker_missorts ?? 0)
  }

  if (data && data.seq === state.seq && data.submitted && statusNode) {
    const rec = data.submitted
    statusNode.textContent = rec.duplicate
      ? `Report #${rec.id} already logged in this hour (duplicate-safe).`
      : `Report #${rec.id} logged anonymously to Ward 48 steward queue.`
    if (!rec.duplicate && find("#fb-note")) find("#fb-note").value = ""
  }
}
