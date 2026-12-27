// Keep the original publication titles and source links available in both languages.
const SCHEME_HINDI = {
  "swm-2026": {
    code: "ठोस कचरा, 2026",
    title: "ठोस अपशिष्ट प्रबंधन नियम, 2026",
    effective: "1 अप्रैल 2026 से लागू",
    agency: "पर्यावरण, वन और जलवायु परिवर्तन मंत्रालय",
    summary: "कचरा घर पर ही चार तरह से अलग करें। इससे सफ़ाईकर्मी गीला और सूखा कचरा अलग रख सकते हैं।",
    actions: [
      "गीला, सूखा, सैनिटरी और विशेष देखभाल वाला कचरा अलग रखें।",
      "काग़ज़, गत्ते और प्लास्टिक पर तेल या खाना न लगा रहने दें।",
      "पैड और डायपर अच्छी तरह लपेटकर अलग दें।",
      "सड़क, नाली या खुली जगह में कचरा न फेंकें।"
    ]
  },
  "sbm-u-2": {
    code: "स्वच्छ भारत 2.0",
    title: "स्वच्छ भारत मिशन शहरी 2.0",
    effective: "2021 से 2026 तक",
    agency: "आवासन और शहरी कार्य मंत्रालय",
    summary: "मिशन शहरों को घर से कचरा उठाने, छँटाई और खाद बनाने के केंद्र खोलने और पुराने कचरा स्थलों की सफ़ाई में मदद देता है।",
    actions: [
      "कचरा लेने वाली गाड़ी में अलग-अलग कचरा अलग ही दें।",
      "कचरा न उठे तो नगर निगम के पोर्टल पर बताएँ।",
      "गीले कचरे में प्लास्टिक और सूखे कचरे में खाना न मिलाएँ।"
    ]
  },
  "battery-2022": {
    code: "बैटरी, 2022",
    title: "बैटरी अपशिष्ट प्रबंधन नियम, 2022",
    effective: "24 अगस्त 2022 को अधिसूचित",
    agency: "पर्यावरण मंत्रालय और केंद्रीय प्रदूषण नियंत्रण बोर्ड",
    summary: "पुरानी बैटरियों के संग्रह और रीसायक्लिंग की ज़िम्मेदारी उत्पादकों और आयातकों की है। बैटरियाँ जलाना या लैंडफिल में डालना मना है।",
    actions: [
      "पुरानी बैटरी गीले या सूखे कचरे में न डालें।",
      "बैटरियाँ अलग, सूखे और बिना धातु वाले डिब्बे में रखें।",
      "उन्हें अधिकृत संग्रह केंद्र या निर्माता के वापसी केंद्र पर दें।"
    ]
  },
  "ewaste-2022": {
    code: "ई-कचरा, 2022",
    title: "ई-कचरा प्रबंधन नियम, 2022",
    effective: "1 अप्रैल 2023 से लागू",
    agency: "पर्यावरण मंत्रालय और केंद्रीय प्रदूषण नियंत्रण बोर्ड",
    summary: "इन नियमों में फ़ोन, केबल और लैंप समेत 106 श्रेणियों के इलेक्ट्रॉनिक सामान के लिए संग्रह और रीसायक्लिंग की व्यवस्था है।",
    actions: [
      "चार्जर, फ़ोन या खराब उपकरणों को सामान्य प्लास्टिक न समझें।",
      "ई-कचरा घर के गीले और सूखे कचरे से अलग रखें।",
      "पुष्टि के बाद ही अधिकृत रीसायक्लर या निर्माता के वापसी केंद्र को दें।"
    ]
  }
}

const REPORT_HINDI = {
  resident_flag: "निवासी की रिपोर्ट", worker_missort: "सफ़ाईकर्मी की रिपोर्ट", unknown_item: "सूची से गायब वस्तु",
  recurring_missort: "बार-बार गलत छँटाई", missing_item: "सूची में वस्तु नहीं है",
  wrong_category: "श्रेणी गलत लगती है", unclear_prep: "तैयारी का तरीका अस्पष्ट है",
  hazard_concern: "सुरक्षा की चिंता", local_handover_change: "संग्रह में बदलाव की पुष्टि",
  Wet: "गीला (हरा)", Dry: "सूखा (नीला)", Sanitary: "सैनिटरी (लाल)",
  "Special care": "विशेष देखभाल (काला)", Unknown: "अज्ञात"
}

