const STREAM_ORDER = ["all", "wet", "dry", "sanitary", "special-care"]

const BIN_DETAILS = {
  wet: {
    image: "green", sticker: "chai",
    en: ["Wet", "Green bin", "Peels, tea leaves and leftovers", "Banana peels, loose tea leaves, leftover rice and flowers.",
      "Remove wrappers, stickers and tea bags. Drain excess liquid and keep the bin covered."],
    hi: ["गीला कचरा", "हरा डिब्बा", "छिलके, चाय की पत्ती और बचा खाना", "केले के छिलके, चाय की पत्ती, बचे चावल और फूल।",
      "रैपर, स्टिकर और टी बैग अलग करें। अतिरिक्त पानी निथारें और ढक्कन बंद रखें।"]
  },
  dry: {
    image: "blue", sticker: "cardboard",
    en: ["Dry", "Blue bin", "Clean paper, boxes and bottles", "Newspapers, clean cardboard, empty plastic bottles and metal cans.",
      "Empty, rinse and dry containers. Flatten boxes. Keep greasy paper separate for a check."],
    hi: ["सूखा कचरा", "नीला डिब्बा", "साफ़ कागज़, गत्ता और बोतलें", "अख़बार, साफ़ गत्ता, खाली प्लास्टिक की बोतलें और धातु के डिब्बे।",
      "डिब्बे खाली करके धोएँ और सुखाएँ। गत्ता चपटा करें। तेल लगा कागज़ जाँच के लिए अलग रखें।"]
  },
  sanitary: {
    image: "red", sticker: "wrapped",
    en: ["Sanitary", "Red bin", "Wrapped pads and diapers", "Used pads, tampons, baby diapers and adult incontinence pads.",
      "Wrap each item tightly in paper or its disposal pouch. Keep it separate from wet and dry waste."],
    hi: ["सैनिटरी कचरा", "लाल डिब्बा", "लपेटे हुए पैड और डायपर", "इस्तेमाल किए हुए पैड, टैम्पॉन और बच्चों या बड़ों के डायपर।",
      "हर चीज़ को कागज़ या उसकी थैली में अच्छी तरह लपेटें। गीले और सूखे कचरे से अलग रखें।"]
  },
  "special-care": {
    image: "black", sticker: "batteries",
    en: ["Special care", "Black bin", "Batteries, bulbs and medicines", "Spent household batteries, CFL bulbs and expired medicines.",
      "Keep these away from children and separate from everyday waste. Check where to hand them over to an authorised collector."],
    hi: ["विशेष देखभाल", "काला डिब्बा", "बैटरियाँ, बल्ब और पुरानी दवाइयाँ", "ख़त्म हो चुकी बैटरियाँ, खराब सीएफ़एल बल्ब और ऐसी दवाइयाँ जिनकी तारीख निकल गई है।",
      "इन्हें बच्चों की पहुँच से दूर और सामान्य कचरे से अलग रखें। अधिकृत संग्रह केंद्र का पता पहले जाँच लें।"]
  }
}

const PRESET_ICONS = {
  "morning-chai": "M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z M17 10h2a3 3 0 0 1 0 6h-2 M7 6c2-2-2-2 0-5m5 5c2-2-2-2 0-5M2 22h17",
  "delivery-night": "M2 7l10-5 10 5v11l-10 5-10-5zM2 7l10 5 10-5M12 12v11M7 4.5l10 5v4",
  "home-hazards": "M3 3h18v18H3zM12 3v18M8 10v4m8-4v4",
  "hindi-daily": "M2 11L12 2l10 9M5 9v12h14V9M10 21v-7h4v7"
}

