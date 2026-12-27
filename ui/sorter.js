const STREAM_ORDER = ["all", "wet", "dry", "sanitary", "special-care"]

const KITCHEN_ITEMS = [
  {
    id: "banana",
    en: "Banana peel",
    hi: "केले का छिलका",
    target: "wet",
    x: 42, y: 26, rot: "-5deg",
    tipEn: "Locked in Green Wet Bin! Fruit peels compost cleanly when free of plastic stickers.",
    tipHi: "हरे गीले डिब्बे में गया! फलों के छिलकों से साफ़ खाद बनती है।",
    svg: '<svg viewBox="0 0 32 32"><path d="M16 5c1 5-1 10-7 16-3 3-4 4-3 5 3 2 9-1 13-6 2 3 5 5 8 4 1-1-1-4-3-6-3-3-4-8-4-13Z" fill="#facc15" stroke="#713f12" stroke-width="1.8" stroke-linejoin="round"/><path d="M15 5h4v3h-4Z" fill="#713f12"/></svg>'
  },
  {
    id: "tea",
    en: "Tea leaves",
    hi: "चाय की पत्ती",
    target: "wet",
    x: 56, y: 22, rot: "3deg",
    tipEn: "Locked in Green Wet Bin! Drain excess water in the strainer first.",
    tipHi: "हरे गीले डिब्बे में गया! डालने से पहले पानी निथारना बढ़िया आदत है।",
    svg: '<svg viewBox="0 0 32 32"><path d="M5 17h18c0 5-3.5 9-9 9s-9-4-9-9Z" fill="#92400e" stroke="#451a03" stroke-width="1.7"/><path d="M23 18h3a2.5 2.5 0 0 1 0 5h-3" fill="none" stroke="#451a03" stroke-width="1.7"/><path d="M11 11c0-2 1.5-2.5 1.5-4M16 10c0-2 1.5-2.5 1.5-4" fill="none" stroke="#15803d" stroke-width="1.8" stroke-linecap="round"/></svg>'
  },
  {
    id: "tomato",
    en: "Spoiled tomato",
    hi: "खराब टमाटर",
    target: "wet",
    x: 36, y: 39, rot: "4deg",
    tipEn: "Locked in Green Wet Bin! Keep spoiled fruit and vegetables free of packaging.",
    tipHi: "हरे गीले डिब्बे में गया! खराब फल और सब्ज़ियों की पैकिंग अलग करें।",
    svg: '<svg viewBox="0 0 32 32"><path d="M16 5c2 4 8 8 8 15a8 8 0 1 1-16 0c0-7 6-11 8-15Z" fill="#e879f9" stroke="#701a75" stroke-width="1.7"/><path d="M16 7c-2 5-3 10-3 18M16 7c2 5 3 10 3 18" fill="none" stroke="#a21caf" stroke-width="1.2"/></svg>'
  },
  {
    id: "carton",
    en: "Flat cardboard",
    hi: "चपटा गत्ता",
    target: "dry",
    x: 18, y: 31, rot: "-3deg",
    tipEn: "Locked in Blue Dry Bin! Clean, dry flattened boxes recycle easily.",
    tipHi: "नीले सूखे डिब्बे में गया! साफ़ और चपटा गत्ता आसानी से रीसायकल होता है।",
    svg: '<svg viewBox="0 0 32 32"><path d="M4 12 16 6l12 6-12 6-12-6Zm0 6 12 6 12-6" fill="#d9a066" stroke="#6b421a" stroke-width="1.7" stroke-linejoin="round"/></svg>'
  },
  {
    id: "bottle",
    en: "Empty bottle",
    hi: "खाली बोतल",
    target: "dry",
    x: 68, y: 33, rot: "5deg",
    tipEn: "Locked in Blue Dry Bin! Emptying and drying bottles prevents wet-in-dry spoilage.",
    tipHi: "नीले सूखे डिब्बे में गया! खाली व सूखी बोतलें सूखे कचरे को साफ़ रखती हैं।",
    svg: '<svg viewBox="0 0 32 32"><rect x="13" y="3" width="6" height="3.5" rx="1" fill="#1d4ed8"/><path d="M13 6.5h6l2.5 5v14a2.5 2.5 0 0 1-2.5 2.5h-6a2.5 2.5 0 0 1-2.5-2.5v-14l2.5-5Z" fill="#bfdbfe" stroke="#1e40af" stroke-width="1.7"/></svg>'
  },
  {
    id: "sanitary",
    en: "Wrapped pad",
    hi: "लपेटा पैड",
    target: "sanitary",
    x: 81, y: 36, rot: "-4deg",
    tipEn: "Locked in Red Sanitary Bin! Always wrap securely in newspaper before binning.",
    tipHi: "लाल सैनिटरी डिब्बे में गया! हमेशा अखबार में अच्छी तरह लपेटकर ही डालें।",
    svg: '<svg viewBox="0 0 32 32"><rect x="6" y="7" width="20" height="18" rx="4" fill="#fee2e2" stroke="#b91c1c" stroke-width="1.7"/><path d="M6 12h20M16 7v18" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="3 2"/></svg>'
  },
  {
    id: "battery",
    en: "AA batteries",
    hi: "पुरानी बैटरी",
    target: "special-care",
    x: 84, y: 18, rot: "4deg",
    tipEn: "Locked in Black Special Care Box! Store dry and confirm an authorised battery drop-off point.",
    tipHi: "काले विशेष देखभाल डिब्बे में गया! सूखा रखें और अधिकृत संग्रह केंद्र पक्का करें।",
    svg: '<svg viewBox="0 0 32 32"><rect x="12" y="4" width="8" height="3.5" rx="1" fill="#64748b"/><rect x="8.5" y="7.5" width="15" height="20" rx="3" fill="#334155" stroke="#0f172a" stroke-width="1.7"/><path d="M17.5 13.5 14 19h2.6l-1.1 4.5 4-6h-2.8Z" fill="#fde047"/></svg>'
  }
]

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
    examples: ["Newspaper (अखबार)", "Amazon / delivery box", "PET water bottle", "Clean biscuit tray", "Empty glass jam jar", "Metal tin can"]
  },
  sanitary: {
    categories: ["Used sanitary pads & tampons", "Disposable baby & adult diapers", "Cotton swabs & used bandages", "Soiled hygiene tissues"],
    operations: [
      "Keep a small stack of spare newspaper beside the bathroom bin.",
      "Wrap every used item tightly inside paper or its disposal pouch.",
      "Never mix wrapped sanitary packets into clean Dry recyclables."
    ],
    examples: ["Used sanitary pad (सैनिटरी पैड)", "Baby diaper", "Used cotton wool", "Soiled wound dressing", "Hygiene wipes"]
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
  const fridgeBtn = find("#sr-fridge")
  const scatteredLayer = find("#sr-scattered-layer")
  const dropZones = Array.from(parentElement.querySelectorAll(".sr-drop-zone"))
  const dropFeedback = find("#sr-drop-feedback")
  const counterEl = find("#sr-world-counter")
  const momentVisual = find("#sr-moment-visual")
  const momentSteps = find("#sr-moment-steps")
  const binReveal = find("#sr-bin-reveal")

  const state = (page.sorterState ??= {
    seq: 0,
    initialized: false,
    lastChecklist: "",
    filter: "all",
    marks: {},
    sortedIds: new Set(),
    selectedItemId: null,
    hoverBin: null,
    activeExploreBin: null,
    lastResult: null,
    redraw3D: null,
    closed: false,
    drag: null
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

  let feedbackTimer = 0
  function showDropFeedback(title, msg, tone = "ok") {
    if (!dropFeedback) return
    clearTimeout(feedbackTimer)
    dropFeedback.hidden = false
    dropFeedback.dataset.tone = tone
    dropFeedback.innerHTML = `<strong>${title}</strong><span>${msg}</span>`
    feedbackTimer = setTimeout(() => { dropFeedback.hidden = true }, 4200)
  }

  function setHoverBin(key) {
    if (state.hoverBin === key) return
    state.hoverBin = key
    dropZones.forEach(z => z.classList.toggle("hover-target", z.dataset.binZone === key))
    state.redraw3D?.()
  }

  function attemptDrop(item, binKey) {
    if (!item || !binKey || state.sortedIds.has(item.id)) return
    const zone = dropZones.find(z => z.dataset.binZone === binKey)
    if (item.target === binKey) {
      state.sortedIds.add(item.id)
      state.selectedItemId = null
      const token = scatteredLayer?.querySelector(`[data-item-id="${item.id}"]`)
      token?.remove()
      state.consume?.(item.id, binKey)
      setHoverBin(null)
      updateCounter()
      showDropFeedback(
        isHi() ? "सही डिब्बा!" : "Sorted!",
        isHi() ? item.tipHi : item.tipEn,
        "ok"
      )
    } else {
      zone?.classList.remove("shake")
      void zone?.offsetWidth
      zone?.classList.add("shake")
      setHoverBin(null)
      const rightLabel = item.target === "wet" ? "Green Wet Bin" : item.target === "dry" ? "Blue Dry Bin" : item.target === "sanitary" ? "Red Sanitary Bin" : "Black Special Care Box"
      showDropFeedback(
        isHi() ? "रुको!" : "Not that bin!",
        isHi()
          ? `${item.hi} यहाँ नहीं जाएगा — इसे सही डिब्बे में डालें।`
          : `${item.en} does not go there — drop it into the ${rightLabel} instead.`,
        "warn"
      )
      state.redraw3D?.()
    }
  }

  function updateCounter() {
    if (!counterEl) return
    const done = state.sortedIds.size
    const total = KITCHEN_ITEMS.length
    counterEl.textContent = isHi() ? `${done} / ${total} छाँटे गए` : `${done} / ${total} sorted`
  }

  function renderScatteredItems() {
    if (!scatteredLayer) return
    scatteredLayer.replaceChildren()
    const stage = find("#sr-world-stage")
    for (const item of KITCHEN_ITEMS) {
      if (state.sortedIds.has(item.id)) continue
      const btn = document.createElement("button")
      btn.type = "button"
      btn.className = "sr-item-token"
      if (state.selectedItemId === item.id) btn.classList.add("selected")
      btn.dataset.itemId = item.id
      btn.setAttribute("aria-label",isHi()?item.hi:item.en)
      btn.setAttribute("aria-pressed",state.selectedItemId === item.id)
      btn.hidden = state.closed && item.id === "tomato"
      btn.style.left = `${item.x}%`
      btn.style.top = `${item.y}%`
      btn.style.setProperty("--rot", item.rot)
      btn.innerHTML = `<span class="sr-item-svg" aria-hidden="true">${item.svg}</span><span class="sr-item-name">${isHi() ? item.hi : item.en}</span>`

      let drag = null
      btn.addEventListener("pointerdown", event => {
        if (!event.isPrimary || event.button !== 0) return
        btn.dataset.dragged = "false"
        btn.setPointerCapture(event.pointerId)
        drag = { sx: event.clientX, sy: event.clientY, moved: false }
      })

      btn.addEventListener("pointermove", event => {
        if (!drag || !event.isPrimary) return
        const dx = event.clientX - drag.sx
        const dy = event.clientY - drag.sy
        if (!drag.moved && Math.hypot(dx, dy) < 6) return
        drag.moved = true
        btn.dataset.dragged = "true"
        btn.classList.add("dragging")
        const rect = stage.getBoundingClientRect()
        const px = Math.max(4, Math.min(96, ((event.clientX - rect.left) / rect.width) * 100))
        const py = Math.max(8, Math.min(92, ((event.clientY - rect.top) / rect.height) * 100))
        btn.style.left = `${px}%`
        btn.style.top = `${py}%`
        state.drag = {id:item.id,x:px/100,y:py/100}
        state.redraw3D?.()

        let over = null
        for (const z of dropZones) {
          const zr = z.getBoundingClientRect()
          if (event.clientX >= zr.left - 12 && event.clientX <= zr.right + 12 && event.clientY >= zr.top - 24 && event.clientY <= zr.bottom + 12) {
            over = z.dataset.binZone
            break
          }
        }
        setHoverBin(over)
      })

      btn.addEventListener("pointerup", event => {
        if (!drag || !event.isPrimary) return
        const wasMoved = drag.moved
        drag = null
        btn.classList.remove("dragging")
        if (!wasMoved) return
        state.drag = null
        btn.style.left = item.x+"%"
        btn.style.top = item.y+"%"
        state.positionControls?.()
        if (state.hoverBin) attemptDrop(item,state.hoverBin)
      })
      btn.onpointercancel = () => {
        drag = state.drag = null
        btn.classList.remove("dragging")
        btn.style.left = item.x+"%"
        btn.style.top = item.y+"%"
        setHoverBin(null)
        state.positionControls?.()
      }
      btn.onclick = event => {
        if (event.detail && btn.dataset.dragged === "true") return
        state.selectedItemId = state.selectedItemId === item.id ? null : item.id
        scatteredLayer.querySelectorAll(".sr-item-token").forEach(el => {
          const selected = el.dataset.itemId === state.selectedItemId
          el.classList.toggle("selected",selected)
          el.setAttribute("aria-pressed",selected)
        })
        state.redraw3D?.()
        if (state.selectedItemId) showDropFeedback(isHi()?item.hi:item.en,
          isHi()?"अब डिब्बा चुनें।":"Choose a bin.")
        else dropFeedback.hidden = true
      }
      scatteredLayer.append(btn)
    }
    state.positionControls?.()
    fridgeBtn.setAttribute("aria-label",isHi()?"फ्रिज का दरवाज़ा":"Fridge door")
    find("#sr-download-tpl").textContent = isHi()?"साप्ताहिक सूची डाउनलोड करें ↓":"Download weekly sheet ↓"
    find("#sr-world-reset").textContent = isHi()?"फिर खेलें ↻":"Reset kitchen ↻"
    dropZones.forEach((z,i)=>{
      const title=(isHi()?["गीला","सूखा","सैनिटरी","विशेष"]:["Wet","Dry","Sanitary","Special care"])[i]
      z.firstElementChild.textContent=title
      z.setAttribute("aria-label",title)
    })
    updateCounter()
  }

  function getChecklistBullets() {
    return state.lastResult?.checklist_bullets || []
  }

  function renderChecklist() {
    if (!checklistEl) return
    const lang = isHi() ? "hi" : "en"
    const bullets = getChecklistBullets()

    checklistEl.replaceChildren()
    for (const item of bullets) {
      if (state.filter !== "all" && item.stream !== "all" && item.stream !== state.filter && !(state.filter === "dry" && item.stream === "unknown")) {
        continue
      }
      const mark = state.marks[item.id] || ""
      const li = document.createElement("li")
      li.className = "sr-chk-row"
      li.dataset.stream = item.stream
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
      box.setAttribute("aria-label", "Mark habit status")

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
    if (countEl) countEl.textContent = `${n} / 25 items detected`
  }

  function submitBasket(text) {
    state.seq++
    setStateValue("event", { seq: state.seq, text })
  }

  if (!state.initialized) {
    state.initialized = true

    buildInteractiveKitchen3D(find("#sr-kitchen-canvas"), state)
    renderScatteredItems()

    dropZones.forEach(z => {
      z.addEventListener("pointerenter", () => { if (state.selectedItemId) setHoverBin(z.dataset.binZone) })
      z.addEventListener("pointerleave", () => { if (state.selectedItemId) setHoverBin(null) })
      z.onclick = () => {
        if (!state.selectedItemId) return
        const item = KITCHEN_ITEMS.find(i => i.id === state.selectedItemId)
        attemptDrop(item, z.dataset.binZone)
      }
    })

    function toggleDoor(closed){
      state.closed = closed
      fridgeBtn.setAttribute("aria-expanded",!closed)
      if(closed && state.selectedItemId==="tomato") state.selectedItemId=null
      renderScatteredItems()
      state.redraw3D?.()
    }
    fridgeBtn.onclick=()=>toggleDoor(!state.closed)
    const resetKitchenBtn = find("#sr-world-reset")
    if (resetKitchenBtn) {
      resetKitchenBtn.onclick = () => {
        state.sortedIds.clear()
        state.selectedItemId = null
        setHoverBin(null)
        if (dropFeedback) dropFeedback.hidden = true
        state.resetRoom?.()
        toggleDoor(false)
      }
    }

    parentElement.querySelectorAll(".sr-stream-pill").forEach(btn => {
      btn.onclick = () => setFilter(btn.dataset.stream)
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
      renderScatteredItems()
      renderChecklist()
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
          copyBtn.textContent = "Copied ✓"
          window.bcToast?.("Kitchen Garbage Sorting template copied.", { type: "success", title: "Copied" })
          setTimeout(() => { copyBtn.textContent = "Copy template text" }, 1800)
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

  // Pop-out tilted BinCursion bins matching the active scenario!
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
    div.innerHTML = `<strong>${alert.title}</strong><span>${alert.detail}</span>`
    alertsEl.append(div)
  }

  if (momentSteps) {
    for (const bucket of activeBuckets) {
      for (const entry of bucket.items) {
        const row = document.createElement("div")
        row.className = "sr-step-line"
        row.innerHTML =
          `<span class="sr-stream-pill-tag" data-stream="${bucket.key}">${bucket.bin_label}</span>` +
          `<div><strong>${entry.raw} → ${entry.matched_item}</strong><p>${entry.note}</p></div>`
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
      `<div class="sr-entry"><strong>${entry.raw}</strong> → ${entry.matched_item}<span class="sr-entry-note">${entry.note}</span></div>`
    ).join("")
    card.innerHTML =
      `<div class="sr-bucket-head"><h3>${bucket.name} · ${bucket.bin_label}</h3><span>${bucket.count}</span></div>` +
      `<div class="sr-item-list">${itemsHtml}</div>`
    bucketsEl.append(card)
  }
}
