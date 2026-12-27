function renderPage({ parentElement, data, setStateValue }) {
  const find = selector => parentElement.querySelector(selector)
  const page = find(".page")
  const isHi = () => page.closest(".shell").dataset.lang==="hi"
  const catalog = JSON.parse(find("#catalog-data").textContent)
  const itemNames = new Map(catalog.map(row=>[row.id,row.hi]))
  const prepHi = JSON.parse(find("#prep-hi").textContent)
  const localStep = text => isHi() ? prepHi[text] || "("+text+")" : text
  const hindiBins = {"Wet":"गीला","Dry":"सूखा","Sanitary":"सैनिटरी","Special care":"विशेष देखभाल"}
  const colors = {"Wet":"हरा डिब्बा","Dry":"नीला डिब्बा","Sanitary":"लाल डिब्बा","Special care":"काला डिब्बा"}
  const input = find("#search input")
  const results = find("#results")
  const detail = find("#item-detail")
  const detailCopy = find(".answer-copy")
  const intro = find("#intro")
  const area = find("#area")
  const stage = find(".hero-stage")
  const stageNote = find("#stage-note")
  const binTiles = Array.from(parentElement.querySelectorAll(".bin-tile"))
  const state = page.guideState ??= { seq: 0, query: "", ward: "48" }

  const DEFAULT_NOTE = "Tap any bin to open its lid. Drag to rotate."
  const introCopy = state.introCopy ??= intro.textContent
  const STREAM_INFO = {
    "Wet": "Wet: food scraps, fruit peels and tea leaves.",
    "Dry": "Dry: clean paper, cardboard and dry packaging.",
    "Special care": "Special care: keep batteries, bulbs and expired medicines separate.",
    "Sanitary": "Sanitary: wrap used pads and diapers securely before disposing.",
    "Unknown": "No bin highlighted. Verify before disposing."
  }
  const CLOUD_LINES = {
    "Wet": {
      en: "Hi, I’m Wet. Give me peels, leftovers and tea leaves.",
      hi: "मैं गीला कचरा लेता हूँ। छिलके, बचा खाना और चायपत्ती डालें।"
    },
    "Dry": {
      en: "Hi, I’m Dry. Give me clean paper and dry cardboard.",
      hi: "मैं सूखा कचरा लेता हूँ। साफ़ कागज़ और सूखा गत्ता डालें।"
    },
    "Sanitary": {
      en: "I’m Sanitary. Wrap used pads and diapers first.",
      hi: "मैं सैनिटरी कचरा लेता हूँ। पैड और डायपर लपेटकर डालें।"
    },
    "Special care": {
      en: "I’m Special care. Keep batteries apart. Verify handover.",
      hi: "बैटरी अलग रखें। जमा करने की जगह पहले जाँचें।"
    }
  }
  const CHAT_LINES = {
    "Wet": { en: "Tea leaves for me. Dry, want the carton?", hi: "चायपत्ती मेरी। सूखे डिब्बे, गत्ता लोगे?" },
    "Dry": { en: "Yes, if it’s clean and dry. Keep greasy boxes out.", hi: "हाँ, अगर गत्ता साफ़ और सूखा है। तेल लगा डिब्बा अलग रखें।" },
    "Sanitary": { en: "Used pads or diapers? Please wrap them first.", hi: "इस्तेमाल किए पैड या डायपर हैं? पहले अच्छी तरह लपेटें।" },
    "Special care": { en: "Spent batteries? Keep them apart and verify handover.", hi: "पुरानी बैटरी अलग रखें। जमा करने की जगह पहले जाँचें।" }
  }
  const QUICK_STICKERS = [
    {
      name: "Banana peel",
      hi: "केले का छिलका",
      svg: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 5c1 5-1 10-7 16-3 3-4 4-3 5 3 2 9-1 13-6 2 3 5 5 8 4 1-1-1-4-3-6-3-3-4-8-4-13Z" fill="#facc15" stroke="#854d0e" stroke-width="1.8" stroke-linejoin="round"/><path d="M15 6c0 6-3 12-9 17" fill="none" stroke="#fef08a" stroke-width="1.6" stroke-linecap="round"/><path d="M15 5h4v3h-4Z" fill="#713f12"/></svg>'
    },
    {
      name: "Pizza box",
      hi: "पिज़्ज़ा बॉक्स",
      svg: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 13l12-6 12 6-12 6Z" fill="#e6b67d" stroke="#7c4a1d" stroke-width="1.7" stroke-linejoin="round"/><path d="M4 13v7l12 6 12-6v-7" fill="#d49b5c" stroke="#7c4a1d" stroke-width="1.7" stroke-linejoin="round"/><path d="M16 19v7" stroke="#7c4a1d" stroke-width="1.6"/><path d="M11 12.5l5-2.6 5 2.6-5 2.4Z" fill="#ef4444"/><circle cx="15.5" cy="12.3" r="1.2" fill="#fde047"/><circle cx="18" cy="12.8" r="1" fill="#fde047"/></svg>'
    },
    {
      name: "Sanitary pad",
      hi: "सैनिटरी पैड",
      svg: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="7" y="6" width="18" height="20" rx="5" fill="#fee2e2" stroke="#b91c1c" stroke-width="1.7"/><path d="M16 11v10M11 16h10" stroke="#dc2626" stroke-width="2.4" stroke-linecap="round"/><path d="M7 12l-2 2v4l2 2M25 12l2 2v4l-2 2" fill="#fecaca" stroke="#b91c1c" stroke-width="1.5" stroke-linejoin="round"/></svg>'
    },
    {
      name: "Battery",
      hi: "बैटरी",
      svg: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="12" y="4" width="8" height="3.5" rx="1.2" fill="#64748b" stroke="#1e293b" stroke-width="1.5"/><rect x="8.5" y="7.5" width="15" height="20" rx="3" fill="#334155" stroke="#0f172a" stroke-width="1.7"/><rect x="10.5" y="10" width="11" height="5" rx="1" fill="#f59e0b"/><path d="M17.5 16.5l-3.5 5h2.7l-1.2 4 4-5.5h-2.8Z" fill="#fde047"/></svg>'
    },
    {
      name: "Khichdi",
      hi: "खिचड़ी",
      svg: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 16h22c0 6.5-4.5 11-11 11S5 22.5 5 16Z" fill="#15803d" stroke="#14532d" stroke-width="1.7"/><path d="M7 16c2-3.5 5.5-5 9-5s7 1.5 9 5Z" fill="#fde047" stroke="#a16207" stroke-width="1.5"/><path d="M12 8.5c0-1.6 1.2-2.2 1.2-3.5M16.5 8c0-1.6 1.2-2.2 1.2-3.5M20.5 8.5c0-1.6 1.2-2.2 1.2-3.5" fill="none" stroke="#9a5b13" stroke-width="1.6" stroke-linecap="round"/></svg>'
    },
    {
      name: "Thermometer",
      hi: "थर्मामीटर",
      svg: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M14 5a2 2 0 0 1 4 0v13.2a4.5 4.5 0 1 1-4 0Z" fill="#f8fafc" stroke="#1e293b" stroke-width="1.7"/><circle cx="16" cy="22.5" r="2.7" fill="#dc2626"/><path d="M16 11v11" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round"/><path d="M19.5 9h3M19.5 12.5h2.2M19.5 16h3" stroke="#475569" stroke-width="1.5" stroke-linecap="round"/></svg>'
    }
  ]
  const STREAM_KEYS = {
    "Wet": "wet",
    "Dry": "dry",
    "Special care": "special-care",
    "Sanitary": "sanitary"
  }
  const UNKNOWN_TAGS = {
    ewaste: "Possible e-waste",
    automotive: "Outside household scope",
    hazard: "Safety caution",
    construction: "Separate municipal route",
    condition: "Contaminated or mixed",
    general: "Needs confirmation"
  }

  function syncBinAria() {
    const active = stage.dataset.active || state.selected
    for (const tile of binTiles) {
      const pressed = active === tile.dataset.bin
      tile.setAttribute("aria-pressed", pressed ? "true" : "false")
    }
  }

  function setActiveBin(category, noteText) {
    if (stage) stage.dataset.active = category || ""
    state.selected = ""
    state.stopAutoTour?.()
    if (category && category!=="Unknown") state.finishIntro?.()
    syncBinAria()
    state.drawBins?.()
    if (stageNote) {
      if (noteText) stageNote.textContent = noteText
      else if (category && STREAM_INFO[category]) stageNote.textContent = STREAM_INFO[category]
      else stageNote.textContent = find(".bin-shelf").classList.contains("model-unavailable")
        ? "Select a bin to see what goes inside." : DEFAULT_NOTE
    }
    if (!category) state.scheduleAutoTour?.(900)
  }

  function clear() {
    clearTimeout(state.timer)
    clearTimeout(state.loadingTimer)
    state.seq++
    detail.hidden = true
    detailCopy.replaceChildren()
    results.replaceChildren()
    setActiveBin("")
  }

  function send(extra = {}) {
    clear()
    const expectedSeq = state.seq
    state.loadingTimer = setTimeout(() => {
      if (state.seq !== expectedSeq || results.childElementCount) return
      const loader = make("div", undefined, "stage-panel search-loading")
      loader.innerHTML = '<span class="loader-dot" aria-hidden="true"></span><span>' + (isHi()?"नियम जाँचे जा रहे हैं…":"Checking sorting rules…") + '</span>'
    }, 140)
    setStateValue("event", { seq: state.seq, ward: state.ward, query: state.query, ...extra })
  }

  function make(tag, text, className, parent = results) {
    const node = document.createElement(tag)
    if (text !== undefined) node.textContent = text
    if (className) node.className = className
    parent.append(node)
    return node
  }

  function action(label, handler, type = "option", parent = results) {
    const button = make("button", label, type, parent)
    button.type = "button"
    button.onclick = handler
    return button
  }

  const t = (key, fallback) => (typeof window.bcT === "function" ? window.bcT(key, fallback) : fallback)

  function activateWard48() {
    state.ward = "48"
    find("#wards").hidden = true
    find("#search").hidden = false
    const aside = find("#search aside")
    if (aside) aside.hidden = false
    intro.textContent = t("hero.intro", introCopy)
    const wardBtn = find("#ward-48")
    if (wardBtn) wardBtn.setAttribute("aria-pressed", "true")
  }

  function showOtherWard() {
    clear()
    state.ward = ""
    input.value = state.query = ""
    find("#wards").hidden = false
    find("#search").hidden = true
    const wardBtn = find("#ward-48")
    if (wardBtn) wardBtn.setAttribute("aria-pressed", "false")
    intro.textContent = t("res.other_ward_msg", "Please check with your local waste collector.")
  }

  const heroClear = find("#hero-search-clear")
  function syncHeroClear() {
    if (heroClear) heroClear.hidden = !input.value.trim()
  }

  function search(query) {
    if (state.ward !== "48") return
    input.value = query
    state.query = query
    syncHeroClear()
    if (query.trim().length >= 2) send()
    else input.focus()
  }

  function appendHandoverBox(parent, noteText, portalUrl) {
    const handover = make("div", undefined, "handover-note", parent)
    make("strong", t("res.handover", "Local handover"), undefined, handover)
    handover.append(isHi()?t("res.handover_default"):(noteText||"Pickup times are unverified.").replace(/Ward 48 /gi,""))
    if (portalUrl) {
      const link = make("a", t("res.bmc_portal", "Check BMC Citizen Portal ↗"), undefined, handover)
      link.href = portalUrl
      link.target = "_blank"
      link.rel = "noopener noreferrer"
    }
    return handover
  }

  function unknown(reason, guidance) {
    setActiveBin("Unknown")
    const card = make("div", undefined, "result-card")
    card.dataset.stream = "unknown"

    const row = make("div", undefined, "stream-row", card)
    const badges = make("div", undefined, "stream-badges", row)
    make("span", isHi()?"अनिश्चित":"Unknown", "stream-badge", badges)
    const kindLabel = UNKNOWN_TAGS[guidance?.kind] || "Needs confirmation"
    make("span", isHi()?"पुष्टि आवश्यक":kindLabel, "bin-pill", badges)

    make("p", isHi()?"सही श्रेणी की पुष्टि नहीं हुई":guidance?.headline || "Rule could not be verified", "result-item", card)
    make(
      "p",
      isHi()?"चीज़ को अलग रखें। उसकी सामग्री और स्थिति बताकर स्थानीय सफ़ाईकर्मी से पूछें।":guidance?.explanation || reason || "Try a more specific item name or check with your local waste collector before disposing.",
      "guidance-note",
      card
    )
    if (guidance?.safety_note) {
      make("p", isHi()?"पुष्टि होने तक दूसरे कचरे में न मिलाएँ।":guidance.safety_note, "avoid-note", card)
    }

    appendHandoverBox(card, guidance?.handover_note, guidance?.bmc_portal_url)

    const foot = make("div", undefined, "result-foot", card)
    action(t("res.search_again", "Search again"), () => { clear(); search(""); find("#search").scrollIntoView({block:"center"}) }, "reset-btn", foot)
    const flagLink = make("a", t("res.flag_missing", "Flag missing item →"), "result-secondary-link", foot)
    flagLink.href = "/schemes?issue=missing-item#report"
    flagLink.textContent = isHi() ? "नई वस्तु जोड़ने का अनुरोध →" : "Request a new item →"
    flagLink.target = "_self"

    window.bcToast?.(isHi()?"नियम नहीं मिला। स्थानीय सफ़ाईकर्मी से पूछें।":"No verified rule matched. Check with your local collector.", {
      type: "warning",
      title: isHi()?"पहले जाँचें":"Verify first",
      duration: 3600
    })

    if (typeof bcAnimateSwap === "function") bcAnimateSwap(card, { y: 14, duration: 0.44 })
  }

  function showAnswer(card) {
    const category = data.category
    const current = catalog.find(row => row.id === data.id)
    const related = catalog.filter(row => row.category === category && row.id !== data.id)
    related.sort((a,b)=>Number(b.group===current?.group)-Number(a.group===current?.group))
    detail.hidden = false
    detail.dataset.stream = STREAM_KEYS[category]
    detailCopy.replaceChildren(card)
    find(".answer-speech").textContent = CLOUD_LINES[category][isHi()?"hi":"en"]
    const artwork = {Wet:"green",Dry:"blue",Sanitary:"red","Special care":"black"}
    find(".answer-model img").src = "/app/static/bins/"+artwork[category]+".webp"
    state.answerCategory = category
    if (!state.answerStarted) {
      state.answerStarted = true
      modelScene(find(".answer-model canvas"),3.4,4.2,({scene,tools,draw})=>{
        const bins = Object.fromEntries(Object.keys(artwork).map(key=>[key,buildBin(tools,scene,key)]))
        state.redrawAnswer = draw
        return () => {
          const t = bcReducedMotion() ? 0 : performance.now()/1000
          for(const [key,bin] of Object.entries(bins)) {
            bin.root.visible = key === state.answerCategory
            if (!bin.root.visible) continue
            bin.root.position.y = -1.34 + Math.abs(Math.sin(t*2))*.10
            bin.body.rotation.y = -.22 + .37*Math.sin(t*1.4)
            bin.body.rotation.z = .035*Math.sin(t*2)
            bin.lid.rotation.x = -.48 - .29*Math.sin(t*6)
          }
          return !bcReducedMotion() && !detail.hidden
        }
      })
    }
    state.redrawAnswer?.()
    if (related.length) {
      const nav = make("div",undefined,"answer-next",card)
      make("strong",isHi()?"अगली वस्तु जाँचें":"Check another item",undefined,nav)
      for (const row of related.slice(0,3)) {
        action((isHi()?row.hi:row.item)+" →",()=>{
          search(row.item)
          input.focus({preventScroll:true})
          find("#search").scrollIntoView({block:"center"})
        },"next-item",nav)
      }
    }
    if (state.answerId !== data.id || !state.translating) {
      detail.focus({preventScroll:true})
      detail.scrollIntoView({block:"start",behavior:"instant"})
    }
    state.answerId = data.id
  }

  function askCondition(prompt) {
    state.prompt = prompt
    setActiveBin("")
    const card = make("div", undefined, "clarify-card condition-check")
    const header = make("div", undefined, "stage-header", card)
    make("span", t("res.cond_pill", "Condition check · Verify before sorting"), "stage-pill", header)
    action(t("res.clear", "Clear"), () => { clear(); search("") }, "stage-clear", header)
    const hindi = {
      "BC-W074": ["क्या डिब्बा साफ़, सूखा और बिना कोटिंग का है?", "हाँ, तेल या खाना नहीं लगा है", "नहीं, दाग या कोटिंग है"],
      "BC-W138": ["क्या यह खराब हो चुका घुमावदार CFL बल्ब है?", "हाँ, घुमावदार CFL है", "नहीं, दूसरे तरह का है"],
      "BC-W110": ["क्या पेय की काँच की बोतल साफ़, खाली और साबुत है?", "हाँ, तीनों बातें सही हैं", "नहीं"],
      "BC-W153": ["क्या यह घर में इस्तेमाल होने वाला टूटा पारा थर्मामीटर है?", "हाँ, पारा वाला है और टूट गया है", "नहीं, डिजिटल है या पता नहीं"],
      "BC-W157": ["क्या यह घर में इस्तेमाल हुई सिरिंज है जिसमें सुई नहीं लगी है?", "हाँ, सुई नहीं लगी है", "नहीं, सुई लगी है"],
      "BC-W156": ["क्या यह घर में इस्तेमाल हुई इंसुलिन सिरिंज है जिसमें सुई लगी है?", "हाँ, सुई लगी इंसुलिन सिरिंज है", "नहीं"]
    }[prompt.id]
    const translated = page.closest(".shell").dataset.lang === "hi" && hindi
    const [question, yes, no] = translated || [prompt.question, prompt.yes, prompt.no]
    make("h2", question, undefined, card)
    const choices = make("div", undefined, "clarify-actions", card)
    for (const [answer, label] of [["yes", yes], ["no", no], ["unsure", t("res.not_sure", "I’m not sure")]]) {
      action(label, () => send({
        answer, id: prompt.id, confirmed: answer === "yes"
      }), "option", choices).dataset.answer = answer
    }
    if (typeof bcAnimateSwap === "function") bcAnimateSwap(card, { y: 14, duration: 0.42 })
  }

  function clarify(match) {
    clear()
    const card = make("div", undefined, "clarify-card")
    const header = make("div", undefined, "stage-header", card)
    make("span", t("res.step2", "Step 2 of 2 · Confirm item"), "stage-pill", header)
    action(t("res.clear", "Clear"), () => { clear(); search("") }, "stage-clear", header)
    make("h2", t("res.confirm_q", "Does this describe your item?"), undefined, card)
    make("p", isHi()?itemNames.get(match.id):match.item, undefined, card)
    const actions = make("div", undefined, "clarify-actions", card)
    action(t("res.yes_show", "Yes, show guidance"), () => send({ id: match.id, confirmed: true }), "primary", actions).focus()
    action(t("res.not_sure", "I’m not sure"), () => { clear(); unknown() }, "option", actions)
    if (typeof bcAnimateSwap === "function") bcAnimateSwap(card, { y: 14, duration: 0.42 })
  }

  if (!state.ready) {
    state.ready = true
    setupSections(parentElement)
    setupHomeCivic(parentElement)
    activateWard48()

    const signal = page.closest(".shell")?.listeners?.signal
    const angles = [-.33, -.2, .22, .34]
    const swayOffsets = [0, 0, 0, 0]
    const reveal = [0, 0, 0, 0]
    state.selected = ""
    let speaker = -1
    let listener = -1
    let spinner = -1
    let autoStepTimer = 0
    let tourStep = 0
    let banterPaused = false
    let speakStartedAt = 0
    let speechDuration = 0
    const shellNode = page.closest(".shell")
    const cloud = find("#bin-cloud")
    const cloudTag = cloud.querySelector(".bin-cloud-tag")
    const cloudText = cloud.querySelector(".bin-cloud-text")
    const replay = find("#hero-replay")
    const motion = find("#hero-motion")
    const toggleBanterBtn = find("#hero-toggle-banter")
    const labels = binTiles.map(tile => tile.querySelector(".bin-lbl-text"))
    const strings = JSON.parse(find("#i18n-data").textContent).strings
    let lang = shellNode.dataset.lang || "en"

    function updateCopy() {
      const hindi=lang==="hi"
      const radar=["छिलके और चाय","पका खाना","कागज़ और गत्ता","प्लास्टिक","काँच और धातु","सैनिटरी","बैटरी और बल्ब","दवा और रसायन"]
      page.querySelectorAll(".radar-lbl").forEach((el,i)=>{
        const sub=el.querySelector("tspan")
        el.dataset.en ||= el.firstChild.textContent
        sub.dataset.en ||= sub.textContent
        el.firstChild.textContent=hindi?radar[i]:el.dataset.en
        sub.textContent=hindi?sub.dataset.en.replace("rules","नियम").replace("terms","शब्द"):sub.dataset.en
      })
      page.querySelectorAll(".cap-go").forEach(el=>el.textContent=hindi?"खोलें →":"Open →")
      const note=find(".search-hand-note")
      if(note)note.firstChild.textContent=hindi?"अंग्रेज़ी · हिंदी · हिंग्लिश":"EN · हिंदी · Hinglish"
      const credit=find(".van-caution")
      if(credit){
        credit.firstChild.textContent=hindi?"गाड़ी का आधार ":"Vehicle reference "
        credit.querySelector("a").textContent=hindi?"दैनिक भास्कर की तस्वीर ↗":"Dainik Bhaskar photo ↗"
        credit.lastChild.textContent=hindi?"। गाड़ी और समय की स्थानीय पुष्टि करें।":". Check collection times locally."
      }
      labels.forEach((label, i) => {
        label.textContent = label.dataset[lang]
        binTiles[i].setAttribute("aria-label", lang === "hi" ? label.textContent : label.textContent + " bin")
      })
      parentElement.querySelectorAll(".quick .sticker-lbl").forEach(lbl => {
        if (lbl.dataset[lang]) lbl.textContent = lbl.dataset[lang]
      })
      if (motion) {
        motion.hidden = !bcDeviceMotion.matches
        motion.setAttribute("aria-pressed", String(bcFullMotion))
        motion.textContent = strings[lang][bcFullMotion ? "hero.motion_on" : "hero.motion_off"] || (bcFullMotion ? "Full motion: ON" : "Full motion: OFF")
      }
      const key = banterPaused ? "hero.banter_off" : "hero.banter_on"
      if (toggleBanterBtn) toggleBanterBtn.querySelector(".banter-lbl").textContent = strings[lang][key]
      if (speaker !== -1) {
        cloudTag.textContent = labels[speaker].textContent
        const lines = state.selected ? CLOUD_LINES : CHAT_LINES
        const words = lines[binTiles[speaker].dataset.bin][lang].split(" ")
        // Reserve the final line breaks from the start, including Hindi vowel marks.
        speechDuration = words.length * 0.18
        speakStartedAt = performance.now()
        cloudText.replaceChildren()
        words.forEach((word, index) => {
          const part = document.createElement("span")
          part.textContent = word
          cloudText.append(part, " ")
          part.animate([{ opacity: 0 }, { opacity: 1 }], {
            delay: index * 180, duration: 130, fill: "backwards"
          })
        })
      }
      if (state.selected) {
        stageNote.textContent = banterPaused
          ? CLOUD_LINES[state.selected][lang]
          : strings[lang]["hero.stage_note"]
      }
    }
    shellNode.addEventListener("bc-lang-change", event => {
      lang = event.detail.lang
      updateCopy()
      if(state.ward!=="48") intro.textContent=t("res.other_ward_msg")
      if(state.refreshResult && (!detail.hidden || results.querySelector(".result-card,.stage-panel"))) {
        state.translating = true
        state.refreshResult()
        state.translating = false
      }
      if (state.prompt && results.querySelector(".condition-check")) {
        results.replaceChildren()
        askCondition(state.prompt)
      }
    }, { signal })
    updateCopy()

    function stopAutoTour() {
      clearTimeout(autoStepTimer)
      cloud.dataset.visible = "false"
      cloud.setAttribute("aria-hidden", "true")
      if (speaker !== -1) {
        delete binTiles[speaker].dataset.auto
        binTiles[speaker].removeAttribute("aria-describedby")
      }
      speaker = listener = spinner = -1
      swayOffsets.fill(0)
      state.drawBins?.()
    }

    function speak(index) {
      stopAutoTour()
      if (banterPaused || signal.aborted) return
      speaker = index
      const tile = binTiles[index]
      tile.dataset.auto = "true"
      cloud.dataset.stream = tile.dataset.bin
      cloud.style.setProperty("--column", index)
      cloud.style.setProperty("--lift", [0, 8, 4, 10][index] + "px")
      cloud.dataset.tail = index < 2 ? "left" : "right"
      cloud.dataset.manual = String(Boolean(state.selected))
      cloud.setAttribute("aria-hidden", String(!state.selected))
      updateCopy()
      cloud.dataset.visible = "true"
      if (state.selected) tile.setAttribute("aria-describedby", cloud.id)
      if (!state.selected) {
        listener = [1, 0, 3, 2][index]
        spinner = (index + 2) % 4
        swayOffsets[index] = Math.sign(listener - index) * 0.24
        swayOffsets[listener] = -swayOffsets[index]
      }
      state.drawBins?.()
      autoStepTimer = setTimeout(() => {
        stopAutoTour()
        if (!state.selected) scheduleAutoTour(900)
      }, state.selected ? 6000 : 4800)
    }

    function scheduleAutoTour(delay) {
      if (banterPaused || signal.aborted || !introDone || state.selected || stage.dataset.active) return
      clearTimeout(autoStepTimer)
      autoStepTimer = setTimeout(() => speak(tourStep++ % binTiles.length), delay)
    }

    toggleBanterBtn.onclick = () => {
      banterPaused = !banterPaused
      toggleBanterBtn.setAttribute("aria-pressed", String(!banterPaused))
      stopAutoTour()
      updateCopy()
      if (banterPaused) return
      // Turning chat on explicitly releases a pinned search result or manual bin.
      // Its answer card remains independent of the hero.
      const pinned = state.selected || stage.dataset.active
      const start = binTiles.findIndex(tile => tile.dataset.bin === pinned)
      state.selected = ""
      stage.dataset.active = ""
      syncBinAria()
      stageNote.textContent = strings[lang]["hero.stage_note"]
      if (start >= 0) tourStep = start
      if (introDone) speak(tourStep++ % binTiles.length)
    }

    let heroVan3d = null
    let vanDriveActive = false
    let vanStartAt = 0, hiddenAt = 0
    document.addEventListener("visibilitychange", () => {
      if (!vanDriveActive) return
      if (document.hidden) hiddenAt = performance.now()
      else if (hiddenAt) {
        vanStartAt += performance.now() - hiddenAt
        hiddenAt = 0
      }
    }, {signal})
    const VAN_DURATION_MS = 4900
    let introDone = false

    function finishIntro() {
      if (introDone) return
      introDone = true
      vanDriveActive = false
      stage.dataset.intro = "complete"
      if (heroVan3d) heroVan3d.visible = false
      for (let i = 0; i < 4; i++) {
        reveal[i] = 1
        const label = binTiles[i].querySelector("span")
        if (label) label.style.opacity = ""
      }
      state.drawBins?.()
    }

    state.stopAutoTour = stopAutoTour
    state.scheduleAutoTour = scheduleAutoTour
    state.finishIntro = finishIntro

    const dropAt = [0, 0, 0, 0]
    function startDrive() {
      if (signal.aborted || !heroVan3d) return
      stopAutoTour()
      state.selected = ""
      stage.dataset.active = ""
      syncBinAria()
      stageNote.textContent = strings[lang]["hero.stage_note"]
      introDone = false
      tourStep = 0
      dropAt.fill(0)
      reveal.fill(0)
      labels.forEach(label => { label.parentElement.style.opacity = "0" })
      vanStartAt = performance.now()
      hiddenAt = document.hidden ? vanStartAt : 0
      stage.dataset.intro = "driving"
      vanDriveActive = true
      state.drawBins?.()
    }
    if (replay) replay.onclick = startDrive
    if (motion) {
      motion.onclick = () => {
        bcSetFullMotion(shellNode, !bcFullMotion)
        updateCopy()
        if (bcFullMotion) startDrive()
        else if (vanDriveActive) {
          finishIntro()
          scheduleAutoTour(550)
        }
      }
    }
    bcDeviceMotion.addEventListener("change", updateCopy, {signal})

    const canvasEl = find(".bin-shelf canvas")
    shellNode.heroReady = modelScene(canvasEl, 0, 4.55, ({T, scene, camera, tools, draw}) => {
      state.drawBins = draw
      const binWorldX = binTiles.map(() => 0)
      const bins = binTiles.map((tile, i) => {
        const bin = buildBin(tools, scene, tile.dataset.bin)
        bin.root.position.set(binWorldX[i], -1.62, 0)
        bin.lid.rotation.x = 0
        bin.root.visible = false
        // Isolate paint so dimming a bin never recolours shared vehicle parts.
        const paints = new Map()
        const base = new T.Color(binPaint[tile.dataset.bin])
        bin.body.traverse(mesh => {
          const material = mesh.material
          if (!material?.color?.equals(base)) return
          if (material.vertexColors && !mesh.geometry.userData.highlighted) {
            // A soft vertical highlight follows the curved shell as it turns.
            const geometry = mesh.geometry
            const { position, color } = geometry.attributes
            for (let j = 0; j < position.count; j++) {
              const strength = 1 + 0.13 * Math.exp(-((position.getX(j) + 0.38) ** 2) / 0.12)
              const tint = color.getX(j) * strength
              color.setXYZ(j, tint, tint, tint)
            }
            geometry.userData.highlighted = true
          }
          if (!paints.has(material)) {
            const paint = material.clone()
            paint.specular.setHex(0x424242)
            paint.shininess = 24
            paints.set(material, paint)
          }
          mesh.material = paints.get(material)
        })
        return { ...bin, paints: [...paints.values()], base, focus: 0, dim: 0 }
      })
      const muted = new T.Color("#68686b")
      let vanHalfWidth = 0
      let wheels = []
      if (typeof buildBhopalVan === "function") {
        const vehicle = buildBhopalVan({ T, scene, tools })
        heroVan3d = vehicle.van
        wheels = vehicle.wheels
        heroVan3d.scale.setScalar(0.56)
        heroVan3d.rotation.y = Math.PI
        heroVan3d.position.set(0, -1.12, 2)
        const bounds = new T.Box3().setFromObject(heroVan3d)
        vanHalfWidth = Math.max(-bounds.min.x, bounds.max.x)
        heroVan3d.visible = false
      }

      // Read layout after the shared camera has adjusted to a resize.
      let columnsDirty = true
      const colObs = new ResizeObserver(() => { columnsDirty = true; draw() })
      colObs.observe(canvasEl)
      colObs.observe(stage)
      signal.addEventListener("abort", () => colObs.disconnect(), { once: true })

      const dropDuration = 520

      function driveVan(timestamp) {
        // Keep real-time speed on slow GPUs. Only hidden tabs pause the clock.
        const now = Math.max(0, (hiddenAt || timestamp) - vanStartAt)
        const progress = Math.min(1, now / VAN_DURATION_MS)
        const start = camera.right + vanHalfWidth * 0.72
        const distance = (start - camera.left + vanHalfWidth) * progress
        const vanX = start - distance
        heroVan3d.visible = true
        heroVan3d.position.x = vanX
        heroVan3d.position.y = -1.12 + Math.sin(distance * 3) * 0.025
        heroVan3d.rotation.z = Math.sin(distance * 2) * 0.008
        for (const { hub, side } of wheels) {
          hub.rotation.z = -side * distance / (0.675 * heroVan3d.scale.x)
        }

        // Release each bin at the tailgate, then let it land and settle on its wheels.
        for (let i = bins.length - 1; i >= 0; i--) {
          if (!dropAt[i] && vanX + vanHalfWidth <= binWorldX[i] + 0.85) {
            dropAt[i] = now
          }
          if (!dropAt[i]) continue
          const u = Math.min(1, (now - dropAt[i]) / dropDuration)
          const fall = Math.min(1, u / 0.58)
          const rebound = (u - 0.58) / 0.42
          const height = u < 0.58 ? 0.64 * (1 - fall * fall) : 0.105 * Math.sin(rebound * Math.PI)
          bins[i].root.position.y = -1.62 + height
          reveal[i] = 0.76 + 0.24 * (1 - (1 - fall) ** 3)
          labels[i].parentElement.style.opacity = String(Math.min(1, u * 1.8))
        }
        if (progress === 1 && dropAt[0] && now - dropAt[0] >= dropDuration) {
          finishIntro()
          scheduleAutoTour(380)
        }
      }

      return blend => {
        let moving = false
        const now = performance.now()
        if (columnsDirty) {
          const rect = canvasEl.getBoundingClientRect()
          if (!rect.width) return false
          binTiles.forEach((tile, i) => {
            const box = tile.getBoundingClientRect()
            const ratio = (box.left + box.width / 2 - rect.left) / rect.width
            binWorldX[i] = camera.left + ratio * (camera.right - camera.left)
            bins[i].root.position.x = binWorldX[i]
          })
          columnsDirty = false
        }

        if (vanDriveActive) {
          driveVan(now)
          moving = true
        }

        const t = (now - speakStartedAt) / 1000
        const talkingNow = introDone && !stage.dataset.active && speaker !== -1 && !banterPaused
        bins.forEach((bin, i) => {
          const { root, lid, body } = bin
          const name = binTiles[i].dataset.bin
          const chosen = stage.dataset.active === name
          const manuallyOpen = state.selected === name
          const isSpeaker = talkingNow && speaker === i
          const isListener = talkingNow && listener === i
          const isSpinner = talkingNow && spinner === i

          let targetLid = chosen ? -1.02 : manuallyOpen ? -0.92 : 0
          let targetYaw = angles[i] + swayOffsets[i]
          let targetTilt = 0
          let talkBounce = 0

          if (isSpeaker) {
            const speaking = t < speechDuration
            const syllable = Math.sin(Math.PI * t / 0.18) ** 2
            targetLid = speaking ? -0.42 - 0.48 * syllable : -0.58 + Math.sin(t * 4) * 0.05
            targetYaw = angles[i] + swayOffsets[i] + Math.sin(t * 2.4) * 0.23
            targetTilt = Math.sin(t * 2.0) * 0.038
            talkBounce = Math.abs(Math.sin(t * 3.4)) * 0.08
            moving = true
          } else if (isListener) {
            // Conversation partner actively turns toward speaker, peeks lid & nods happily in response!
            const reactPulse = Math.max(0, Math.sin(t * 2.4 - 0.8))
            targetLid = -0.18 * reactPulse
            targetYaw = angles[i] + swayOffsets[i] + Math.sin(t * 1.6) * 0.1
            targetTilt = Math.sign(speaker - i) * 0.045 + Math.sin(t * 2.6) * 0.024
            talkBounce = reactPulse * 0.045
            moving = true
          } else if (isSpinner) {
            // 3rd bystander bin performs a smooth playful 360° spin in place mid-conversation!
            const spinProgress = Math.max(0, Math.min(1, (t - 1.0) / 1.55))
            const easedSpin = spinProgress < 0.5
              ? 2 * spinProgress * spinProgress
              : 1 - Math.pow(-2 * spinProgress + 2, 2) / 2
            targetYaw = angles[i] + easedSpin * Math.PI * 2
            talkBounce = Math.sin(spinProgress * Math.PI) * 0.08
            targetTilt = Math.sin(spinProgress * Math.PI) * 0.05
            moving = true
          } else if (introDone && !bcReducedMotion()) {
            const phase = now * 0.00125 + i * 1.7
            targetYaw += Math.sin(phase) * 0.055
            targetTilt = Math.cos(phase) * 0.012
            talkBounce = (1 + Math.sin(phase)) * 0.014
            moving = true
          }

          moving = approach(bin, "focus", manuallyOpen ? 1 : 0, blend) || moving
          moving = approach(bin, "dim", state.selected && !manuallyOpen ? 1 : 0, blend) || moving
          for (const paint of bin.paints) paint.color.copy(bin.base).lerp(muted, bin.dim)
          root.visible = reveal[i] > 0
          root.scale.setScalar(reveal[i] * (1 + bin.focus * 0.075))
          root.position.z = bin.focus * 0.34
          const targetY = -1.62 + talkBounce
          if (introDone) moving = approach(root.position, "y", targetY, blend) || moving
          // Return by the shortest path when a tap interrupts a spin.
          targetYaw -= Math.round((targetYaw - body.rotation.y) / (2 * Math.PI)) * 2 * Math.PI
          moving = approach(body.rotation, "y", targetYaw, blend) || moving
          moving = approach(body.rotation, "z", targetTilt, blend) || moving
          const lidBlend = isSpeaker ? 1 - (1 - blend) ** 2 : blend
          moving = approach(lid.rotation, "x", targetLid, lidBlend) || moving
        })
        return moving
      }
    }).then(draw => {
      if (signal.aborted) return
      if (replay) replay.hidden = !draw || !heroVan3d
      if (introDone) return
      if (!draw || !heroVan3d || bcReducedMotion()) {
        finishIntro()
        if (!draw && !stage.dataset.active) stageNote.textContent = strings[lang]["hero.stage_note"]
        scheduleAutoTour(550)
        return
      }
      labels.forEach(label => { label.parentElement.style.opacity = "0" })
      shellNode.revealed.then(() => {
        if (!introDone) startDrive()
      })
    })

    // A stalled Three.js import must leave usable bins, never a frozen progress
    // indicator. A late renderer can take over without replaying the entrance.
    shellNode.revealed.then(() => {
      if (signal.aborted || introDone || heroVan3d) return
      canvasEl.parentElement.classList.add("model-unavailable")
      finishIntro()
      scheduleAutoTour(550)
    })

    binTiles.forEach((tile, i) => {
      const name = tile.dataset.bin
      turnModel(tile, delta => {
        finishIntro()
        stopAutoTour()
        angles[i] += delta
        state.drawBins?.()
        scheduleAutoTour(2400)
      }, () => {
        finishIntro()
        stopAutoTour()
        const wasOpen = tile.getAttribute("aria-pressed") === "true"
        stage.dataset.active = ""
        state.selected = wasOpen ? "" : name
        syncBinAria()
        updateCopy()
        if (state.selected) speak(i)
        else {
          stageNote.textContent = strings[lang]["hero.stage_note"]
          scheduleAutoTour(1100)
        }
        state.drawBins?.()
      })
    })

    signal?.addEventListener("abort", () => {
      stopAutoTour()
      finishIntro()
    }, { once: true })

    shellNode.addEventListener("bc-locality-change", event => {
      if (event.detail?.covered) {
        activateWard48()
        input.focus()
      } else {
        showOtherWard()
      }
    }, { signal })
    const selectedLocality = shellNode.querySelector("#locality-select")?.value
    if (BHOPAL_LOCALITIES[selectedLocality]?.ward === "other") showOtherWard()
    const otherBtn = find("#other")
    if (otherBtn) otherBtn.onclick = () => {
      shellNode.bcSetLocality?.("other")
      showOtherWard()
    }
    const confirmBtn = find("#confirm")
    if (confirmBtn) {
      confirmBtn.onclick = () => {
        shellNode.bcSetLocality?.("arera-48")
        activateWard48()
        input.focus()
      }
    }
    document.addEventListener("pointerdown", event => {
      if (results.childElementCount && !event.composedPath().includes(find(".search-wrap"))) {
        clear()
      }
    }, { signal })
    find("#search").addEventListener("keydown", event => {
      const options = Array.from(results.querySelectorAll(".option-list button"))
      if (event.key==="Escape") { clear(); input.focus(); return }
      if (!options.length || !["ArrowDown","ArrowUp"].includes(event.key)) return
      event.preventDefault()
      const index = options.indexOf(event.target)
      options[event.key==="ArrowDown" ? (index+1)%options.length : (index<=0?options.length:index)-1].focus()
    })
    if (heroClear) {
      heroClear.onclick = () => {
        clear()
        input.value = ""
        state.query = ""
        syncHeroClear()
        input.focus()
      }
    }
    input.oninput = () => {
      clear()
      state.query = input.value
      syncHeroClear()
      if (state.query.trim().length >= 2) state.timer = setTimeout(() => send(), 220)
    }
    find("#search form").onsubmit = event => {
      event.preventDefault()
      if (input.value.trim().length < 2) {
        clear()
        const panel = make("div", undefined, "stage-panel")
        make("p", lang === "hi" ? "खोजने के लिए कम से कम दो अक्षर लिखें।" : "Enter at least two characters to search.", "result-heading", panel)
        input.focus()
        return
      }
      search(input.value)
    }
    const quick = find(".quick")
    const alternatives = [
      ["Orange peel","संतरे का छिलका"],["Newspaper","अख़बार"],["Baby diaper","बच्चे का डायपर"],
      ["AA battery","एए बैटरी"],["Leftover rice","बचा चावल"],["Glass bottle","काँच की बोतल"]
    ]
    let visit=0
    try {
      visit=Number(sessionStorage.getItem("bc.quick")||0)
      sessionStorage.setItem("bc.quick",String(visit+1))
    } catch {}
    for (const [i,sticker] of QUICK_STICKERS.entries()) {
      const item=(visit+i)%2 ? {name:alternatives[i][0],hi:alternatives[i][1],svg:""} : sticker
      const button = document.createElement("button")
      button.type = "button"
      const lbl = lang === "hi" ? item.hi : item.name
      button.innerHTML = `<span class="sticker-ico" aria-hidden="true">${item.svg||"✦"}</span><span class="sticker-lbl" data-en="${item.name}" data-hi="${item.hi}">${lbl}</span>`
      button.onclick = () => { search(item.name); input.focus() }
      quick.append(button)
    }
  }

  if (data?.seq !== state.seq || data.coverage !== "confirmed") return
  state.refreshResult=()=>renderPage({parentElement,data,setStateValue})
  clearTimeout(state.loadingTimer)
  results.replaceChildren()
  if (data.category) {
    const g = data.guidance || {}
    setActiveBin(data.category)
    const card = make("div", undefined, "result-card")
    card.dataset.stream = STREAM_KEYS[data.category] || "unknown"

    const row = make("div", undefined, "stream-row", card)
    const badges = make("div", undefined, "stream-badges", row)
    make("span", isHi()?hindiBins[data.category]:data.category, "stream-badge", badges)
    if (g.bin_label) make("span", isHi()?colors[data.category]:g.bin_label, "bin-pill", badges)
    if (data.id || g.rule_id) make("span", data.id || g.rule_id, "rule-code", row)

    make("p", isHi()?itemNames.get(data.id||g.rule_id):data.item, "result-item", card)
    if (g.legal_basis) make("p", isHi()?"नियम ("+g.legal_basis+")":g.legal_basis, "legal-basis", card)

    const grid = make("div", undefined, "answer-grid", card)

    const prepBox = make("div", undefined, "prep-box", grid)
    make("h3", t("res.prep", "How to prepare"), undefined, prepBox)
    if (Array.isArray(g.prep_steps) && g.prep_steps.length) {
      const ul = make("ul", undefined, "prep-list", prepBox)
      for (const step of g.prep_steps) make("li", localStep(step), undefined, ul)
    } else if (STREAM_INFO[data.category]) {
      make("p", STREAM_INFO[data.category], "guidance-note", prepBox)
    }
    if (g.do_not) make("p", localStep(g.do_not), "avoid-note", prepBox)

    const metaCol = make("div", undefined, "meta-col", grid)
    appendHandoverBox(metaCol, g.handover_note, g.bmc_portal_url)
    if (Array.isArray(data.sources) && data.sources.length) {
      const links = make("div", undefined, "source-links", metaCol)
      data.sources.forEach((url, index) => {
        const link = make("a", index ? t("res.battery_src", "Battery rules ↗") : t("res.official_src", "Official source ↗"), undefined, links)
        link.href = url
        link.target = "_blank"
        link.rel = "noopener noreferrer"
      })
    }

    const foot = make("div", undefined, "result-foot", card)
    action(t("res.search_again", "Search again"), () => { clear(); search(""); find("#search").scrollIntoView({block:"center"}) }, "reset-btn", foot)
    const studioLink = make("a", isHi()?"डिब्बा स्टूडियो में देखें →":`Open ${data.category} bin studio →`, "result-secondary-link", foot)
    studioLink.href = "/bins?stream=" + encodeURIComponent(data.category) + "&q=" + encodeURIComponent(data.item || "")
    studioLink.target = "_self"

    if (!state.translating && (data.category === "Special care" || data.category === "Sanitary")) {
      window.bcToast?.(
        isHi()?localStep(g.do_not):data.category === "Special care"
          ? "Domestic hazardous item — keep dry and completely separate from kitchen bins."
          : "Wrap securely in paper before placing in the Red Sanitary bin.",
        { type: "error", title: isHi()?"सावधानी":`${data.category} safety reminder`, duration: 3800 }
      )
    }

    showAnswer(card)
  } else if (state.query.trim()) {
    if (data.prompt) askCondition(data.prompt)
    else if (!data.matches.length) unknown(data.reason, data.guidance)
    else {
      setActiveBin("")
      const panel = make("div", undefined, "stage-panel")
      const header = make("div", undefined, "stage-header", panel)
      make("span", t("res.step1", "Step 1 of 2 · Choose match"), "stage-pill", header)
      action(t("res.clear", "Clear"), () => { clear(); search("") }, "stage-clear", header)
      panel.classList.add("suggestion-menu")
      const list = make("div", undefined, "option-list", panel)
      for (const match of data.matches) action(isHi()?itemNames.get(match.id):match.item, () => clarify(match), "option", list)
      if (typeof bcAnimateSwap === "function") {
        bcAnimateSwap(panel, { y: 12, duration: 0.36 })
        bcAnimateSwap(list.querySelectorAll(".option"), { y: 8, duration: 0.34, stagger: 0.05 })
      }
    }
  } else {
    setActiveBin("")
  }
}
