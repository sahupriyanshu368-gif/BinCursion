function renderPage({ parentElement, data, setStateValue }) {
  const root = parentElement.querySelector(".schemes-page")
  if (!root) return

  const find = s => root.querySelector(s)
  const raw = find("#schemes-civic-data")
  let civic = {}
  try { civic = JSON.parse(raw.textContent) } catch { civic = {} }
  const schemes = civic.schemes || []

  const tabsWrap = find("#sc-tabs")
  const dossier = find("#sc-dossier")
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

  const authForm = find("#st-auth-form")
  const passcodeInput = find("#st-passcode")
  const lockBtn = find("#st-lock")
  const noticeNode = find("#st-notice")
  const workbench = find("#st-workbench")
  const filtersWrap = find("#st-filters")
  const queueWrap = find("#st-queue")
  const rdRaw = find("#schemes-readiness-data")
  const rdChecksWrap = find("#rd-checks")
  const rdReport = find("#rd-report")
  const rdScore = find("#rd-score")
  const rdGrade = find("#rd-grade")
  const rdBadgeBox = find("#rd-badge-box")
  const rdCalcBtn = find("#rd-calc-btn")

  let readinessDef = { checks: [] }
  if (rdRaw) {
    try { readinessDef = JSON.parse(rdRaw.textContent) } catch { readinessDef = { checks: [] } }
  }

  const state = root.schemesState ??= { seq: 0, activeId: schemes[0]?.id || "", lastStewardSig: "", readinessAnswers: {} }

  function sendEvent(payload) {
    state.seq++
    setStateValue("event", { seq: state.seq, ...payload })
  }

  function renderScheme(id, animate = false) {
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

    if (animate && dossier && typeof bcAnimateSwap === "function") {
      bcAnimateSwap(dossier, { y: 12, duration: 0.42 })
    }
  }

  function renderStewardQueue(steward) {
    if (!workbench || !authForm || !queueWrap) return
    const unlocked = Boolean(steward?.authorized)
    authForm.hidden = unlocked
    workbench.hidden = !unlocked
    if (lockBtn) lockBtn.hidden = !unlocked

    if (noticeNode && data?.seq === state.seq) {
      if (steward?.error) {
        noticeNode.dataset.tone = "error"
        noticeNode.textContent = steward.error
        window.bcToast?.(steward.error, { type: "error", title: "Steward access" })
      } else if (steward?.message) {
        noticeNode.dataset.tone = "ok"
        noticeNode.textContent = steward.message
        window.bcToast?.(steward.message, { type: "success", title: "Steward queue" })
      }
    }

    if (!unlocked) return

    if (steward.telemetry) {
      const t = steward.telemetry
      if (find("#st-t-lookups")) find("#st-t-lookups").textContent = String(t.total_lookups ?? 0)
      if (find("#st-t-resolved")) find("#st-t-resolved").textContent = String(t.resolved ?? 0)
      if (find("#st-t-unknown")) find("#st-t-unknown").textContent = String(t.unknown_safe ?? 0)
      if (find("#st-t-cond")) find("#st-t-cond").textContent = String(t.condition_checks ?? 0)
      if (find("#st-t-rate")) find("#st-t-rate").textContent = `${t.safe_unknown_pct ?? 0}%`
    }

    const activeFilter = steward.filter || "all"
    if (filtersWrap) {
      for (const btn of filtersWrap.querySelectorAll(".st-filter-btn")) {
        btn.setAttribute("aria-pressed", btn.dataset.filter === activeFilter ? "true" : "false")
      }
    }

    const reports = Array.isArray(steward.reports) ? steward.reports : []
    const sig = JSON.stringify([activeFilter, reports.map(r => [r.id, r.status, r.resolution_note])])
    if (sig === state.lastStewardSig) return
    state.lastStewardSig = sig

    queueWrap.replaceChildren()
    if (!reports.length) {
      const empty = document.createElement("div")
      empty.className = "st-empty"
      empty.textContent = activeFilter === "all"
        ? "No reports logged yet. Submit an anonymous resident or worker report above to test the steward workflow."
        : `No ${activeFilter} reports in the queue right now.`
      queueWrap.append(empty)
      return
    }

    const typeLabels = {
      resident_flag: "Resident flag",
      worker_missort: "Worker mis-sort",
      unknown_item: "Unknown item"
    }

    const rows = []
    for (const r of reports) {
      const card = document.createElement("article")
      card.className = "st-row"

      const top = document.createElement("div")
      top.className = "st-row-top"

      const tags = document.createElement("div")
      tags.className = "st-tags"
      const addPill = (text, statusAttr) => {
        const span = document.createElement("span")
        span.className = "st-pill"
        if (statusAttr) span.dataset.status = statusAttr
        span.textContent = text
        tags.append(span)
      }
      addPill(`#${r.id}`)
      addPill(`Ward ${r.ward}`)
      addPill(typeLabels[r.report_type] || r.report_type)
      addPill(`${r.stream} · ${r.rule_id}`)
      addPill(r.status, r.status)

      const time = document.createElement("span")
      time.className = "st-time"
      time.textContent = r.created_at || ""
      top.append(tags, time)

      const note = document.createElement("p")
      note.className = "st-note"
      note.textContent = `${r.reason}: ${r.note || "No note added."}`

      card.append(top, note)

      if (r.resolution_note) {
        const resLine = document.createElement("p")
        resLine.className = "st-res-line"
        resLine.textContent = `Steward note: ${r.resolution_note}`
        card.append(resLine)
      }

      const controls = document.createElement("div")
      controls.className = "st-controls"
      const resInput = document.createElement("input")
      resInput.type = "text"
      resInput.className = "st-res-input"
      resInput.maxLength = 220
      resInput.placeholder = "Resolution note (e.g. Verified against SWM Rules 2026)"
      resInput.value = r.resolution_note || ""
      resInput.setAttribute("aria-label", `Resolution note for report ${r.id}`)

      const makeBtn = (label, nextStatus, cls = "") => {
        const b = document.createElement("button")
        b.type = "button"
        b.className = "st-action-btn" + (cls ? " " + cls : "")
        b.textContent = label
        b.onclick = () => sendEvent({
          action: "steward_update",
          report_id: r.id,
          status: nextStatus,
          resolution_note: resInput.value.trim()
        })
        return b
      }

      controls.append(resInput)
      if (r.status !== "reviewed") controls.append(makeBtn("Mark reviewed", "reviewed"))
      if (r.status !== "resolved") controls.append(makeBtn("Mark resolved", "resolved", "is-resolve"))
      if (r.status !== "open") controls.append(makeBtn("Reopen", "open"))

      card.append(controls)
      queueWrap.append(card)
      rows.push(card)
    }

    if (typeof bcAnimateSwap === "function" && rows.length) {
      bcAnimateSwap(rows.slice(0, 12), { y: 12, duration: 0.4, stagger: 0.045 })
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
        btn.onclick = () => renderScheme(sc.id, true)
        tabsWrap.append(btn)
      }
    }
    renderScheme(state.activeId, false)

    if (form) {
      form.onsubmit = event => {
        event.preventDefault()
        sendEvent({
          ward: "48",
          report_type: find("#fb-type").value,
          reason: find("#fb-reason").value,
          stream: find("#fb-stream").value,
          rule_id: find("#fb-rule").value.trim() || "UNSPECIFIED",
          note: find("#fb-note").value.trim()
        })
      }
    }

    if (authForm) {
      authForm.onsubmit = event => {
        event.preventDefault()
        const code = passcodeInput ? passcodeInput.value : ""
        if (passcodeInput) passcodeInput.value = ""
        sendEvent({ action: "steward_auth", passcode: code })
      }
    }

    if (lockBtn) {
      lockBtn.onclick = () => {
        state.lastStewardSig = ""
        sendEvent({ action: "steward_lock" })
      }
    }

    if (filtersWrap) {
      for (const btn of filtersWrap.querySelectorAll(".st-filter-btn")) {
        btn.onclick = () => sendEvent({ action: "steward_filter", status: btn.dataset.filter })
      }
    }

    if (rdChecksWrap && Array.isArray(readinessDef.checks)) {
      rdChecksWrap.replaceChildren()
      for (const chk of readinessDef.checks) {
        const label = document.createElement("label")
        label.className = "rd-check-row"
        const cb = document.createElement("input")
        cb.type = "checkbox"
        cb.dataset.key = chk.key
        cb.onchange = () => {
          state.readinessAnswers[chk.key] = cb.checked
          label.classList.toggle("is-on", cb.checked)
        }
        const textWrap = document.createElement("div")
        const strong = document.createElement("strong")
        strong.textContent = chk.title_en
        const small = document.createElement("small")
        small.textContent = `${chk.title_hi} · ${chk.stream}`
        textWrap.append(strong, small)
        label.append(cb, textWrap)
        rdChecksWrap.append(label)
      }
    }

    if (rdCalcBtn) {
      rdCalcBtn.onclick = () => sendEvent({ action: "evaluate_readiness", answers: { ...state.readinessAnswers } })
    }
  }

  if (data && data.summary) {
    const s = data.summary
    if (find("#fb-total")) find("#fb-total").textContent = String(s.total ?? 0)
    if (find("#fb-open")) find("#fb-open").textContent = String(s.open ?? 0)
    if (find("#fb-worker")) find("#fb-worker").textContent = String(s.worker_missorts ?? 0)
    if (find("#st-k-total")) find("#st-k-total").textContent = String(s.total ?? 0)
    if (find("#st-k-open")) find("#st-k-open").textContent = String(s.open ?? 0)
    if (find("#st-k-reviewed")) find("#st-k-reviewed").textContent = String(s.reviewed ?? 0)
    if (find("#st-k-resolved")) find("#st-k-resolved").textContent = String(s.resolved ?? 0)
    if (find("#st-k-worker")) find("#st-k-worker").textContent = String(s.worker_missorts ?? 0)
  }

  if (data && data.seq === state.seq && data.submitted && statusNode) {
    const rec = data.submitted
    const msg = rec.duplicate
      ? `Report #${rec.id} already logged in this hour (duplicate-safe).`
      : `Report #${rec.id} logged anonymously to Ward 48 steward queue.`
    statusNode.textContent = msg
    window.bcToast?.(msg, { type: rec.duplicate ? "info" : "success", title: "Ward 48 Report" })
    if (!rec.duplicate && find("#fb-note")) find("#fb-note").value = ""
    if (typeof bcAnimateSwap === "function") bcAnimateSwap(statusNode, { y: 8, duration: 0.34 })
  }

  if (data && data.seq === state.seq && data.readiness && rdReport) {
    const rd = data.readiness
    if (rdScore) rdScore.textContent = `${rd.score}%`
    if (rdGrade) rdGrade.textContent = rd.grade
    if (rdBadgeBox) rdBadgeBox.dataset.risk = rd.risk_level
    rdReport.replaceChildren()
    const hl = document.createElement("p")
    hl.className = "rd-headline"
    hl.textContent = rd.headline
    rdReport.append(hl)
    if (!rd.priority_fixes.length) {
      const ok = document.createElement("p")
      ok.className = "rd-hint"
      ok.textContent = "All 6 source-segregation checks passed! Keep sharing the fridge chart with your household."
      rdReport.append(ok)
    } else {
      for (const fix of rd.priority_fixes.slice(0, 4)) {
        const box = document.createElement("div")
        box.className = "rd-fix-item"
        box.dataset.sev = fix.severity
        box.innerHTML =
          `<b>${fix.severity} · ${fix.stream} (${fix.rule_id})</b>` +
          `<p>${fix.fix_action}</p>` +
          `<small>${fix.legal_basis}</small>`
        rdReport.append(box)
      }
    }
    const note = document.createElement("small")
    note.className = "rd-hint"
    note.textContent = rd.handover_note
    rdReport.append(note)
    window.bcToast?.(
      `${rd.grade} (${rd.score}%) — ${rd.priority_fixes.length} priority fix(es) generated.`,
      { type: rd.risk_level === "low" ? "success" : "warning", title: "Ward 48 Readiness" }
    )
    if (typeof bcAnimateSwap === "function") bcAnimateSwap(rdReport, { y: 10, duration: 0.35 })
  }

  if (data && data.steward) {
    renderStewardQueue(data.steward)
  }
}
