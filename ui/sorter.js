const STREAM_ORDER = ["all", "wet", "dry", "sanitary", "special-care"]

const BIN_DETAILS = {
  wet: {
    categories: ["Fruit & vegetable peels", "Tea leaves & coffee grounds", "Cooked food leftovers", "Wilted puja flowers & garden trimmings"],
    operations: [
      "Drain excess curry, soup, or tea water in a strainer first.",
      "Remove rubber bands, plastic stickers, foil wraps and tea-bag tags.",
      "Keep lidded near your kitchen prep counter and empty daily."
    ],
    examples: ["Banana peel (केले का छिलका)", "Tea leaves (चायपत्ती)", "Onion & garlic skins", "Leftover khichdi / roti", "Eggshells", "Marigold flowers"]
  },
  dry: {
    categories: ["Clean paper & newspapers", "Flattened cardboard & delivery cartons", "Rinsed plastic bottles & containers", "Clean metal cans & glass jars"],
    operations: [
      "Empty every drop of juice, milk or oil before binning.",
      "Rinse lightly and let containers air-dry so paper stays dry.",
      "Flatten cardboard boxes completely to save space."
    ],
    examples: ["Newspaper (अखबार)", "Clean delivery box", "PET water bottle", "Clean biscuit tray", "Empty glass jam jar", "Metal tin can"]
  },
  sanitary: {
    categories: ["Used sanitary pads & tampons", "Disposable baby & adult diapers", "Disposable incontinence pads", "Used condoms"],
    operations: [
      "Keep a small stack of spare newspaper beside the bathroom bin.",
      "Wrap every used item tightly inside paper or its disposal pouch.",
      "Never mix wrapped sanitary packets into clean Dry recyclables."
    ],
    examples: ["Used sanitary pad (सैनिटरी पैड)", "Baby diaper", "Used tampon", "Adult incontinence pad"]
  },
  "special-care": {
    categories: ["Spent AA / AAA / button batteries", "Fused CFL bulbs & LED tubes", "Expired or unused medicines", "Mercury thermometers & paint/aerosol tins"],
    operations: [
      "Store dry on a high shelf strictly out of children’s reach.",
      "Never crush glass bulbs or mix leaking cells with wet/dry trash.",
      "Confirm an authorised municipal or EPR drop-off point before handover."
    ],
    examples: ["AA / AAA battery (बैटरी)", "Spiral CFL bulb", "Expired medicine strip", "Broken glass thermometer", "Empty mosquito spray tin"]
  }
}