// Only built-in examples are translated. Preserve the exact words in a custom list.
const PRESET_HINDI = {
  "Banana peel":"केले का छिलका", "Tea leaves":"चाय की पत्ती", "Onion peel":"प्याज़ का छिलका",
  "Delivery box":"गत्ते का डिब्बा", "Newspaper":"अख़बार", "Pizza box":"पिज़्ज़ा बॉक्स",
  "Grease soaked pizza box":"तेल लगा पिज़्ज़ा बॉक्स", "Plastic bottle":"प्लास्टिक की बोतल",
  "Cardboard":"गत्ता", "Used tissue":"इस्तेमाल किया टिश्यू", "AA battery":"एए बैटरी",
  "Expired medicine":"पुरानी दवा", "Spiral CFL bulb":"घुमावदार सीएफ़एल बल्ब",
  "Thermometer":"थर्मामीटर", "Sanitary pad":"सैनिटरी पैड", "Old phone charger":"पुराना फ़ोन चार्जर"
}

const PRESET_ENGLISH = {
  "खिचड़ी":"Khichdi", "केले का छिलका":"Banana peel", "चाय पत्ती":"Tea leaves", "अखबार":"Newspaper",
  "गत्ते का डिब्बा":"Cardboard box", "बैटरी":"Battery", "सैनिटरी पैड":"Sanitary pad", "कांच की बोतल":"Glass bottle"
}

const SORTER_NOTES = {
  moisture: ["Drain food scraps to keep paper dry.", "खाने का पानी निथार लें ताकि कागज़ सूखा रहे।"],
  hazards: ["Keep batteries, bulbs and medicines out of wet and dry waste.", "बैटरी, बल्ब और दवाइयाँ गीले और सूखे कचरे से अलग रखें।"],
  wrap: ["Wrap sanitary waste before handover.", "सैनिटरी कचरा देने से पहले अच्छी तरह लपेटें।"],
  check: ["Keep unverified items separate. Check them on the home page.", "जिन चीज़ों की पुष्टि नहीं हुई है उन्हें अलग रखें। होम पेज पर उनकी जाँच करें।"]
}

