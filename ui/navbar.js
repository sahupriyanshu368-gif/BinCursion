const binTranslations = {groupsHi: {
    "All":"सभी","Tea, coffee & flowers":"चाय, कॉफ़ी और फूल","Fruit & vegetable peels":"फल और सब्ज़ियों के छिलके",
    "Cooked leftovers & kitchen":"बचा खाना और रसोई","Paper & cardboard":"कागज़ और गत्ता","Glass & metal":"काँच और धातु",
    "Plastics & packaging":"प्लास्टिक और पैकेट","Diapers":"डायपर","Menstrual & hygiene":"मासिक धर्म और साफ़-सफ़ाई",
    "Batteries":"बैटरियाँ","Bulbs & tubes":"बल्ब और ट्यूबलाइट","Medicines & household hazards":"दवाएँ और हानिकारक कचरा"
  },
  hindi: {
    Wet:["गीला","छिलके, बचा खाना, चायपत्ती और मुरझाए फूल रखें। पहले पानी निथार लें और पैकेट हटा दें।"],
    Dry:["सूखा","साफ़ सूखे कागज़, गत्ता, खाली बोतलें और साबुत काँच के जार रखें।"],
    Sanitary:["सैनिटरी","इस्तेमाल किए हुए डायपर और पैड अच्छी तरह लपेटकर लाल डिब्बे में रखें।"],
    "Special care":["विशेष देखभाल","पुरानी दवाएँ, बल्ब और बैटरियाँ अलग रखें। इन्हें अधिकृत संग्रहकर्ता को दें।"]
  }
}

function rankingLabel(row, hi) {
  const localized={...row}
  if(localized.tier.includes("Ward 48"))localized.tier="State capital"
  for(const key of ["metric_a","metric_b"]) {
    if(localized[key]==="W48"){
      localized[key]="MP"
      localized[key+"_lbl"]="State"
    }
  }
  if(!hi)return localized
  const words={
    "Bhopal":"भोपाल","Greater Hyderabad":"ग्रेटर हैदराबाद","Indore":"इंदौर","Ahmedabad":"अहमदाबाद","New Delhi (NDMC)":"नई दिल्ली","Noida":"नोएडा","Ahmedabad · Sanand":"अहमदाबाद · साणंद","Greater Visakhapatnam":"ग्रेटर विशाखापत्तनम","Lucknow":"लखनऊ","Jabalpur":"जबलपुर","Indore · Depalpur":"इंदौर · देपालपुर","Pune":"पुणे","Vijayawada":"विजयवाड़ा","Surat":"सूरत","Tirupati":"तिरुपति","Ujjain":"उज्जैन","Navi Mumbai":"नवी मुंबई",
    "Telangana":"तेलंगाना","Madhya Pradesh":"मध्य प्रदेश","Uttar Pradesh":"उत्तर प्रदेश","Delhi":"दिल्ली","Gujarat":"गुजरात","Maharashtra":"महाराष्ट्र","Andhra Pradesh":"आंध्र प्रदेश",
    "League":"लीग","Top 10":"शीर्ष 10","Mentor Rank":"मार्गदर्शक स्थान","3L-10L":"3 से 10 लाख","Jodi Tier":"जोड़ी श्रेणी","50k-3L":"50 हज़ार से 3 लाख","National":"राष्ट्रीय","Clean City":"स्वच्छ शहर","League Rank":"लीग स्थान","New Rank":"नया स्थान","10L+ Tier":"10 लाख से ऊपर",
    "Live Rules":"नियम","State":"राज्य","Streak":"लगातार","Capital":"राजधानी","Region":"क्षेत्र","Top Spot":"पहला स्थान","Top Streak":"लगातार शीर्ष","Edition":"संस्करण","Pop Class":"आबादी","Live Pilot":"क्षेत्र",
    "PILOT CITY":"चयनित शहर","MENTOR CITY":"मार्गदर्शक शहर","TOP 10":"शीर्ष 10","JOINT WINNER":"संयुक्त विजेता","NATIONAL TIER":"राष्ट्रीय श्रेणी","TOP 5":"शीर्ष 5","10L+ WINNER":"10 लाख से ऊपर का विजेता","SUPER LEAGUE":"सुपर लीग",
    "Joint #1 (7th consecutive year)":"लगातार सातवीं बार संयुक्त प्रथम","Joint #1 Cleanest City":"संयुक्त प्रथम","Capital Municipal Council":"राजधानी नगर परिषद","State capital":"राज्य की राजधानी","Million-Plus Top Performer":"दस लाख से अधिक आबादी का अग्रणी शहर","TOP":"शीर्ष"
  }
  for(const key of ["state","city","tier","badge","metric_a_lbl","metric_b_lbl","metric_a","metric_b"]){
    const value=localized[key]
    if(typeof value!=="string")continue
    localized[key]=words[value]||value.replace("Super Swachh League","सुपर स्वच्छ लीग").replace("Swachh Shehar Jodi Mentor","स्वच्छ शहर जोड़ी मार्गदर्शक")
      .replace("Swachh Shahar","स्वच्छ शहर").replace("Cleanest State Capital","सबसे स्वच्छ राजधानी")
      .replace("National ","राष्ट्रीय स्थान ").replace(" Cleanest City","").replace(" · Pilot","").replace("10L+","10 लाख से अधिक")
      .replace("50k-3L","50 हज़ार से 3 लाख").replace("3L-10L","3 से 10 लाख").replace("CLEAN CITY","स्वच्छ शहर")
      .replace("WINNER","विजेता").replace("PODIUM","स्थान").replace("PILOT","चयनित").replace(/(\d+)(TH|ST|X)$/,"$1")
  }
  return localized
}