function renderPage({ parentElement, data, setStateValue }) {
  const find = sel => parentElement.querySelector(sel)
  const page = find(".sorter-page")
  if (!page) return
  const shell = page.closest(".shell")
  const input = find("#sr-input")
  const countEl = find("#sr-count")
  const presetsWrap = find("#sr-presets")
  const kpisEl = find("#sr-kpis")
  const alertsEl = find("#sr-alerts")
  const bucketsEl = find("#sr-buckets")
  const checklistEl = find("#sr-checklist")
  const momentVisual = find("#sr-moment-visual")
  const momentSteps = find("#sr-moment-steps")
  const binReveal = find("#sr-bin-reveal")

  const state = (page.sorterState ??= {
    seq: 0,
    initialized: false,
    lastChecklist: "",
    filter: "all",
    marks: {},
    activeExploreBin: null,
    lastResult: null
  })

  try {
    const savedMarks = JSON.parse(localStorage.getItem("bc_sorter_marks") || "{}")
    if (savedMarks && typeof savedMarks === "object" && !Object.keys(state.marks).length) {
      state.marks = savedMarks
    }
  } catch {}

  const isHi = () => shell?.dataset?.lang === "hi"
  const persistMarks = () => {
    try { localStorage.setItem("bc_sorter_marks", JSON.stringify(state.marks)) } catch {}
  }

  // Read the stationary header so rotating the board cannot feed back into scroll progress.
  function setupClipboard() {
    const board = find(".sr-clipboard-wrap")
    const intro = find(".sr-intro")
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    const { signal } = shell.listeners
    let frame = 0
    function align() {
      frame = 0
      const { bottom, height } = intro.getBoundingClientRect()
      const remaining = Math.max(0, Math.min(1, (bottom - find(".topbar").offsetHeight) / height))
      const tilt = (innerWidth <= 760 ? -1.6 : -2.7) * remaining * remaining
      board.style.transform = reduced.matches || !remaining ? "none" : `rotate(${tilt}deg)`
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(align)
    }
    document.addEventListener("scroll", schedule, {capture:true, passive:true, signal})
    window.addEventListener("resize", schedule, {signal})
    reduced.addEventListener("change", schedule, {signal})
    signal.addEventListener("abort", () => cancelAnimationFrame(frame), {once:true})
    align()
  }

  function getChecklistBullets() {
    return state.lastResult?.checklist_bullets || []
  }

  function renderChecklist() {
    if (!checklistEl) return
    const lang = isHi() ? "hi" : "en"
    const bullets = getChecklistBullets()

    const visible = bullets.filter(b => state.filter === "all" || b.stream === "all" ||
      b.stream === state.filter || (state.filter === "dry" && b.stream === "unknown"))
    const done = visible.filter(b => state.marks[b.id] === "tick").length
    find("#sr-tally").textContent = visible.length
      ? `${done} / ${visible.length} ${isHi() ? "पूरे हुए" : "checked"}` : ""
    const active = checklistEl.getRootNode().activeElement
    const focusId = active?.closest(".sr-chk-row")?.dataset.habit
    checklistEl.replaceChildren()
    for (const item of visible) {
      const mark = state.marks[item.id] || ""
      const li = document.createElement("li")
      li.className = "sr-chk-row"
      li.dataset.stream = item.stream
      li.dataset.habit = item.id
      if (mark) li.dataset.mark = mark

      const main = document.createElement("div")
      main.className = "sr-chk-main"

      const left = document.createElement("div")
      left.className = "sr-chk-left"
      left.innerHTML = `<span class="sr-bullet-dot" aria-hidden="true"></span><span class="sr-chk-text"></span>`
      left.querySelector(".sr-chk-text").textContent = item[lang] || item.en

      const box = document.createElement("div")
      box.className = "sr-chk-box"
      box.setAttribute("role", "group")
      box.setAttribute("aria-label", item[lang])

      const tickBtn = document.createElement("button")
      tickBtn.type = "button"
      tickBtn.className = "sr-chk-btn"
      tickBtn.dataset.val = "tick"
      tickBtn.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 16L7 11L13 18L27 2L31 6L13 30Z"/></svg>'
      tickBtn.title = isHi()?"पूरा किया":"Already doing this"
      tickBtn.setAttribute("aria-pressed", mark === "tick" ? "true" : "false")
      tickBtn.onclick = () => {
        state.marks[item.id] = state.marks[item.id] === "tick" ? "" : "tick"
        persistMarks()
        renderChecklist()
      }

      const crossBtn = document.createElement("button")
      crossBtn.type = "button"
      crossBtn.className = "sr-chk-btn"
      crossBtn.dataset.val = "cross"
      crossBtn.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 8L9 3L16 11L25 2L30 8L21 16L30 25L24 30L16 21L8 30L2 24L11 16Z"/></svg>'
      crossBtn.title = isHi()?"तरीका देखें":"Show me how"
      crossBtn.setAttribute("aria-pressed", mark === "cross" ? "true" : "false")
      crossBtn.onclick = () => {
        state.marks[item.id] = state.marks[item.id] === "cross" ? "" : "cross"
        persistMarks()
        renderChecklist()
      }

      for(const button of [tickBtn,crossBtn]) button.setAttribute("aria-label",button.title)
      box.append(tickBtn, crossBtn)
      main.append(left, box)
      li.append(main)

      // When user clicks Cross (✗), reveal exact What / How / Final Bin guidance right underneath!
      if (mark === "cross") {
        const drawer = document.createElement("div")
        drawer.className = "sr-fix-drawer"
        const what = lang === "hi" ? item.fix_what_hi : item.fix_what_en
        const how = lang === "hi" ? item.fix_how_hi : item.fix_how_en
        const bin = lang === "hi" ? item.fix_bin_hi : item.fix_bin_en
        drawer.innerHTML =
          `<div><span>${lang === "hi" ? "क्या करना है" : "What to do"}</span><p>${what || ""}</p></div>` +
          `<div><span>${lang === "hi" ? "कैसे तैयार करें" : "How to do it"}</span><p>${how || ""}</p></div>` +
          `<div><span>${lang === "hi" ? "आख़िर में कहाँ डालें" : "Where it goes"}</span><p>${bin || ""}</p></div>`
        li.append(drawer)
      }

      checklistEl.append(li)
      if (focusId === item.id) {
        const next = active.dataset.val === "tick" ? tickBtn : crossBtn
        next.focus({preventScroll:true})
      }
    }
  }

  function renderBinReveal(key) {
    if (!binReveal) return
    const picks = parentElement.querySelectorAll(".sr-bin-pick")
    if (state.activeExploreBin === key) {
      state.activeExploreBin = null
      binReveal.hidden = true
      picks.forEach(p => p.setAttribute("aria-selected", "false"))
      return
    }
    state.activeExploreBin = key
    picks.forEach(p => p.setAttribute("aria-selected", p.dataset.pickBin === key ? "true" : "false"))
    const d = BIN_DETAILS[key]
    if (!d) return
    binReveal.hidden = false
    binReveal.dataset.stream = key
    binReveal.innerHTML =
      `<div class="sr-rev-col"><h3>Categories inside</h3><ul>${d.categories.map(c => `<li>${c}</li>`).join("")}</ul></div>` +
      `<div class="sr-rev-col"><h3>How to prep &amp; handle</h3><ul>${d.operations.map(o => `<li>${o}</li>`).join("")}</ul></div>` +
      `<div class="sr-rev-col"><h3>Real household examples</h3><div class="sr-rev-tags">${d.examples.map(e => `<span>${e}</span>`).join("")}</div></div>`
  }

  function downloadWeeklyTemplate() {
    openWeeklySheet(false)
  }

  function openWeeklySheet(print) {
    const hi = isHi()
    const lang = hi ? "hi" : "en"
    const days = hi ? "सोम मंगल बुध गुरु शुक्र शनि रवि" : "Mon Tue Wed Thu Fri Sat Sun"
    const prompts = [
      ["Drain tea leaves and scraps.","चायपत्ती और बचा खाना निथारें।"],
      ["Empty, rinse and dry containers.","डिब्बे खाली करके धोएँ और सुखाएँ।"],
      ["Keep greasy paper separate.","तेल लगा काग़ज़ अलग रखें।"],
      ["Wrap used pads and diapers.","इस्तेमाल किए पैड और डायपर लपेटें।"],
      ["Keep old batteries apart.","पुरानी बैटरियाँ अलग रखें।"],
      ["Hand over each stream separately.","हर तरह का कचरा अलग सौंपें।"],
      ["Remove stickers from peels.","छिलकों से स्टिकर निकालें।"],
      ["Keep the sanitary bin covered.","सैनिटरी डिब्बे का ढक्कन बंद रखें।"],
      ["Check the battery collection point.","बैटरी संग्रह केंद्र की पुष्टि करें।"]
    ]
    const title=hi?"रसोई के कचरे की छँटाई":"Kitchen Garbage Sorting"
    const rows=prompts.concat([["",""],["",""]]).map(pair=>
      '<li><b>'+(pair[+hi]||'<input aria-label="'+(hi?"अपना काम":"Your habit")+'">')+'</b>'+
      days.split(" ").map(day=>'<label>'+day+'<input type="checkbox"></label>').join("")+'</li>').join("")
    const html=`<!doctype html><html lang="${lang}"><meta charset="utf-8"><title>${title}</title>
<style>
@page{size:A4 portrait;margin:0}
*{box-sizing:border-box;print-color-adjust:exact}
body{margin:0;background:#ece8df;color:#261b14;font:11pt system-ui,sans-serif}
main{width:196mm;height:281mm;margin:7mm auto;padding:6mm;border:1mm solid #764321;border-radius:6mm;
background:repeating-linear-gradient(2deg,#bc7845,#d9985c 3mm,#c88650 3.4mm);position:relative}
article{height:100%;padding:11mm 7mm 5mm;background:#fffdf5;border-radius:3mm;box-shadow:0 1mm 2mm #45281073}
header{position:absolute;top:1mm;left:58mm;width:78mm;background:linear-gradient(#464a50,#171a1d);border-radius:2mm;
color:white;text-align:center;padding:2.5mm;font-weight:900;letter-spacing:1mm}
h1{font:900 24pt/1.3 system-ui;text-transform:uppercase;margin:2mm 0;text-align:center}
p{margin:3mm 0 5mm}ul{padding:0;margin:0;position:relative}
li{display:flex;align-items:center;height:17mm;border-bottom:.35mm dashed #bfb5a6}
li:before{content:"";width:2.5mm;height:2.5mm;background:#226741;border-radius:50%;margin-right:2mm}
b{flex:1;padding-right:2mm}label{display:grid;justify-items:center;width:11mm;font-size:8.5pt}
input{width:60mm;border:0;border-bottom:1px solid;background:transparent;font:inherit}
[type=checkbox]{width:5mm;height:5mm;accent-color:#166039}
aside{position:absolute;top:129mm;left:12mm;color:#63452b12;transform:rotate(-32deg);font:900 55pt Arial;pointer-events:none}
footer{margin-top:6mm;font-weight:bold}footer input{width:123mm}
</style><main><article><header>●　 BINCURSION 　●</header><h1>${title}</h1>
<p>${hi?"हफ़्ता शुरू":"Week of"} <input aria-label="Week">　 ${hi?"हर दिन सही आदत पर ✓ लगाएँ।":"Tick each habit as you go."}</p>
<aside>BINCURSION</aside><ul>${rows}</ul>
<footer>${hi?"याद रखें":"Remember"}　<input aria-label="Notes"></footer></article></main></html>`
    if(print){
      const frame=document.createElement("iframe")
      frame.style.cssText="position:fixed;width:1px;height:1px;bottom:0;border:0"
      frame.onload=()=>{
        frame.contentWindow.onafterprint=()=>frame.remove()
        frame.contentWindow.print()
      }
      frame.srcdoc=html
      document.body.append(frame)
      return
    }
    const link=document.createElement("a")
    link.href=URL.createObjectURL(new Blob([html],{type:"text/html;charset=utf-8"}))
    link.download="BinCursion-weekly-A4.html"
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),3000)
  }

  function setFilter(stream) {
    if (!STREAM_ORDER.includes(stream)) stream = "all"
    state.filter = stream
    page.dataset.filter = stream
    parentElement.querySelectorAll(".sr-stream-pill").forEach(btn => {
      btn.tabIndex = btn.dataset.stream === stream ? 0 : -1
      btn.setAttribute("aria-selected", btn.dataset.stream === stream ? "true" : "false")
    })
    renderChecklist()
  }

  function countPreview(raw) {
    const items = (raw || "")
      .split(/[\n,;|।]+/)
      .map(s => s.replace(/^\s*(?:[-*•]+|\d+[.)])\s*/, "").trim())
      .filter(s => s.length >= 2)
    return Math.min(25, items.length)
  }

  function updateCount() {
    const n = countPreview(input.value)
    if (countEl) countEl.textContent = `${n} / 25 ${isHi() ? "वस्तुएँ" : "items detected"}`
  }

  function submitBasket(text) {
    state.seq++
    setStateValue("event", { seq: state.seq, text })
  }

  if (!state.initialized) {
    state.initialized = true

    setupClipboard()

    const filters = Array.from(page.querySelectorAll(".sr-stream-pill"))
    filters.forEach((btn, index) => {
      btn.tabIndex = index ? -1 : 0
      btn.onclick = () => setFilter(btn.dataset.stream)
      btn.onkeydown = event => {
        const next = {ArrowLeft:index-1, ArrowRight:index+1, Home:0, End:filters.length-1}[event.key]
        if (next === undefined) return
        event.preventDefault()
        const target = filters[(next + filters.length) % filters.length]
        setFilter(target.dataset.stream)
        target.focus()
      }
    })
    parentElement.querySelectorAll(".sr-stream-arrow").forEach(btn => {
      btn.onclick = () => {
        const step = Number(btn.dataset.step) || 1
        const idx = STREAM_ORDER.indexOf(state.filter)
        setFilter(STREAM_ORDER[(idx + step + STREAM_ORDER.length) % STREAM_ORDER.length])
      }
    })

    parentElement.querySelectorAll(".sr-bin-pick").forEach(btn => {
      btn.onclick = () => renderBinReveal(btn.dataset.pickBin)
    })

    const resetMarksBtn = find("#sr-reset-marks")
    if (resetMarksBtn) {
      resetMarksBtn.onclick = () => {
        state.marks = {}
        persistMarks()
        renderChecklist()
      }
    }

    shell?.addEventListener("bc-lang-change", () => {
      renderChecklist()
      updateCount()
    }, { signal: shell?.listeners?.signal })

    renderChecklist()

    let presets = []
    try { presets = JSON.parse(find("#sorter-presets-data")?.textContent || "[]") } catch { presets = [] }

    if (presetsWrap) {
      presetsWrap.replaceChildren()
      for (const preset of presets) {
        const btn = document.createElement("button")
        btn.type = "button"
        btn.className = "sr-preset-btn"
        btn.dataset.presetId = preset.id
        btn.setAttribute("aria-pressed", "false")
        btn.textContent = preset.title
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

    find("#sr-print").onclick = () => {
      openWeeklySheet(true)
    }
    const dlBtn = find("#sr-download-tpl")
    if (dlBtn) dlBtn.onclick = downloadWeeklyTemplate
    const copyBtn = find("#sr-copy")
    if (copyBtn) {
      copyBtn.onclick = async () => {
        if (!state.lastChecklist) return
        try {
          await navigator.clipboard.writeText(state.lastChecklist)
          copyBtn.textContent = isHi() ? "कॉपी हो गया ✓" : "Copied ✓"
          window.bcToast?.("Kitchen Garbage Sorting template copied.", { type: "success", title: "Copied" })
          setTimeout(() => { copyBtn.textContent = shell.bcT("sorter.copy") }, 1800)
        } catch { copyBtn.textContent = "Ctrl+C" }
      }
    }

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

  state.lastResult = result
  state.lastChecklist = result.checklist_text || ""
  renderChecklist()

  kpisEl.replaceChildren()
  alertsEl.replaceChildren()
  bucketsEl.replaceChildren()
  if (momentVisual) momentVisual.replaceChildren()
  if (momentSteps) momentSteps.replaceChildren()

  if (!result.total_items) return

  function itemText(value) {
    const node = document.createElement("span")
    node.textContent = value
    return node.innerHTML
  }

  const binImgMap = { wet: "green", dry: "blue", sanitary: "red", "special-care": "black" }
  const activeBuckets = (result.buckets || []).filter(b => b.count > 0)
  if (momentVisual) {
    for (const bucket of activeBuckets) {
      const imgKey = binImgMap[bucket.key]
      if (!imgKey) continue
      const wrap = document.createElement("div")
      wrap.className = "sr-pop-bin"
      wrap.innerHTML = `<img src="/app/static/bins/${imgKey}.webp" alt="${bucket.bin_label}" width="321" height="520"><span>${bucket.name} (${bucket.count})</span>`
      momentVisual.append(wrap)
    }
  }

  for (const alert of result.alerts || []) {
    const div = document.createElement("div")
    div.className = "sr-alert"
    div.dataset.level = alert.level || "warn"
    div.innerHTML = `<strong>${itemText(alert.title)}</strong><span>${itemText(alert.detail)}</span>`
    alertsEl.append(div)
  }

  if (momentSteps) {
    for (const bucket of activeBuckets) {
      for (const entry of bucket.items) {
        const row = document.createElement("div")
        row.className = "sr-step-line"
        row.innerHTML =
          `<span class="sr-stream-pill-tag" data-stream="${bucket.key}">${bucket.bin_label}</span>` +
          `<div><strong>${itemText(entry.raw)} → ${itemText(entry.matched_item)}</strong><p>${itemText(entry.note)}</p></div>`
        momentSteps.append(row)
      }
    }
  }

  for (const [val, lbl] of [[result.total_items, "Items"], [result.verified_count, "Verified"], [`${result.readiness_pct}%`, "Direct match"]]) {
    const box = document.createElement("div")
    box.className = "sr-kpi"
    box.innerHTML = `<strong>${val}</strong><span>${lbl}</span>`
    kpisEl.append(box)
  }

  for (const bucket of activeBuckets) {
    const card = document.createElement("article")
    card.className = "sr-bucket"
    card.dataset.stream = bucket.key
    const itemsHtml = bucket.items.map(entry =>
      `<div class="sr-entry"><strong>${itemText(entry.raw)}</strong> → ${itemText(entry.matched_item)}<span class="sr-entry-note">${itemText(entry.note)}</span></div>`
    ).join("")
    card.innerHTML =
      `<div class="sr-bucket-head"><h3>${bucket.name} · ${bucket.bin_label}</h3><span>${bucket.count}</span></div>` +
      `<div class="sr-item-list">${itemsHtml}</div>`
    bucketsEl.append(card)
  }
}