function renderPage({ parentElement, data, setStateValue }) {
  const root = parentElement.querySelector(".schemes-page")
  if (!root) return

  const shell = root.closest(".shell")
  const hi = () => shell.dataset.lang === "hi"
  const reduced = matchMedia("(prefers-reduced-motion: reduce)")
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

  const state = root.schemesState ??= { seq: 0, activeId: schemes[0]?.id || "", lastStewardSig: "", readinessAnswers: {}, schemeChecks: {}, score: null }

  function sendEvent(payload) {
    state.seq++
    setStateValue("event", { seq: state.seq, ...payload })
  }

  function renderScheme(id, animate = false) {
    const sc = schemes.find(x => x.id === id) || schemes[0]
    if (!sc) return
    state.activeId = sc.id
    const copy = hi() ? SCHEME_HINDI[sc.id] : null
    const answers = state.schemeChecks[id] ??= []
    for (const btn of tabsWrap.querySelectorAll(".sc-tab-btn")) {
      const selected = btn.dataset.id === sc.id
      btn.setAttribute("aria-selected", String(selected))
      btn.tabIndex = selected ? 0 : -1
      if (selected) dossier.setAttribute("aria-labelledby", btn.id)
    }
    codeNode.textContent = copy?.code ?? sc.code
    effNode.textContent = copy?.effective ?? sc.effective
    titleNode.textContent = copy?.title ?? sc.title
    agencyNode.textContent = copy?.agency ?? sc.agency
    summaryNode.textContent = copy?.summary ?? sc.summary
    srcNode.href = sc.source_url
    srcNode.textContent = (hi() ? "आधिकारिक स्रोत देखें" : sc.source_label) + " ↗"

    if (listNode) {
      listNode.replaceChildren()
      const updateProgress = () => {
        const boxes = Array.from(listNode.querySelectorAll("input[type='checkbox']"))
        const done = boxes.filter(b => b.checked).length
        if (progNode) progNode.textContent = `${done} / ${boxes.length} ${hi() ? "पूरे" : "checked"}`
      }
      for (const [index,actionText] of (copy?.actions ?? sc.resident_actions).entries()) {
        const label = document.createElement("label")
        label.className = "sc-check-item"
        const cb = document.createElement("input")
        cb.type = "checkbox"
        cb.checked = Boolean(answers[index])
        cb.onchange = () => {
          answers[index] = cb.checked
          updateProgress()
        }
        const span = document.createElement("span")
        span.textContent = actionText
        label.append(cb, span)
        listNode.append(label)
      }
      updateProgress()
    }

    if (animate && !reduced.matches && dossier && typeof bcAnimateSwap === "function") {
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
        noticeNode.textContent = hi() ? (unlocked ? "रिपोर्ट अपडेट नहीं हो सकी।" : "पासकोड जाँचकर दोबारा कोशिश करें।") : steward.error
        window.bcToast?.(noticeNode.textContent, { type: "error", title: hi() ? "समीक्षक" : "Steward access" })
      } else if (steward?.message) {
        noticeNode.dataset.tone = "ok"
        noticeNode.textContent = hi()
          ? (steward.updated ? "रिपोर्ट अपडेट हुई।" : unlocked ? "समीक्षा सूची खुल गई।" : "समीक्षा सूची बंद है।")
          : steward.message
        window.bcToast?.(noticeNode.textContent, { type: "success", title: hi() ? "समीक्षा सूची" : "Steward queue" })
      }
    }

    if (!unlocked) {
      queueWrap.replaceChildren()
      state.lastStewardSig = ""
      return
    }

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
    const sig = JSON.stringify([hi(), activeFilter, reports.map(r => [r.id, r.status, r.resolution_note])])
    if (sig === state.lastStewardSig) return
    state.lastStewardSig = sig

    queueWrap.replaceChildren()
    if (!reports.length) {
      const empty = document.createElement("div")
      empty.className = "st-empty"
      empty.textContent = activeFilter === "all"
        ? "There are no reports to review yet."
        : `No ${activeFilter} reports in the queue right now.`
      if (hi()) empty.textContent = "इस सूची में अभी कोई रिपोर्ट नहीं है।"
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
      addPill(r.ward === "other" ? (hi() ? "अन्य इलाका" : "Other locality") : `${hi() ? "वार्ड" : "Ward"} ${r.ward}`)
      addPill(hi() ? REPORT_HINDI[r.report_type] : typeLabels[r.report_type] || r.report_type)
      addPill(`${hi() ? REPORT_HINDI[r.stream] : r.stream} · ${r.rule_id}`)
      addPill(shell.bcT("schemes." + r.status, r.status), r.status)

      const time = document.createElement("span")
      time.className = "st-time"
      time.textContent = r.created_at || ""
      top.append(tags, time)

      const note = document.createElement("p")
      note.className = "st-note"
      const reason = Array.from(find("#fb-reason").options).find(o => o.value === r.reason)
      note.textContent = [reason?.textContent || r.reason,r.note].filter(Boolean).join(" · ")

      card.append(top, note)

      if (r.resolution_note) {
        const resLine = document.createElement("p")
        resLine.className = "st-res-line"
        resLine.textContent = `${hi() ? "समीक्षक" : "Steward"} · ${r.resolution_note}`
        card.append(resLine)
      }

      const controls = document.createElement("div")
      controls.className = "st-controls"
      const resInput = document.createElement("input")
      resInput.type = "text"
      resInput.className = "st-res-input"
      resInput.maxLength = 220
      resInput.placeholder = hi() ? "समाधान लिखें" : "Add a resolution note"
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
      if (r.status !== "reviewed") controls.append(makeBtn(hi() ? "समीक्षित" : "Mark reviewed", "reviewed"))
      if (r.status !== "resolved") controls.append(makeBtn(hi() ? "हल हो गया" : "Mark resolved", "resolved", "is-resolve"))
      if (r.status !== "open") controls.append(makeBtn(hi() ? "फिर खोलें" : "Reopen", "open"))

      card.append(controls)
      queueWrap.append(card)
      rows.push(card)
    }

    if (!reduced.matches && typeof bcAnimateSwap === "function" && rows.length) {
      bcAnimateSwap(rows.slice(0, 12), { y: 12, duration: 0.4, stagger: 0.045 })
    }
  }

  function renderScore() {
    const rd = state.score
    const count = Object.values(state.readinessAnswers).filter(Boolean).length
    const total = readinessDef.checks.length
    rdScore.textContent = rd ? rd.score + "%" : count + "/" + total
    rdGrade.textContent = rd
      ? (hi() ? {low:"अच्छी तैयारी",moderate:"अच्छी प्रगति",high:"पहले सुरक्षा"}[rd.risk_level]
              : {low:"Well prepared",moderate:"Making progress",high:"Safety first"}[rd.risk_level])
      : (hi() ? "आदतें चुनीं" : "habits checked")
    rdBadgeBox.dataset.risk = rd?.risk_level || ""
    find("#rd-ring").setAttribute("stroke-dashoffset", 100 - (rd ? rd.score : 100 * count / total))
    rdReport.replaceChildren()
    const hint = document.createElement("p")
    hint.className = "rd-hint"
    if (!rd) {
      hint.textContent = hi() ? "सुरक्षा की आदतों के ज़्यादा अंक हैं। स्कोर देखकर जानें कि पहले क्या सुधारें।" :
        "Safety checks carry more weight. Check your score to see what to work on first."
    } else if (rd.priority_fixes.length) {
      hint.textContent = hi() ? "पहले ये आदतें अपनाएँ" : "Start with these changes"
    } else {
      hint.textContent = hi() ? "सभी छह आदतें पूरी हैं।" : "You checked all six habits."
    }
    rdReport.append(hint)
    for (const fix of rd?.priority_fixes ?? []) {
      const check = readinessDef.checks.find(c => c.key === fix.key)
      const box = document.createElement("div")
      box.className = "rd-fix-item"
      box.dataset.sev = fix.severity
      const stream = hi() ? REPORT_HINDI[fix.stream] : fix.stream
      const instruction = hi() ? check.title_hi.replace("CFL","सीएफ़एल") : fix.fix_action
      box.innerHTML = `<b>${stream} · ${fix.rule_id}</b><p>${instruction}</p><small>${hi()?"नियम ("+fix.legal_basis+")":fix.legal_basis}</small>`
      rdReport.append(box)
    }
  }

  function translateControls() {
    const note = find("#fb-note")
    note.placeholder = hi() ? "वस्तु या समस्या लिखें। निजी जानकारी न दें।" : "Describe the item or issue. Leave out personal details."
    find("#fb-heading").nextElementSibling.textContent = hi()
      ? "रिपोर्ट समीक्षा के लिए सहेजी जाती है। ईमेल सेवा चालू होने पर टीम को इसकी प्रति मिलती है।"
      : "Reports go to the review queue. The team also receives a copy when email is enabled."
    if (state.draft && !state.draftEdited) note.value = state.draft.note[hi() ? 1 : 0]
    Array.from(tabsWrap.children).forEach((btn,i) => {
      btn.textContent = hi() ? SCHEME_HINDI[schemes[i].id].code : schemes[i].code
    })
    for (const option of form.querySelectorAll("option")) {
      option.dataset.english ??= option.textContent
      option.textContent = hi() ? REPORT_HINDI[option.value] : option.dataset.english
    }
    rdChecksWrap.querySelectorAll("strong").forEach((label,i) => {
      const check = readinessDef.checks[i]
      label.textContent = hi() ? check.title_hi.replace("CFL","सीएफ़एल") : check.title_en
    })
    renderScore()
    renderScheme(state.activeId)
    if (state.steward?.authorized) renderStewardQueue(state.steward)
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
        btn.id = "sc-tab-" + sc.id
        btn.setAttribute("aria-controls","sc-dossier")
        btn.textContent = sc.code
        btn.onclick = () => renderScheme(sc.id, true)
        tabsWrap.append(btn)
      }
    }
    tabsWrap.onkeydown = event => {
      const tabs = Array.from(tabsWrap.children)
      const index = tabs.indexOf(event.target)
      const next = {ArrowRight:index+1, ArrowLeft:index-1, Home:0, End:tabs.length-1}[event.key]
      if (next === undefined || index < 0) return
      event.preventDefault()
      const target = tabs[(next + tabs.length) % tabs.length]
      target.click()
      target.focus()
    }

    // The component lives in a shadow root, so native fragment scrolling misses its IDs.
    function jump(hash,animate) {
      if (!["#report","#steward-review","#readiness-audit"].includes(hash)) return
      const target = find(hash)
      target.focus({preventScroll:true})
      target.scrollIntoView({behavior:animate && !reduced.matches ? "smooth" : "instant"})
    }
    for (const link of root.querySelectorAll('a[href^="#"]')) {
      link.onclick = event => {
        event.preventDefault()
        history.replaceState(history.state, "", link.hash)
        jump(link.hash,true)
      }
    }
    window.addEventListener("hashchange", () => jump(location.hash,false), {signal:shell.listeners.signal})
    if (location.hash) requestAnimationFrame(() => jump(location.hash,false))

    if (form) {
      if (data?.missing_item) {
        find("#fb-type").value = "unknown_item"
        find("#fb-stream").value = "Unknown"
        find("#fb-reason").value = "missing_item"
      }
      if (data?.handover_draft && !find("#fb-note").value) {
        state.draft = data.handover_draft
        find("#fb-stream").value = state.draft.stream
        find("#fb-reason").value = state.draft.reason
        find("#fb-note").oninput = () => { state.draftEdited = true }
      }
      form.onsubmit = event => {
        event.preventDefault()
        state.submittedNote = find("#fb-note").value.trim()
        if (find("#fb-type").value === "unknown_item" && !state.submittedNote) {
          statusNode.textContent = hi() ? "वस्तु का नाम लिखें।" : "Enter the missing item name in the note."
          find("#fb-note").focus()
          return
        }
        sendEvent({
          ward: BHOPAL_LOCALITIES[shell.querySelector("#locality-select").value]?.ward || "other",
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
          state.score = null
          renderScore()
        }
        label.append(cb, document.createElement("strong"))
        rdChecksWrap.append(label)
      }
    }

    translateControls()
    shell.addEventListener("bc-lang-change", translateControls, {signal:shell.listeners.signal})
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
    state.draft = null
    const msg = rec.duplicate
      ? (hi() ? `रिपोर्ट #${rec.id} पहले ही दर्ज हो चुकी है।` : `Report #${rec.id} was already logged this hour.`)
      : (hi() ? `गुमनाम रिपोर्ट #${rec.id} दर्ज हुई।` : `Anonymous report #${rec.id} is ready for review.`)
    statusNode.textContent = msg
    if (data.notification === "manual") {
      const email = document.createElement("a")
      email.textContent = hi() ? " ईमेल का मसौदा खोलें ↗" : " Open email draft ↗"
      email.href = "mailto:" + data.recipient + "?subject=" + encodeURIComponent("BinCursion #" + rec.id) +
        "&body=" + encodeURIComponent(state.submittedNote || "")
      statusNode.append(email)
    }
    if (data.notification === "sent") statusNode.append(hi() ? " ईमेल भेजा गया।" : " Email sent.")
    window.bcToast?.(msg, {type:rec.duplicate ? "info" : "success", title:hi() ? "रिपोर्ट" : "Report"})
    if (!rec.duplicate && find("#fb-note")) find("#fb-note").value = ""
    if (typeof bcAnimateSwap === "function") bcAnimateSwap(statusNode, { y: 8, duration: 0.34 })
  }

  if (data && data.seq === state.seq && data.readiness && rdReport) {
    state.score = data.readiness
    renderScore()
    if (innerWidth <= 760) rdBadgeBox.scrollIntoView({block:"center",behavior:reduced.matches?"instant":"smooth"})
  }

  if (data && data.steward) {
    state.steward = data.steward
    renderStewardQueue(data.steward)
  }
}