function renderPage({ parentElement, data, setStateValue }) {
  const find = sel => parentElement.querySelector(sel)
  const page = find(".sorter-page")
  if (!page) return
  const shell = page.closest(".shell")
  const input = find("#sr-input")
  const countEl = find("#sr-count")
  const presetsWrap = find("#sr-presets")
  const alertsEl = find("#sr-alerts")
  const bucketsEl = find("#sr-buckets")
  const checklistEl = find("#sr-checklist")
  const momentVisual = find("#sr-moment-visual")
  const binReveal = find("#sr-bin-reveal")

  const state = (page.sorterState ??= {
    seq: 0,
    initialized: false,
    lastChecklist: "",
    filter: "all",
    marks: {},
    preset: null,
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

  const custom = find("#sr-custom")
  const tip = find("#sr-tip")
  const language = () => isHi() ? "hi" : "en"
  const txt = (english, hindi) => isHi() ? hindi : english
  const presets = JSON.parse(find("#sorter-presets-data").textContent)
  const details = key => BIN_DETAILS[key][language()]
  const labelFor = entry => {
    if (!state.preset) return entry.raw
    return (isHi() ? PRESET_HINDI : PRESET_ENGLISH)[entry.raw] || entry.raw
  }

  function add(parent, tag, className, text) {
    const element = document.createElement(tag)
    if (className) element.className = className
    if (text !== undefined) element.textContent = text
    parent.append(element)
    return element
  }

  function picture(parent, key, sticker) {
    const art = add(parent, "span", "sr-art")
    const bin = add(art, "img", "sr-bin-img")
    bin.src = "/app/static/bins/" + BIN_DETAILS[key].image + ".webp"
    bin.alt = ""
    bin.loading = "lazy"
    bin.decoding = "async"
    if (sticker) {
      const object = add(art, "img", "sr-sticker")
      object.src = "/app/static/routine/" + BIN_DETAILS[key].sticker + ".webp"
      object.alt = ""
      object.loading = "lazy"
      object.decoding = "async"
    }
    return art
  }

  function renderBinReveal(key) {
    const [name, colour, , examples, prep] = details(key)
    const body = find("#sr-bin-body")
    body.replaceChildren()
    body.dataset.stream = key
    picture(body, key, true)
    const info = add(body, "div", "sr-bin-info")
    add(info, "span", "sr-tape", colour)
    add(info, "h2", "", name).id = "sr-bin-name"
    add(info, "strong", "", txt("What goes in", "क्या डालें"))
    add(info, "p", "", examples)
    add(info, "strong", "", txt("Before you drop it in", "पहले क्या करें"))
    add(info, "p", "", prep)
    const keys = Object.keys(BIN_DETAILS)
    const next = keys[(keys.indexOf(key) + 1) % keys.length]
    const button = add(info, "button", "sr-next", details(next)[1] + " →")
    button.onclick = () => renderBinReveal(next)
    if (!binReveal.open) binReveal.showModal()
    else button.focus({preventScroll:true})
  }

  function renderLineup() {
    const row = find("#sr-bin-lineup")
    row.replaceChildren()
    for (const key of Object.keys(BIN_DETAILS)) {
      const [name, colour, examples] = details(key)
      const button = add(row, "button", "sr-bin-pick")
      button.type = "button"
      button.dataset.pickBin = key
      button.dataset.stream = key
      button.setAttribute("aria-haspopup","dialog")
      button.setAttribute("aria-controls",binReveal.id)
      const art = picture(button, key, true)
      add(art, "span", "sr-plus", "+").setAttribute("aria-hidden","true")
      add(button, "span", "sr-tape", name)
      add(button, "strong", "", colour)
      add(button, "small", "", examples)
      button.onclick = () => renderBinReveal(key)
    }
  }

  function hideTip() {
    if (tip.matches(":popover-open")) tip.hidePopover()
    state.anchor?.removeAttribute("aria-describedby")
    state.anchor = null
  }

  function showTip(button, entry) {
    hideTip()
    state.anchor = button
    state.tipY = button.getBoundingClientRect().top
    tip.replaceChildren()
    add(tip, "strong", "", isHi() || entry.status === "condition" ? labelFor(entry) : entry.matched_item)
    add(tip, "span", "", isHi() ? entry.note_hi : entry.status === "condition"
      ? entry.matched_item.replace("Condition check: ", "") + " Check this item on the home page."
      : entry.note)
    if (entry.rule_id) add(tip, "small", "", entry.rule_id)
    button.setAttribute("aria-describedby", tip.id)
    tip.showPopover()
    const rect = button.getBoundingClientRect()
    const edge = find(".topbar").getBoundingClientRect().bottom + 6
    const above = rect.top - tip.offsetHeight - 8
    const top = above >= edge ? above : rect.bottom + 8
    tip.style.top = Math.max(edge, Math.min(top, innerHeight - tip.offsetHeight - 10)) + "px"
    tip.style.left = Math.max(10, Math.min(rect.left, innerWidth - tip.offsetWidth - 12)) + "px"
  }

  function renderBasket() {
    const result = state.lastResult
    if (!result) return
    hideTip()
    momentVisual.replaceChildren()
    bucketsEl.replaceChildren()
    alertsEl.replaceChildren()
    const {total_items:total, needs_check_count:pending} = result
    find("#sr-totals").textContent = txt(
      total + (total === 1 ? " item" : " items") + " · " + (pending ? pending + " to check" : "All matched"),
      "कुल " + total + " चीज़ें · " + (pending ? pending + " की जाँच बाकी" : "सभी का मिलान हुआ")
    )
    for (const bucket of result.buckets.filter(b => b.count)) {
      const key = bucket.key
      const known = Boolean(BIN_DETAILS[key])
      const [name, colour] = known ? details(key) : [txt("Check first", "पहले जाँचें"), ""]
      if (known) {
        const figure = add(momentVisual, "div", "sr-pop-bin")
        figure.dataset.stream = key
        picture(figure, key, false)
        add(figure, "span", "sr-tape", name)
      }
      const group = add(bucketsEl, "section", "sr-bucket")
      group.dataset.stream = key
      const heading = add(group, "h3", "", colour || name)
      add(heading, "span", "", bucket.count)
      const list = add(group, "div", "sr-entries")
      for (const entry of bucket.items) {
        const button = add(list, "button", "sr-entry", labelFor(entry))
        button.type = "button"
        button.onpointerenter = event => {
          if (event.pointerType === "mouse") showTip(button, entry)
        }
        button.onpointerleave = event => {
          if (event.pointerType === "mouse" && state.anchor === button) hideTip()
        }
        button.onfocus = () => { if (button.matches(":focus-visible")) showTip(button, entry) }
        button.onblur = () => { if (state.anchor === button) hideTip() }
        button.onclick = () => showTip(button, entry)
      }
    }
    if (!momentVisual.children.length) {
      add(momentVisual, "span", "sr-unknown-mark", "?")
      add(momentVisual, "strong", "", txt("Check before sorting", "पहले जाँचें, फिर छाँटें"))
    }
    for (const alert of result.alerts) {
      const note = add(alertsEl, "p", "sr-alert", SORTER_NOTES[alert.key]?.[+isHi()] || alert.detail)
      note.dataset.level = alert.level
    }
  }

  function renderControls() {
    const label = (selector, en, hi) => find(selector).setAttribute("aria-label",txt(en,hi))
    label("#sr-stream-bar","Filter checklist by bin","डिब्बे के हिसाब से सूची देखें")
    label("[data-step='-1']","Previous bin","पिछला डिब्बा")
    label("[data-step='1']","Next bin","अगला डिब्बा")
    label("#sr-checklist","Kitchen sorting checklist","रसोई के कचरे की सूची")
    for (const close of page.querySelectorAll(".sr-close")) close.setAttribute("aria-label",txt("Close","बंद करें"))
    find("#sr-list-title").textContent = txt("Your list", "अपनी सूची")
    presetsWrap.replaceChildren()
    for (const preset of presets) {
      const button = add(presetsWrap,"button","sr-preset-btn")
      button.type = "button"
      button.dataset.presetId = preset.id
      button.setAttribute("aria-pressed", String(preset.id === state.preset))
      button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + PRESET_ICONS[preset.id] + '"/></svg>'
      add(button, "span", "", isHi() ? preset.title_hi : preset.title)
      button.onclick = () => submitBasket(preset.items, preset.id)
    }
    const suggestions = find("#sr-suggestions")
    suggestions.replaceChildren()
    add(suggestions, "strong", "", txt("Quick add", "सूची में जोड़ें"))
    for (const word of isHi() ? ["केले का छिलका","अख़बार","बैटरी","डायपर"] : ["Banana peel","Newspaper","Battery","Diaper"]) {
      const button = add(suggestions, "button", "", "+ " + word)
      button.type = "button"
      button.onclick = () => {
        const text = input.value.trim().replace(/[,;|।]+$/, "")
        input.value = text ? text + ", " + word : word
        updateCount()
        input.focus()
      }
      button.dataset.word = word
    }
    updateCount()
    renderLineup()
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
<p>${hi?"हफ़्ता शुरू":"Week of"} <input aria-label="${hi?"हफ़्ता":"Week"}">　 ${hi?"हर दिन सही आदत पर ✓ लगाएँ।":"Tick each habit as you go."}</p>
<aside>BINCURSION</aside><ul>${rows}</ul>
<footer>${hi?"याद रखें":"Remember"}　<input aria-label="${hi?"नोट":"Notes"}"></footer></article></main></html>`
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

  function updateCount() {
    const entries = new Set(input.value.toLowerCase().split(/[\n,;|।]+/)
      .map(s => s.replace(/^\s*(?:[-*•]+|\d+[.)])\s*/, "").trim())
      .filter(s => s.length >= 2))
    const n = entries.size
    countEl.textContent = n + txt(" / 25 items"," / 25 चीज़ें")
    countEl.classList.toggle("sr-over",n > 25)
    find("#sr-submit").disabled = !n || n > 25
    for (const b of page.querySelectorAll("[data-word]")) {
      b.disabled = n >= 25 || entries.has(b.dataset.word.toLowerCase()) || input.value.length + b.dataset.word.length + 2 > input.maxLength
    }
  }

  function submitBasket(text, preset = null) {
    hideTip()
    state.preset = preset
    for (const b of presetsWrap.children) b.setAttribute("aria-pressed", String(preset === b.dataset.presetId))
    state.seq++
    setStateValue("event", { seq: state.seq, text })
  }

  function copyText() {
    if (!isHi()) return state.lastChecklist
    const lines = ["रसोई के कचरे की छँटाई", ...getChecklistBullets().map(b => "☐ " + b.hi)]
    for (const b of state.lastResult.buckets.filter(bucket => bucket.count)) {
      lines.push("", b.key === "unknown" ? "पहले जाँचें" : details(b.key).slice(0,2).join(" · "))
      for (const entry of b.items) lines.push("☐ " + labelFor(entry) + " · " + entry.note_hi)
    }
    return lines.concat("", shell.bcT("sorter.handover_note")).join("\n")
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

    find("#sr-reset-marks").onclick = () => {
      state.marks = {}
      persistMarks()
      renderChecklist()
    }

    const {signal} = shell.listeners
    shell.addEventListener("bc-lang-change", () => {
      renderControls()
      renderChecklist()
      renderBasket()
    }, {signal})
    document.addEventListener("scroll", () => {
      // An auto-scroll can finish dispatching after the pointer has already arrived.
      if (state.anchor && Math.abs(state.anchor.getBoundingClientRect().top - state.tipY) > 1) hideTip()
    }, {signal,capture:true,passive:true})
    document.addEventListener("pointerdown", event => {
      if (!event.composedPath().includes(state.anchor)) hideTip()
    }, {signal})
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") hideTip()
    }, {signal})
    window.addEventListener("resize", hideTip, {signal})
    for (const dialog of [custom,binReveal]) {
      dialog.querySelector(".sr-close").onclick = () => dialog.close()
      dialog.onclick = event => {
        if (event.target !== dialog) return
        const r = dialog.getBoundingClientRect()
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close()
      }
    }
    find("#sr-edit").onclick = () => custom.showModal()
    input.oninput = updateCount
    find("#sr-form").onsubmit = event => {
      event.preventDefault()
      updateCount()
      if (find("#sr-submit").disabled) return
      custom.close()
      submitBasket(input.value)
    }
    find("#sr-clear").onclick = () => {
      input.value = ""
      updateCount()
      input.focus()
    }

    find("#sr-print").onclick = () => openWeeklySheet(true)
    find("#sr-download-tpl").onclick = downloadWeeklyTemplate
    find("#sr-copy").onclick = async () => {
      if (!state.lastResult) return
      try {
        await navigator.clipboard.writeText(copyText())
        shell.bcToast(txt("Your checklist is ready to paste.", "अब आप अपनी सूची कहीं भी पेस्ट कर सकते हैं।"), {
          type:"success", title:txt("Checklist copied", "सूची कॉपी हो गई")
        })
      } catch {
        shell.bcToast(txt("Allow clipboard access and try again.", "क्लिपबोर्ड की अनुमति देकर दोबारा कोशिश करें।"), {
          type:"warning", title:txt("Couldn’t copy", "कॉपी नहीं हो सकी")
        })
      }
    }
    renderControls()
    if (presets.length) submitBasket(presets[0].items, presets[0].id)
  }

  if (!data?.result || data.seq !== state.seq) return
  state.lastResult = data.result
  state.lastChecklist = data.result.checklist_text
  renderChecklist()
  renderBasket()
  if (!state.preset) {
    find("#sr-moment-stage").scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"})
  }
}