// Coverage codes stay internal. The interface identifies neighbourhoods by name.
function localityName(w, hi) {
  const hindi = {"48":"अरेरा कॉलोनी","51":"शाहपुरा ए और बी","80":"सर्वधर्म ए","82":"दानिश कुंज और सर्वधर्म बी","52":"मिसरोद और रोहित नगर","08":"बैरागढ़"}
  return hi ? hindi[w.ward] : w.name.split(" · ").at(-1)
}

const BHOPAL_LOCALITIES = {
  "arera-48": {
    ward: "48",
    enTitle: "Arera Colony",
    hiTitle: "अरेरा कॉलोनी",
    lat: 23.2167,
    lng: 77.4344,
    mapsQuery: "Arera Colony Bhopal",
  },
  "shahpura-48": {
    ward: "48",
    enTitle: "Shahpura village",
    hiTitle: "शाहपुरा गाँव",
    lat: 23.2041,
    lng: 77.4258,
    mapsQuery: "Shahpura village Bhopal",
  },
  "shahpura-51": {
    ward: "other",
    enTitle: "Shahpura A/B",
    hiTitle: "शाहपुरा ए/बी",
    lat: 23.1966,
    lng: 77.4209,
    mapsQuery: "Shahpura Sector A Bhopal",
  },
  "kolar-80": {
    ward: "other",
    enTitle: "Kolar Road",
    hiTitle: "कोलार रोड",
    lat: 23.1731,
    lng: 77.4178,
    mapsQuery: "Kolar Road Danish Kunj Bhopal",
  },
  "sarvadharm-80": {
    ward: "other",
    enTitle: "Sarvadharm",
    hiTitle: "सर्वधर्म",
    lat: 23.1846,
    lng: 77.4192,
    mapsQuery: "Sarvadharm Colony Kolar Road Bhopal",
  },
  "mpnagar-45": {
    ward: "other",
    enTitle: "MP Nagar",
    hiTitle: "एमपी नगर",
    lat: 23.2324,
    lng: 77.4343,
    mapsQuery: "MP Nagar Zone 1 Bhopal",
  },
  "habibganj-47": {
    ward: "other",
    enTitle: "Habibganj",
    hiTitle: "हबीबगंज",
    lat: 23.2295,
    lng: 77.4385,
    mapsQuery: "Rani Kamlapati Habibganj Bhopal",
  },
  "other": {
    ward: "other",
    enTitle: "Other locality",
    hiTitle: "अन्य इलाका",
    lat: 23.2599,
    lng: 77.4126,
    mapsQuery: "Bhopal Madhya Pradesh",
  },
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const rad = Math.PI / 180
  const dLat = (lat2 - lat1) * rad
  const dLon = (lon2 - lon1) * rad
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function setupBar(shell) {
  const find = selector => shell.querySelector(selector)
  const bar = find(".topbar")
  const menu = find(".menu")
  const signal = new AbortController()
  if (!bar || !menu) return signal

  const currentPath = bcStripBase(window.location.pathname)
  const directMatch = Array.from(shell.querySelectorAll("#links .nav-top-link"))
    .some(link => bcStripBase(link.getAttribute("href")) === currentPath)
  shell.querySelectorAll("#links a[href]").forEach(link => {
    const rawHref = link.getAttribute("href") || "/"
    const href = bcStripBase(rawHref)
    if (href === currentPath && !rawHref.includes("#")) {
      link.setAttribute("aria-current", "page")
      const parentGroup = link.closest(".nav-group")?.querySelector(".nav-drop-btn")
      if (parentGroup && !directMatch) parentGroup.dataset.groupActive = "true"
    } else {
      link.removeAttribute("aria-current")
    }
    const cleanTarget = rawHref.startsWith("/~/+") ? rawHref.slice(4) : rawHref
    if (cleanTarget.startsWith("/#")) {
      link.addEventListener("click", event => {
        const targetId = cleanTarget.slice(2)
        const target = shell.querySelector("#" + targetId)
        if (target && currentPath === "/") {
          event.preventDefault()
          close()
          toggleMenu(false)
          target.scrollIntoView({ behavior: "smooth", block: "start" })
        }
      }, { signal: signal.signal })
    }
  })
  if (BC_BASE) {
    const devPill = find(".dev")
    if (devPill) devPill.hidden = true
  }

  const backTop = find(".back-top")
  if (backTop) {
    backTop.onclick = () => {
      shell.scrollIntoView({ block: "start", behavior: "smooth" })
      find(".topbar .brand")?.focus({ preventScroll: true })
    }
  }

  // Bilingual EN / Hindi UI toggle persisted across all BinCursion routes
  const langBtn = find("#lang-toggle")
  const i18nNode = find("#i18n-data")
  let i18n = null
  if (i18nNode) {
    try { i18n = JSON.parse(i18nNode.textContent) } catch { i18n = null }
  }

  function translateKey(key, fallback = "") {
    const code = shell.dataset.lang === "hi" ? "hi" : "en"
    return i18n?.strings?.[code]?.[key] || i18n?.strings?.en?.[key] || fallback
  }
  shell.bcT = translateKey
  shell.bcLang = () => (shell.dataset.lang === "hi" ? "hi" : "en")
  window.bcT = translateKey
  window.bcLang = shell.bcLang

  // Locality state persisted across routes
  let selectedLoc = "arera-48"
  try {
    const saved = localStorage.getItem("bc_locality")
    if (saved && BHOPAL_LOCALITIES[saved]) selectedLoc = saved
  } catch {}

  function syncLocalityUI() {
    const entry = BHOPAL_LOCALITIES[selectedLoc] || BHOPAL_LOCALITIES["arera-48"]
    const isHi = shell.dataset.lang === "hi"
    const covered = entry.ward === "48"
    const selectEl = find("#locality-select")
    const wardLabel = find("#ward-label")
    const handStatus = find("#loc-hand-status")
    const card = find("#loc-status-card")
    const cardTitle = find("#loc-card-title")
    const cardDesc = find("#loc-card-desc")
    const ward48Btn = find("#ward-48")
    if (selectEl && selectEl.value !== selectedLoc) selectEl.value = selectedLoc
    if (wardLabel) {
      wardLabel.textContent = isHi ? entry.hiTitle : entry.enTitle
      wardLabel.title = wardLabel.textContent
    }
    const footerArea = find('[data-i18n="footer.cov_area"]')
    if (footerArea) footerArea.textContent = wardLabel.textContent
    const footerStatus = find("#foot-cov-status")
    if (footerStatus) {
      footerStatus.dataset.covered = covered ? "true" : "false"
      footerStatus.textContent = covered
        ? (isHi ? "169 सत्यापित वस्तुएँ" : "169 verified items")
        : (isHi ? "स्थानीय नियम असत्यापित" : "Local rules unverified")
    }
    const areaLink = find(".loc-maps-ext")
    if (areaLink) {
      areaLink.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(entry.mapsQuery)
      areaLink.textContent = (isHi ? entry.hiTitle + " नक्शे पर देखें" : "View " + entry.enTitle + " on the map") + " ↗"
    }
    if (handStatus) {
      const statusKey = covered ? "loc.status_active" : "loc.status_other"
      handStatus.dataset.i18n = statusKey
      handStatus.textContent = translateKey(statusKey)
    }
    if (card) card.dataset.covered = covered ? "true" : "false"
    if (cardTitle) cardTitle.textContent = isHi ? entry.hiTitle : entry.enTitle
    if (cardDesc) {
      cardDesc.textContent = translateKey(covered ? "loc.card_verified_desc" : "loc.card_other_desc")
    }
    if (ward48Btn) ward48Btn.setAttribute("aria-pressed", covered ? "true" : "false")
  }

  function setLocality(locId, { notify = false, closePanel = false } = {}) {
    if (!BHOPAL_LOCALITIES[locId]) return
    selectedLoc = locId
    try { localStorage.setItem("bc_locality", locId) } catch {}
    const entry = BHOPAL_LOCALITIES[locId]
    syncLocalityUI()
    shell.dispatchEvent(new CustomEvent("bc-locality-change", {
      detail: { id: locId, ward: entry.ward, covered: entry.ward === "48", entry }
    }))
    if (notify) {
      const isHi = shell.dataset.lang === "hi"
      const title = isHi ? entry.hiTitle : entry.enTitle
      shell.bcToast?.(
        entry.ward === "48"
          ? (isHi ? `${title} चुना गया। 169 वस्तुओं के नियम उपलब्ध हैं।` : `${title} selected. Rules available for 169 items.`)
          : (isHi ? `${title} के स्थानीय नियमों की पुष्टि अभी बाकी है।` : `${title} has no verified local guidance yet.`),
        { type: entry.ward === "48" ? "success" : "warning", title: translateKey("loc.title", "Locality"), duration: 2800 }
      )
    }
    if (closePanel) close()
  }
  shell.bcSetLocality = setLocality

  function applyLang(lang) {
    const code = lang === "hi" ? "hi" : "en"
    shell.dataset.lang = code
    try { localStorage.setItem("bc_lang", code) } catch {}
    if (langBtn) {
      langBtn.dataset.activeLang = code
      langBtn.setAttribute("aria-pressed", code === "hi" ? "true" : "false")
    }
    const dict = i18n?.strings?.[code]
    if (dict) {
      shell.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.dataset.i18n
        if (dict[key]) el.textContent = dict[key]
      })
      shell.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
        const key = el.dataset.i18nPlaceholder
        if (dict[key]) el.setAttribute("placeholder", dict[key])
      })
    }
    const hindi=code==="hi"
    shell.querySelectorAll(".site-foot a[href*=cpcb]").forEach((link,i)=>{
      link.textContent=(hindi?["ठोस कचरा नियम, 2026","बैटरी नियम, 2022"]:["SWM Rules, 2026","Battery Rules, 2022"])[i]+" ↗"
    })
    const developerLink=find(".dev-open span")
    if(developerLink)developerLink.textContent=hindi?"घटक ↗":"Components ↗"
    syncLocalityUI()
    shell.dispatchEvent(new CustomEvent("bc-lang-change", { detail: { lang: code, i18n } }))
  }

  // Refresh examples only on a return visit, never while someone is reading.
  const exampleData = find("#sorting-examples")
  if (exampleData) {
    const items = JSON.parse(exampleData.textContent)
    const keys = ["wet","dry","sanitary","special"]
    const pools = ["Wet","Dry","Sanitary","Special care"].map(category=>
      items.filter(row=>row[0]===category && row[1].length<=44))
    let offset = Math.floor(Math.random()*1000)
    try {
      offset=Number(sessionStorage.getItem("bc.examples")||offset)+1
      sessionStorage.setItem("bc.examples",String(offset))
    } catch {}
    const footer = find('[data-i18n="footer.wet_ex"]')?.closest("footer")
    function showExamples(){
      pools.forEach((pool,i)=>{
        const node=find('[data-i18n="footer.'+keys[i]+'_ex"]')
        if(node && pool.length)node.textContent=pool[offset%pool.length][shell.bcLang()==="hi"?2:1]
      })
    }
    shell.addEventListener("bc-lang-change",showExamples,{signal:signal.signal})
    if(footer && window.IntersectionObserver){
      let seen=false
      const observer=new IntersectionObserver(([entry])=>{
        if(entry.isIntersecting) seen=true
        else if(seen && entry.boundingClientRect.top>0){offset++;showExamples();seen=false}
      },{rootMargin:"100px"})
      observer.observe(footer)
      signal.signal.addEventListener("abort",()=>observer.disconnect(),{once:true})
    }
  }
  let savedLang = "en"
  try { savedLang = localStorage.getItem("bc_lang") || "en" } catch {}
  applyLang(savedLang)

  if (langBtn) {
    langBtn.onclick = () => {
      const next = shell.dataset.lang === "hi" ? "en" : "hi"
      applyLang(next)
      shell.bcToast?.(
        next === "hi"
          ? "अब आप हिंदी में पढ़ सकते हैं।"
          : "You’re now reading in English.",
        { type: "info", replace: "language", title: next === "hi" ? "भाषा: हिंदी" : "Language: English", duration: 2800 }
      )
    }
  }

  // Locality popover tabs, dropdown, GPS & Google Maps helper
  const locTabs = Array.from(shell.querySelectorAll("[data-loc-tab]"))
  function setLocTab(name) {
    locTabs.forEach(tab => {
      const activeTab = tab.dataset.locTab === name
      tab.setAttribute("aria-selected", activeTab ? "true" : "false")
    })
    const listPane = find("#loc-pane-list")
    const mapsPane = find("#loc-pane-maps")
    if (listPane) listPane.hidden = name !== "list"
    if (mapsPane) mapsPane.hidden = name !== "maps"
  }
  locTabs.forEach(tab => {
    tab.onclick = () => setLocTab(tab.dataset.locTab)
  })
  const gpsShortcut = find("#loc-gps-shortcut")
  if (gpsShortcut) gpsShortcut.onclick = () => setLocTab("maps")
  const locCloseBtn = find("#loc-close-btn")
  if (locCloseBtn) locCloseBtn.onclick = () => close(true)

  const locSelect = find("#locality-select")
  if (locSelect) {
    locSelect.onchange = () => setLocality(locSelect.value, { notify: true })
  }
  const ward48Quick = find("#ward-48")
  if (ward48Quick) {
    ward48Quick.addEventListener("click", () => {
      const target = selectedLoc === "shahpura-48" ? "shahpura-48" : "arera-48"
      setLocality(target, { notify: false, closePanel: true })
    }, { signal: signal.signal })
  }
  const otherWardQuick = find("#other-ward")
  if (otherWardQuick) {
    otherWardQuick.addEventListener("click", () => {
      setLocality("other", { notify: false, closePanel: true })
    }, { signal: signal.signal })
  }

  const mapsGoBtn = find("#loc-maps-go")
  const mapsInput = find("#loc-maps-input")
  const openMapsSearch = () => {
    const q = (mapsInput?.value || "").trim() || "Arera Colony"
    const url = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q + ", Bhopal, Madhya Pradesh")
    window.open(url, "_blank", "noopener,noreferrer")
  }
  if (mapsGoBtn) mapsGoBtn.onclick = openMapsSearch
  if (mapsInput) {
    mapsInput.addEventListener("keydown", event => {
      if (event.key === "Enter") { event.preventDefault(); openMapsSearch() }
    }, { signal: signal.signal })
  }

  const gpsBtn = find("#loc-gps-detect")
  const gpsOut = find("#loc-gps-out")
  if (gpsBtn && gpsOut) {
    gpsBtn.onclick = () => {
      const isHi = shell.dataset.lang === "hi"
      if (!navigator.geolocation) {
        gpsOut.textContent = isHi
          ? "इस ब्राउज़र में लोकेशन सुविधा उपलब्ध नहीं है। कृपया ऊपर दी गई सूची या गूगल मैप्स (Google Maps) का उपयोग करें।"
          : "Browser location is unavailable here. Please pick your locality from the list or open Google Maps."
        return
      }
      gpsOut.textContent = isHi ? "भोपाल के नज़दीकी इलाके की जाँच हो रही है..." : "Checking nearest Bhopal locality on your device..."
      navigator.geolocation.getCurrentPosition(
        pos => {
          const { latitude, longitude } = pos.coords
          let bestId = "arera-48"
          let bestKm = Infinity
          for (const [id, info] of Object.entries(BHOPAL_LOCALITIES)) {
            if (id === "other") continue
            const km = haversineKm(latitude, longitude, info.lat, info.lng)
            if (km < bestKm) { bestKm = km; bestId = id }
          }
          const best = BHOPAL_LOCALITIES[bestId]
          const dist = bestKm.toFixed(1)
          gpsOut.replaceChildren()
          const msg = document.createElement("div")
          if (bestKm <= 25) {
            msg.textContent = isHi
              ? `सबसे नज़दीकी इलाका: ${best.hiTitle} (~${dist} किमी)। पुष्टि करने के लिए नीचे क्लिक करें।`
              : `Nearest Bhopal locality: ${best.enTitle} (~${dist} km away). Confirm manually below.`
            const applyBtn = document.createElement("button")
            applyBtn.type = "button"
            applyBtn.className = "loc-gps-apply"
            applyBtn.textContent = isHi ? `${best.hiTitle} चुनें` : `Select ${best.enTitle}`
            applyBtn.onclick = () => {
              setLocTab("list")
              setLocality(bestId, { notify: true, closePanel: true })
            }
            gpsOut.append(msg, applyBtn)
          } else {
            msg.textContent = isHi
              ? `निकटतम सूचीबद्ध इलाका लगभग ${dist} किमी दूर है। सूची में अपना इलाका चुनें।`
              : `The nearest listed locality is about ${dist} km away. Please select your area manually.`
            gpsOut.append(msg)
          }
        },
        () => {
          gpsOut.textContent = isHi
            ? "लोकेशन अनुमति नहीं मिली। कृपया सूची से अपना इलाका चुनें या गूगल मैप्स (Google Maps) खोलें।"
            : "Location permission was denied. Please pick your locality from the list or open Google Maps."
        },
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
      )
    }
  }

  // Panel open / close + viewport-aware horizontal clamping
  let active
  function clampPanel(panel) {
    if (!panel || window.innerWidth <= 960) {
      if (panel) { panel.style.left = ""; panel.style.right = ""; panel.style.transform = "" }
      return
    }
    if (panel.id === "nav-explore") {
      panel.style.left = "50%"
      panel.style.transform = "translateX(-50%)"
      const rect = panel.getBoundingClientRect()
      const pad = 16
      if (rect.left < pad) {
        panel.style.transform = `translateX(calc(-50% + ${Math.ceil(pad - rect.left)}px))`
      } else if (rect.right > window.innerWidth - pad) {
        panel.style.transform = `translateX(calc(-50% - ${Math.ceil(rect.right - (window.innerWidth - pad))}px))`
      }
    }
  }

  function close(restore = false) {
    if (!active) return
    const panel = find("#" + active.dataset.panel)
    if (typeof bcAnimatePanel === "function") bcAnimatePanel(panel, false)
    else if (panel) panel.hidden = true
    active.setAttribute("aria-expanded", "false")
    if (restore) active.focus()
    active = null
  }
  function toggleMenu(open) {
    menu.setAttribute("aria-expanded", open)
    bar.classList.toggle("expanded", open)
  }
  menu.onclick = () => {
    close()
    toggleMenu(!bar.classList.contains("expanded"))
  }
  shell.querySelectorAll("[data-panel]").forEach(button => {
    button.onclick = () => {
      const opening = active !== button
      close()
      if (!opening) return
      if (!button.closest("#links")) toggleMenu(false)
      active = button
      button.setAttribute("aria-expanded", "true")
      const panel = find("#" + button.dataset.panel)
      const origin = button.dataset.panel === "ward-picker" ? "top right" : "top center"
      if (typeof bcAnimatePanel === "function") bcAnimatePanel(panel, true, origin)
      else if (panel) panel.hidden = false
      requestAnimationFrame(() => clampPanel(panel))
    }
  })

  document.addEventListener("pointerdown", event => {
    if (!event.composedPath().includes(bar)) {
      close()
      toggleMenu(false)
    }
  }, { signal: signal.signal })
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return
    if (active) close(true)
    else if (bar.classList.contains("expanded")) {
      toggleMenu(false)
      menu.focus()
    }
  }, { signal: signal.signal })
  document.addEventListener("scroll", () => {
    bar.classList.toggle("scrolled", shell.getBoundingClientRect().top < 0)
  }, { signal: signal.signal, capture: true, passive: true })
  window.addEventListener("resize", () => {
    if (active) clampPanel(find("#" + active.dataset.panel))
  }, { signal: signal.signal, passive: true })

  return signal
}

export default function mount(component) {
  const shell = component.parentElement.querySelector(".shell")
  if (typeof setupToasts === "function") setupToasts(shell)
  shell.listeners ??= setupBar(shell)
  if (typeof bcPatchBaseUrls === "function") bcPatchBaseUrls(shell)
  if (typeof setupTransitions === "function") setupTransitions(shell)
  if (typeof setupMotion === "function") setupMotion(shell)
  renderPage(component)
  if (typeof bcPatchBaseUrls === "function") bcPatchBaseUrls(shell)
  return () => {
    if (!shell.isConnected) shell.listeners.abort()
  }
}
