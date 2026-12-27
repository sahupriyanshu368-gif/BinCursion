function renderPage({ parentElement }) {
  const find = sel => parentElement.querySelector(sel)
  const page = find(".journey-page")
  if (!page || page.journeyReady) return
  page.journeyReady = true

  let payload = {}
  try {
    payload = JSON.parse(find("#journey-data")?.textContent || "{}")
  } catch {
    payload = {}
  }

  const streams = payload.streams || []
  const scenarios = payload.scenarios || []
  const tabsEl = find("#jn-stream-tabs")
  const viewEl = find("#jn-stage-view")
  const listEl = find("#jn-mistake-list")
  const panelEl = find("#jn-impact-panel")

  function renderStream(streamObj) {
    tabsEl.querySelectorAll(".jn-tab").forEach(btn =>
      btn.setAttribute("aria-selected", btn.dataset.stream === streamObj.key ? "true" : "false")
    )
    const stepsHtml = streamObj.stages.map(st =>
      `<article class="jn-step">` +
        `<span class="jn-step-num">STAGE 0${st.step}</span>` +
        `<h3>${st.title}</h3>` +
        `<p>${st.summary}</p>` +
        `<div class="jn-role"><strong>Your role:</strong> ${st.resident_role}</div>` +
      `</article>`
    ).join("")
    viewEl.innerHTML =
      `<div class="jn-banner" data-stream="${streamObj.key}">` +
        `<span>${streamObj.bin_label} · ${streamObj.legal_basis}</span>` +
        `<h2>${streamObj.headline}</h2>` +
        `<p>${streamObj.outcome}</p>` +
      `</div>` +
      `<div class="jn-steps">${stepsHtml}</div>` +
      `<p class="jn-handover-line">${streamObj.handover_note}</p>`
    if (typeof bcAnimateSwap === "function") bcAnimateSwap(viewEl, { y: 10, duration: 0.36 })
  }

  if (tabsEl && streams.length) {
    tabsEl.replaceChildren()
    for (const s of streams) {
      const btn = document.createElement("button")
      btn.type = "button"
      btn.className = "jn-tab"
      btn.role = "tab"
      btn.dataset.stream = s.key
      btn.textContent = s.stream
      btn.onclick = () => renderStream(s)
      tabsEl.append(btn)
    }
    renderStream(streams[0])
  }

  function renderScenario(sc) {
    listEl.querySelectorAll(".jn-mistake-btn").forEach(btn =>
      btn.setAttribute("aria-pressed", btn.dataset.scenario === sc.id ? "true" : "false")
    )
    const sevLabel = sc.severity === "critical" ? "Critical hazard" : sc.severity === "high" ? "High contamination" : "Moderate contamination"
    panelEl.innerHTML =
      `<article class="jn-impact-card" data-severity="${sc.severity}">` +
        `<div class="jn-sev-row">` +
          `<span class="jn-sev-badge">${sevLabel}</span>` +
          `<span class="jn-basis">Target bin: ${sc.target_bin}</span>` +
        `</div>` +
        `<h3>${sc.impact_title}</h3>` +
        `<div class="jn-box"><strong>What happens inside the bin</strong>${sc.what_happens}</div>` +
        `<div class="jn-box"><strong>Batch &amp; crew impact</strong>${sc.batch_risk}</div>` +
        `<div class="jn-box jn-fix"><strong>How to prevent or fix it</strong>${sc.how_to_fix}</div>` +
        `<span class="jn-basis">${sc.legal_basis}</span>` +
      `</article>`
    if (typeof bcAnimateSwap === "function") bcAnimateSwap(panelEl.firstElementChild, { y: 10, duration: 0.34 })
  }

  if (listEl && scenarios.length) {
    listEl.replaceChildren()
    for (const sc of scenarios) {
      const btn = document.createElement("button")
      btn.type = "button"
      btn.className = "jn-mistake-btn"
      btn.dataset.scenario = sc.id
      btn.innerHTML = `<strong>${sc.mistake_item}</strong><small>${sc.hindi_label}</small>`
      btn.onclick = () => renderScenario(sc)
      listEl.append(btn)
    }
    renderScenario(scenarios[0])
  }
}
