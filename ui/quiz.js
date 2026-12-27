function renderPage({ parentElement }) {
  const find = sel => parentElement.querySelector(sel)
  const page = find(".quiz-page")
  if (!page || page.quizReady) return
  page.quizReady = true

  const quizRaw = find("#quiz-data")
  const quizApp = find("#quiz-app")
  const quizRestart = find("#quiz-restart")
  if (!quizRaw || !quizApp) return

  let bank = []
  try { bank = JSON.parse(quizRaw.textContent) } catch { bank = [] }
  let round = [], qIdx = 0, score = 0, safetyOk = 0, safetyTotal = 0, answered = false

  function pickRound() {
    const traps = bank.filter(q => q.is_safety_trap).sort(() => Math.random() - 0.5)
    const regular = bank.filter(q => !q.is_safety_trap).sort(() => Math.random() - 0.5)
    round = [...traps.slice(0, 2), ...regular.slice(0, 3)].sort(() => Math.random() - 0.5)
    qIdx = 0; score = 0; safetyOk = 0; safetyTotal = round.filter(q => q.is_safety_trap).length; answered = false
    renderQuiz()
  }

  function renderQuiz() {
    if (!round.length) return
    if (qIdx >= round.length) {
      const pct = Math.round((100 * score) / round.length)
      const tier = pct >= 80 && safetyOk === safetyTotal ? "Ward 48 Ready" : pct >= 60 ? "Almost There" : "Keep Practicing"
      quizApp.innerHTML =
        `<div class="quiz-summary">` +
          `<span class="quiz-tier-badge">${tier}</span>` +
          `<h3>You sorted ${score} of ${round.length} items right (${pct}%)</h3>` +
          `<p>Safety &amp; contamination traps caught: <strong>${safetyOk} / ${safetyTotal}</strong>. Choosing <em>Not sure / Verify</em> on oil-soaked or unverified items protects Ward 48 dry recyclables.</p>` +
          `<button type="button" class="quiz-primary" id="quiz-again">Play another 5-item round →</button>` +
        `</div>`
      const again = quizApp.querySelector("#quiz-again")
      if (again) again.onclick = pickRound
      if (typeof bcAnimateSwap === "function") bcAnimateSwap(quizApp.firstElementChild, { y: 12, duration: 0.36 })
      return
    }
    const q = round[qIdx]
    answered = false
    const pct = Math.round((100 * qIdx) / round.length)
    quizApp.innerHTML =
      `<div class="quiz-card">` +
        `<div class="quiz-top">` +
          `<span class="quiz-step">Question ${qIdx + 1} of ${round.length}</span>` +
          `<div class="quiz-bar"><i style="width:${pct}%"></i></div>` +
          `<span class="quiz-score">Score: ${score}/${qIdx}</span>` +
        `</div>` +
        `<div class="quiz-prompt-row">` +
          `<h3>${q.prompt}</h3>` +
          `<span class="quiz-hindi">${q.hindi_hint}</span>` +
        `</div>` +
        `<p class="quiz-context">${q.context}</p>` +
        `<div class="quiz-choices">` +
          `<button type="button" class="q-choice" data-pick="Wet">Wet (Green)</button>` +
          `<button type="button" class="q-choice" data-pick="Dry">Dry (Blue)</button>` +
          `<button type="button" class="q-choice" data-pick="Sanitary">Sanitary (Red)</button>` +
          `<button type="button" class="q-choice" data-pick="Special care">Special care (Black)</button>` +
          `<button type="button" class="q-choice" data-pick="Unknown">Not sure / Verify</button>` +
        `</div>` +
        `<div class="quiz-feedback" hidden></div>` +
      `</div>`
    const fb = quizApp.querySelector(".quiz-feedback")
    quizApp.querySelectorAll(".q-choice").forEach(btn => {
      btn.onclick = () => {
        if (answered) return
        answered = true
        const pick = btn.dataset.pick
        const ok = pick === q.expected
        if (ok) score++
        if (q.is_safety_trap && ok) safetyOk++
        quizApp.querySelectorAll(".q-choice").forEach(b => {
          b.disabled = true
          if (b.dataset.pick === q.expected) b.dataset.state = "correct"
          else if (b === btn && !ok) b.dataset.state = "wrong"
        })
        if (fb) {
          fb.hidden = false
          fb.dataset.ok = ok ? "true" : "false"
          fb.innerHTML =
            `<strong>${ok ? "Spot on!" : `Actually: ${q.expected === "Unknown" ? "Unknown (Verify first)" : q.expected}`}</strong>` +
            `<p>${q.explanation}</p>` +
            `<div class="quiz-fb-foot"><span class="quiz-basis">${q.legal_basis}</span>` +
            `<button type="button" class="quiz-primary quiz-next">${qIdx + 1 < round.length ? "Next item →" : "See my score →"}</button></div>`
          fb.querySelector(".quiz-next").onclick = () => { qIdx++; renderQuiz() }
          if (typeof bcAnimateSwap === "function") bcAnimateSwap(fb, { y: 8, duration: 0.3 })
        }
      }
    })
  }
  if (quizRestart) quizRestart.onclick = pickRound
  pickRound()
}
