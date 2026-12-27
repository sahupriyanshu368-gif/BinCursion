function renderPage({ parentElement }) {
  const find = sel => parentElement.querySelector(sel)
  const page = find(".quiz-page")
  if (!page || page.quizReady) return
  page.quizReady = true

  const quizRaw = find("#quiz-data")
  const quizApp = find("#quiz-app")
  const modeWrap = find("#quiz-modes")
  if (!quizRaw || !quizApp) return

  const ITEM_ART = {
    banana: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 10c2 10-2 20-14 32-6 6-8 8-6 10 6 4 18-2 26-12 4 6 10 10 16 8 2-2-2-8-6-12-6-6-8-16-8-26Z" fill="#facc15" stroke="#854d0e" stroke-width="3" stroke-linejoin="round"/><path d="M30 12c0 12-6 24-18 34" fill="none" stroke="#fef08a" stroke-width="3" stroke-linecap="round"/><path d="M30 10h8v6h-8Z" fill="#713f12"/></svg>',
    pizza: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 26l24-12 24 12-24 12Z" fill="#e6b67d" stroke="#7c4a1d" stroke-width="3" stroke-linejoin="round"/><path d="M8 26v14l24 12 24-12V26" fill="#d49b5c" stroke="#7c4a1d" stroke-width="3" stroke-linejoin="round"/><path d="M32 38v14" stroke="#7c4a1d" stroke-width="2.6"/><path d="M22 25l10-5 10 5-10 5Z" fill="#ef4444"/><circle cx="31" cy="24.5" r="2.5" fill="#fde047"/><circle cx="36" cy="26" r="2" fill="#fde047"/></svg>',
    battery: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="24" y="8" width="16" height="7" rx="2.4" fill="#64748b" stroke="#1e293b" stroke-width="2.6"/><rect x="17" y="15" width="30" height="40" rx="6" fill="#334155" stroke="#0f172a" stroke-width="3"/><rect x="21" y="20" width="22" height="10" rx="2" fill="#f59e0b"/><path d="M35 33l-7 10h5.4l-2.4 8 8-11h-5.6Z" fill="#fde047"/></svg>',
    pad: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="14" y="12" width="36" height="40" rx="10" fill="#fee2e2" stroke="#b91c1c" stroke-width="3"/><path d="M32 22v20M22 32h20" stroke="#dc2626" stroke-width="4.4" stroke-linecap="round"/><path d="M14 24l-4 4v8l4 4M50 24l4 4v8l-4 4" fill="#fecaca" stroke="#b91c1c" stroke-width="2.6" stroke-linejoin="round"/></svg>',
    cardboard: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 22l22-10 22 10-22 10Z" fill="#f3cfa2" stroke="#7c4a1d" stroke-width="3" stroke-linejoin="round"/><path d="M10 22v20l22 10 22-10V22" fill="#deb07a" stroke="#7c4a1d" stroke-width="3" stroke-linejoin="round"/><path d="M32 32v20M21 17l22 10" stroke="#7c4a1d" stroke-width="2.6"/></svg>',
    medicine: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="12" y="10" width="40" height="44" rx="8" fill="#e2e8f0" stroke="#334155" stroke-width="3"/><circle cx="24" cy="24" r="5" fill="#ef4444"/><circle cx="40" cy="24" r="5" fill="#f59e0b"/><circle cx="24" cy="40" r="5" fill="#f59e0b"/><circle cx="40" cy="40" r="5" fill="#ef4444"/></svg>',
    tea: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 26h32v14a12 12 0 0 1-12 12H24a12 12 0 0 1-12-12V26Z" fill="#d97706" stroke="#78350f" stroke-width="3"/><path d="M44 30h6a6 6 0 0 1 0 12h-6" fill="none" stroke="#78350f" stroke-width="3"/><path d="M22 18c0-3 3-4 3-7M30 17c0-3 3-4 3-7M38 18c0-3 3-4 3-7" fill="none" stroke="#15803d" stroke-width="3" stroke-linecap="round"/></svg>',
    cfl: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="24" y="42" width="16" height="12" rx="3" fill="#94a3b8" stroke="#1e293b" stroke-width="2.8"/><path d="M22 36c0-4 20-4 20-8s-20-4-20-8 20-4 20-8" fill="none" stroke="#f8fafc" stroke-width="6" stroke-linecap="round"/><path d="M22 36c0-4 20-4 20-8s-20-4-20-8 20-4 20-8" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round"/></svg>',
    diaper: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 18h40v14c0 12-9 20-20 20S12 44 12 32V18Z" fill="#fff1f2" stroke="#b91c1c" stroke-width="3" stroke-linejoin="round"/><rect x="10" y="21" width="10" height="7" rx="3" fill="#fda4af" stroke="#b91c1c" stroke-width="2.4"/><rect x="44" y="21" width="10" height="7" rx="3" fill="#fda4af" stroke="#b91c1c" stroke-width="2.4"/></svg>',
    bottle: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="26" y="8" width="12" height="7" rx="2" fill="#1d4ed8"/><path d="M25 15h14l5 10v25a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6V25l5-10Z" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="3" stroke-linejoin="round"/><rect x="20" y="31" width="24" height="10" fill="#60a5fa"/></svg>',
    thermometer: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M28 10a4 4 0 0 1 8 0v26.4a9 9 0 1 1-8 0Z" fill="#f8fafc" stroke="#1e293b" stroke-width="3"/><circle cx="32" cy="45" r="5.5" fill="#dc2626"/><path d="M32 22v22" stroke="#dc2626" stroke-width="4" stroke-linecap="round"/><path d="M39 18h6M39 25h4.5M39 32h6" stroke="#475569" stroke-width="2.8" stroke-linecap="round"/></svg>',
    charger: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="16" y="14" width="32" height="38" rx="6" fill="#334155" stroke="#0f172a" stroke-width="3"/><rect x="22" y="20" width="20" height="6" rx="2" fill="#94a3b8"/><path d="M34 30l-6 9h5l-2 7 7-10h-5Z" fill="#fbbf24"/></svg>',
    generic: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="22" fill="#fef3c7" stroke="#92400e" stroke-width="3"/><path d="M32 22v12m0 6h.01" stroke="#92400e" stroke-width="4" stroke-linecap="round"/></svg>'
  }

  const BIN_CARDS = [
    { pick: "Wet", label: "Wet", hi: "गीला कचरा", img: "/app/static/bins/green.webp" },
    { pick: "Dry", label: "Dry", hi: "सूखा कचरा", img: "/app/static/bins/blue.webp" },
    { pick: "Sanitary", label: "Sanitary", hi: "सैनिटरी", img: "/app/static/bins/red.webp" },
    { pick: "Special care", label: "Special care", hi: "विशेष देखभाल", img: "/app/static/bins/black.webp" },
    { pick: "Unknown", label: "Verify first", hi: "सत्यापित करें", img: null }
  ]

  let bank = []
  try { bank = JSON.parse(quizRaw.textContent) } catch { bank = [] }
  let activeMode = "quick"
  let round = [], history = [], qIdx = 0, score = 0, streak = 0, bestStreak = 0, safetyOk = 0, safetyTotal = 0, answered = false

  function startMode(mode) {
    activeMode = mode
    if (modeWrap) {
      modeWrap.querySelectorAll(".qz-mode-btn").forEach(b => {
        b.setAttribute("aria-selected", b.dataset.mode === mode ? "true" : "false")
      })
    }
    const traps = bank.filter(q => q.is_safety_trap).sort(() => Math.random() - 0.5)
    const regular = bank.filter(q => !q.is_safety_trap).sort(() => Math.random() - 0.5)
    if (mode === "hazards") {
      round = traps.slice(0, 6)
    } else if (mode === "full") {
      round = [...bank].sort(() => Math.random() - 0.5)
    } else {
      round = [...traps.slice(0, 2), ...regular.slice(0, 3)].sort(() => Math.random() - 0.5)
    }
    history = []
    qIdx = 0; score = 0; streak = 0; bestStreak = 0
    safetyOk = 0; safetyTotal = round.filter(q => q.is_safety_trap).length
    answered = false
    renderQuiz()
  }

  function renderSummary() {
    const pct = Math.round((100 * score) / round.length)
    const tier = pct >= 80 && safetyOk === safetyTotal ? "Ward 48 Ready" : pct >= 60 ? "Almost There" : "Keep Practicing"
    const reviewHtml = history.map(item =>
      `<div class="qz-review-item" data-ok="${item.ok}">` +
        `<strong>${item.ok ? "✓" : "✕"} ${item.q.prompt}</strong>` +
        `<span>${item.ok ? `Sorted into ${item.q.expected}` : `You picked ${item.pick} · Correct: ${item.q.expected}`}</span>` +
      `</div>`
    ).join("")

    quizApp.innerHTML =
      `<div class="quiz-summary">` +
        `<div class="qz-sum-top">` +
          `<div>` +
            `<span class="quiz-tier-badge">${tier}</span>` +
            `<h2>You sorted ${score} of ${round.length} items right</h2>` +
            `<p>Safety &amp; contamination traps caught: <strong>${safetyOk} / ${safetyTotal}</strong> · Best streak: <strong>${bestStreak}</strong>. Choosing <em>Verify first</em> on oil-soaked or e-waste traps protects Ward 48 recovery loads.</p>` +
          `</div>` +
          `<div class="qz-score-ring" style="--pct:${pct}"><span>${pct}%</span></div>` +
        `</div>` +
        `<div class="qz-review-list">${reviewHtml}</div>` +
        `<div class="qz-sum-actions">` +
          `<button type="button" class="quiz-primary" id="quiz-again">Play another round ↻</button>` +
          `<a class="qz-secondary" href="/sorter" target="_self">Sort my kitchen basket →</a>` +
          `<a class="qz-secondary" href="/journey" target="_self">See contamination impact →</a>` +
        `</div>` +
      `</div>`
    const again = quizApp.querySelector("#quiz-again")
    if (again) again.onclick = () => startMode(activeMode)
    if (typeof bcAnimateSwap === "function") bcAnimateSwap(quizApp.firstElementChild, { y: 12, duration: 0.36 })
  }

  function renderQuiz() {
    if (!round.length) return
    if (qIdx >= round.length) {
      renderSummary()
      return
    }
    const q = round[qIdx]
    answered = false
    const artSvg = ITEM_ART[q.art_key] || ITEM_ART.generic
    const dotsHtml = round.map((_, idx) => {
      const h = history[idx]
      const st = idx === qIdx ? "current" : h ? (h.ok ? "ok" : "bad") : "todo"
      return `<span class="qz-dot" data-state="${st}"></span>`
    }).join("")

    const choicesHtml = BIN_CARDS.map(card => {
      const visual = card.img
        ? `<img src="${card.img}" alt="" width="68" height="110" loading="lazy">`
        : `<div class="q-verify-ico" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M16 4l10 4v7c0 6.5-4.3 11.4-10 13-5.7-1.6-10-6.5-10-13V8l10-4Z" fill="#fef3c7" stroke="#9a5b13" stroke-width="2.2" stroke-linejoin="round"/><path d="M16 11v6m0 4h.01" stroke="#9a5b13" stroke-width="2.6" stroke-linecap="round"/></svg></div>`
      return `<button type="button" class="q-choice" data-pick="${card.pick}">${visual}<strong>${card.label}</strong><small>${card.hi}</small></button>`
    }).join("")

    quizApp.innerHTML =
      `<div class="qz-hud">` +
        `<div class="qz-dots" aria-label="Question ${qIdx + 1} of ${round.length}">${dotsHtml}</div>` +
        `<div class="qz-metrics">` +
          `<span class="qz-pill">Item ${qIdx + 1}/${round.length}</span>` +
          `<span class="qz-pill">Score ${score}/${qIdx}</span>` +
          `<span class="qz-pill is-streak">Streak: ${streak}</span>` +
        `</div>` +
      `</div>` +
      `<div class="quiz-card">` +
        `<div class="qz-item-spotlight">` +
          `<div class="qz-sticker-medallion">${artSvg}</div>` +
          `<div class="qz-item-meta">` +
            `<div class="qz-item-badges">` +
              `<span class="qz-safety-tag" data-level="${q.safety_level || "safe"}">${q.safety_label || "Everyday item"}</span>` +
              `<span class="qz-hindi">${q.hindi_hint}</span>` +
            `</div>` +
            `<h2>${q.prompt}</h2>` +
            `<p class="qz-context">${q.context}</p>` +
            `<div class="qz-clue-row">` +
              `<button type="button" class="qz-clue-btn" id="qz-clue-btn">Show material clue</button>` +
              `<span class="qz-clue-text" id="qz-clue-text" hidden>${q.clue_hint || "Think about whether this item is biodegradable, dry recyclable, hygiene, or hazardous."}</span>` +
            `</div>` +
          `</div>` +
        `</div>` +
        `<p class="qz-pick-title">Which Ward 48 bin keeps Bhopal safe?</p>` +
        `<div class="qz-bin-grid">${choicesHtml}</div>` +
        `<div class="quiz-feedback" hidden></div>` +
      `</div>`

    const clueBtn = quizApp.querySelector("#qz-clue-btn")
    const clueText = quizApp.querySelector("#qz-clue-text")
    if (clueBtn && clueText) {
      clueBtn.onclick = () => {
        clueText.hidden = false
        clueBtn.hidden = true
      }
    }

    const fb = quizApp.querySelector(".quiz-feedback")
    quizApp.querySelectorAll(".q-choice").forEach(btn => {
      btn.onclick = () => {
        if (answered) return
        answered = true
        const pick = btn.dataset.pick
        const ok = pick === q.expected
        if (ok) {
          score++
          streak++
          if (streak > bestStreak) bestStreak = streak
        } else {
          streak = 0
        }
        if (q.is_safety_trap && ok) {
          safetyOk++
          window.bcToast?.("Nice catch! Spotting contamination & hazard traps protects Ward 48 crews.", {
            type: "success",
            title: "Safety trap caught",
            duration: 3000
          })
        } else if (q.is_safety_trap && !ok) {
          window.bcToast?.("Tricky safety trap! Read the yellow prep box below before moving on.", {
            type: "warning",
            title: "Contamination alert",
            duration: 3200
          })
        }
        history.push({ q, pick, ok })

        quizApp.querySelectorAll(".q-choice").forEach(b => {
          b.disabled = true
          if (b.dataset.pick === q.expected) b.dataset.state = "correct"
          else if (b === btn && !ok) b.dataset.state = "wrong"
        })

        if (fb) {
          fb.hidden = false
          fb.dataset.ok = ok ? "true" : "false"
          const expectedLabel = q.expected === "Unknown" ? "Verify first (Safe Unknown)" : q.expected
          fb.innerHTML =
            `<div class="qz-fb-head">` +
              `<strong>${ok ? "Spot on! Safe sorting choice." : `Correct bin: ${expectedLabel}`}</strong>` +
              `<span class="qz-rule-chip">${q.rule_id || "SAFE-UNKNOWN"}</span>` +
            `</div>` +
            `<p class="qz-fb-main">${q.explanation}</p>` +
            `<div class="qz-fb-cards">` +
              `<div class="qz-fb-box"><b>Safe home preparation</b>${q.prep_tip || "Keep separate and dry until handover."}</div>` +
              `<div class="qz-fb-box is-warn"><b>Why mixing hurts Bhopal</b>${q.wrong_consequence || "Mixing streams reduces recovery and endangers sanitation staff."}</div>` +
            `</div>` +
            `<div class="quiz-fb-foot">` +
              `<span class="quiz-basis">${q.legal_basis}</span>` +
              `<button type="button" class="quiz-primary quiz-next">${qIdx + 1 < round.length ? "Next item →" : "See learning report →"}</button>` +
            `</div>`
          fb.querySelector(".quiz-next").onclick = () => { qIdx++; renderQuiz() }
          if (typeof bcAnimateSwap === "function") bcAnimateSwap(fb, { y: 10, duration: 0.32 })
        }
      }
    })
  }

  if (modeWrap) {
    modeWrap.querySelectorAll(".qz-mode-btn").forEach(btn => {
      btn.onclick = () => startMode(btn.dataset.mode)
    })
  }
  startMode("quick")
}
