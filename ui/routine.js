function renderPage({ parentElement }) {
  const story = parentElement.querySelector(".routine")
  if (!story || story.dataset.ready) return
  story.dataset.ready = "true"

  const shell = story.closest(".shell")
  const { signal } = shell.listeners
  const isHi = () => shell.dataset.lang === "hi"
  const STORAGE_KEY = "bc.routine.checked.v1"
  const STEP_STORAGE_KEY = "bc.routine.steps.v1"

  const ROLE_SUMMARIES = {
    student: {
      en: "Student / Hostel view: compact 2-box room setup, mess/tiffin drainage, clean exam paper recycling, and fast 3-minute evening cleanup.",
      hi: "छात्र / हॉस्टल दृश्य: कमरे में छोटे 2 डिब्बे, टिफ़िन का पानी निथारना, साफ़ कॉपी-काग़ज़ अलग रखना और 3 मिनट में शाम की सफ़ाई।"
    },
    family: {
      en: "Family Home view: full 4-bin kitchen & bathroom rhythm, after-meal dal straining, children's safety for batteries, and twice-weekly bin washing.",
      hi: "परिवार दृश्य: रसोई और बाथरूम के चारों डिब्बों की दिनचर्या, खाने के बाद छानना, बच्चों से बैटरी दूर रखना और हफ़्ते में दो बार डिब्बे धोना।"
    },
    working: {
      en: "Working Adult view: quick weekday habits between office calls, online parcel breakdown, evening counter reset, and zero-odour weekday prep.",
      hi: "कामकाजी दिनचर्या: ऑफ़िस व मीटिंग के बीच तेज़ आदतें, ऑनलाइन पार्सल गत्ता समेटना, रात में रसोई साफ़ करना और बिना बदबू वाला गीला डिब्बा।"
    }
  }

  const STOP_STEPS = {
    wakeup: {
      en: [
        "Drain tea leaves over the strainer for 10 seconds before tapping them into the green bin.",
        "Drop tangerine peels, coriander stems, and eggshells straight into wet waste.",
        "Keep tea-bag staples, sugar sachets, and biscuit wrappers out of the wet bin."
      ],
      hi: [
        "चाय की पत्ती को छन्नी में 10 सेकंड निथरने दें, फिर हरे डिब्बे में डालें।",
        "संतरे के छिलके, धनिया डंठल और अंडे के छिलके सीधे गीले कचरे में डालें।",
        "चाय के रैपर, चीनी के पाउच और बिस्किट के पैकेट गीले डिब्बे से बाहर रखें।"
      ],
      tips: {
        student: { en: "Hostel tip: Keep a small lidded plastic bowl on your desk for fruit peels and empty it in the corridor wet bin before class.", hi: "हॉस्टल टिप: मेज़ पर फलों के छिलकों के लिए ढक्कन वाला छोटा कटोरा रखें और क्लास से पहले गीले डिब्बे में खाली करें।" },
        family: { en: "Family tip: Keep the green bin right below the chopping counter so breakfast prep stays one hand-sweep away.", hi: "परिवार टिप: हरा डिब्बा सब्ज़ी काटने के काउंटर के ठीक नीचे रखें ताकि छिलके सीधे उसी में जाएँ।" },
        working: { en: "Busy morning tip: Line the bottom of the wet bin with one dry newspaper sheet so damp tea leaves never stick.", hi: "जल्दबाज़ी टिप: हरे डिब्बे की तली में एक सूखा अख़बार बिछा दें ताकि गीली पत्ती चिपके नहीं।" }
      }
    },
    desk: {
      en: [
        "Keep a slim cardboard box near your study table for clean scratch paper and notes.",
        "Tear off plastic shipping labels from kraft paper envelopes before putting them in dry waste.",
        "Wipe empty coffee tins and dry them before dropping them in the blue bin."
      ],
      hi: [
        "पढ़ाई की मेज़ के पास साफ़ रफ़ काग़ज़ और नोट्स के लिए एक पतला डिब्बा रखें।",
        "क्राफ़्ट लिफ़ाफ़े से प्लास्टिक का पता-लेबल उतारकर साफ़ काग़ज़ नीले डिब्बे में रखें।",
        "खाली कॉफ़ी का टिन पोंछकर और सुखाकर ही सूखे डिब्बे में डालें।"
      ],
      tips: {
        student: { en: "Student tip: Bundle used semester notebooks separately. Clean paper stacks stay easy to recycle without stains.", hi: "छात्र टिप: सेमेस्टर की भरी कॉपियाँ अलग बाँधकर रखें, साफ़ काग़ज़ आसानी से रीसाइकल होता है।" },
        family: { en: "Family tip: Keep school worksheets, envelopes, and newspapers in one dry basket away from kitchen steam.", hi: "परिवार टिप: बच्चों की पुरानी कॉपियाँ और अख़बार रसोई की भाप से दूर एक सूखी टोकरी में रखें।" },
        working: { en: "WFH tip: Never drop oily snack napkins into your desk paper basket. One greasy napkin spoils the whole stack.", hi: "वर्क-फ़्रॉम-होम टिप: मेज़ की काग़ज़ टोकरी में तेल लगे टिश्यू न डालें, इससे सारा काग़ज़ ख़राब हो जाता है।" }
      }
    },
    meal: {
      en: [
        "Scrape leftover rice, roti, and vegetable scraps into a sink strainer so gravy drains away first.",
        "Snip one corner of empty milk or buttermilk pouches, rinse once with tap water, and hang to dry.",
        "Rinse glass pickle or sauce jars clean and leave the metal lid off until completely dry."
      ],
      hi: [
        "थाली का बचा खाना सिंक की जाली में डालें ताकि दाल या तरी पहले बह जाए, फिर ठोस खाना हरे डिब्बे में डालें।",
        "दूध या छाछ की खाली थैली को कोने से काटकर एक बार पानी से धोएँ और सूखने पर नीले डिब्बे में रखें।",
        "अचार या सॉस की काँच की बोतल धोकर और ढक्कन खोलकर पूरी तरह सुखा लें।"
      ],
      tips: {
        student: { en: "Hostel / PG tip: Rinse your tiffin and juice carton right after lunch. Dried curd or gravy attracts ants in hours.", hi: "हॉस्टल / पीजी टिप: लंच के तुरंत बाद टिफ़िन और पैकेट धो लें, सूखी दही या तरी जल्दी चींटियाँ बुलाती है।" },
        family: { en: "Family tip: Keep a dedicated steel strainer near the sink solely for draining cooked leftovers before binning.", hi: "परिवार टिप: सिंक के पास बचे खाने का पानी निथारने के लिए एक अलग स्टील की छन्नी रखें।" },
        working: { en: "Office tiffin tip: Empty leftover food at the pantry wet bin before closing your box so it never ferments on the commute home.", hi: "ऑफ़िस टिप: घर निकलने से पहले बचा खाना पैंट्री के गीले डिब्बे में खाली कर दें ताकि बदबू न बने।" }
      }
    },
    parcels: {
      en: [
        "Peel wide plastic tape off cardboard cartons and fold boxes completely flat.",
        "Empty PET water and cold-drink bottles and let moisture evaporate before putting them in blue.",
        "Keep oil-soaked pizza bottoms out of clean cardboard. Check BinCursion if you are unsure."
      ],
      hi: [
        "डिलीवरी के डिब्बों से चौड़ा प्लास्टिक टेप हटाएँ और गत्ते को पूरा चपटा मोड़ लें।",
        "पानी या कोल्ड-ड्रिंक की बोतल पूरी खाली कर सुखाएँ, तभी नीले डिब्बे में डालें।",
        "तेल से सना पिज़्ज़ा बॉक्स साफ़ गत्ते में न मिलाएँ। शक होने पर बिनकर्शन में जाँचें।"
      ],
      tips: {
        student: { en: "Student tip: Fold online book and courier cartons immediately so small hostel rooms stay uncluttered.", hi: "छात्र टिप: किताबों या पार्सल के डिब्बे आते ही चपटा कर दें ताकि छोटा कमरा साफ़ दिखे।" },
        family: { en: "Family tip: Tie flattened cartons with jute twine once a week so handing over dry waste takes 10 seconds.", hi: "परिवार टिप: हफ़्ते में एक बार चपटे गत्तों को सुतली से बाँध दें ताकि सूखा कचरा देना आसान हो।" },
        working: { en: "Delivery tip: Tear off paper invoices with personal details before placing clean outer cartons in dry waste.", hi: "डिलीवरी टिप: गत्ता नीले डिब्बे में रखने से पहले अपने पते वाली पर्ची फाड़कर अलग कर लें।" }
      }
    },
    evening: {
      en: [
        "Store spent AA/AAA cells separately in a dry plastic box. Never toss them into wet or dry bags.",
        "Keep expired medicine strips and broken thermometers out of children's reach in the black stream.",
        "Verify an authorised battery or e-waste collector before handing over special care items."
      ],
      hi: [
        "पुरानी AA/AAA बैटरियाँ एक सूखे डिब्बे में अलग रखें। इन्हें कभी गीले या सूखे कचरे में न डालें।",
        "एक्सपायर दवा की पट्टियाँ और टूटा थर्मामीटर बच्चों की पहुँच से दूर विशेष देखभाल डिब्बे में रखें।",
        "विशेष देखभाल कचरा देने से पहले अधिकृत संग्रह केंद्र की पुष्टि ज़रूर करें।"
      ],
      tips: {
        student: { en: "Student tip: Old earbuds, frayed USB cables, and dead calculator cells belong in a dry e-waste pouch, not the room bin.", hi: "छात्र टिप: ख़राब ईयरफ़ोन, टूटी केबल और कैलकुलेटर सेल कमरे के डिब्बे में नहीं, अलग सूखी थैली में रखें।" },
        family: { en: "Family tip: Place the small black box on an upper hallway shelf so toddlers can never reach button cells or tablets.", hi: "परिवार टिप: काला डिब्बा ऊँचे शेल्फ़ पर रखें ताकि छोटे बच्चे बटन सेल या दवाइयों तक न पहुँच पाएँ।" },
        working: { en: "Evening habit: When swapping remote or mouse batteries, drop the spent pair into the box immediately instead of a drawer.", hi: "शाम की आदत: माउस या रिमोट की बैटरी बदलते ही पुरानी बैटरी दराज़ में नहीं, सीधे सूखे बॉक्स में रखें।" }
      }
    },
    bedtime: {
      en: [
        "Empty the kitchen sink strainer into the green bin and press the lid shut before sleeping.",
        "Wipe food crumbs and spills off the stove and counter so cockroaches stay away overnight.",
        "Wrap every used menstrual pad, diaper, or cotton swab tightly in newspaper inside the covered red bin."
      ],
      hi: [
        "सोने से पहले सिंक की जाली का कचरा हरे डिब्बे में डालें और ढक्कन अच्छी तरह बंद कर दें।",
        "चूल्हे और स्लैब के दाने व छींटे पोंछ दें ताकि रात में कॉकरोच और मक्खियाँ न आएँ।",
        "इस्तेमाल किए पैड, डायपर या पट्टी को अख़बार में अच्छी तरह लपेटकर ढक्कन वाले लाल डिब्बे में रखें।"
      ],
      tips: {
        student: { en: "Bedtime reset: A 90-second sweep of cups, snack wrappers, and closed lids keeps shared rooms fresh by morning.", hi: "सोने से पहले: कप, रैपर हटाकर ढक्कन बंद करने के 90 सेकंड सुबह कमरा ताज़ा रखते हैं।" },
        family: { en: "Family tip: Keep a stack of pre-cut newspaper squares right next to the red bathroom bin so everyone wraps waste cleanly.", hi: "परिवार टिप: बाथरूम के लाल डिब्बे के पास अख़बार के टुकड़े पहले से रख दें ताकि हर कोई सही से लपेटे।" },
        working: { en: "Night prep: Set wet and dry bins near the utility door before bed so morning handover never slows down your start.", hi: "रात की तैयारी: सोने से पहले गीला और सूखा डिब्बा दरवाज़े के पास रख दें ताकि सुबह हड़बड़ी न हो।" }
      }
    },
    pickup: {
      en: [
        "Tip green wet waste and blue dry waste into their separate compartments without mixing.",
        "Hand over wrapped red sanitary packets separately so sanitation workers stay protected.",
        "Keep special care items back until you confirm an authorised local drop-off or collection drive."
      ],
      hi: [
        "हरा गीला और नीला सूखा कचरा अलग-अलग खानों में बिना मिलाए दें।",
        "लपेटा हुआ लाल सैनिटरी कचरा अलग दें ताकि सफ़ाईकर्मियों की सुरक्षा बनी रहे।",
        "विशेष देखभाल वाला कचरा अधिकृत संग्रह केंद्र की पुष्टि के बाद ही जमा करें।"
      ],
      tips: {
        student: { en: "Hostel check: Ask your warden where segregated wet and dry bins are collected on your floor.", hi: "हॉस्टल जाँच: अपने फ़्लोर पर गीले और सूखे कचरे के अलग डिब्बों की जगह वार्डन से पक्का करें।" },
        family: { en: "Ward note: Exact pickup hours and authorised drop-off depots remain unverified; confirm locally with your municipal crew.", hi: "स्थानीय सूचना: कचरा गाड़ी का समय और अधिकृत केंद्र अभी सत्यापित नहीं हैं; स्थानीय सफ़ाईकर्मी से पक्का करें।" },
        working: { en: "Missed the van? Keep the wet bin lid sealed in a shaded balcony corner and rinse it as soon as it is emptied.", hi: "गाड़ी छूट गई? गीले डिब्बे को ढक्कन बंद कर छाँव वाली बालकनी में रखें और खाली होते ही धो लें।" }
      }
    }
  }

  const CARE_SCHEDULE = {
    daily: [
      {
        title: { en: "Empty & quick-rinse Green wet bin", hi: "हरे गीले डिब्बे को खाली कर हल्का धोएँ" },
        tag: { en: "Every morning / evening", hi: "रोज़ सुबह / शाम" },
        body: { en: "Empty wet scraps daily (twice a day in Bhopal summers). Swirl a mug of water inside, drain, and wipe dry with an old cloth.", hi: "गीला कचरा रोज़ खाली करें (गर्मियों में दिन में दो बार)। एक मग पानी घुमाकर साफ़ करें और सूखे कपड़े से पोंछ लें।" }
      },
      {
        title: { en: "Clean kitchen sink strainer & slab", hi: "रसोई की सिंक जाली और स्लैब साफ़ करें" },
        tag: { en: "After every meal", hi: "हर खाने के बाद" },
        body: { en: "Never leave wet vegetable scraps in the sink overnight. Empty the strainer after dinner and wipe counters dry before sleep.", hi: "रात भर सिंक में गीले छिलके न छोड़ें। डिनर के बाद जाली खाली करें और स्लैब सूखा पोंछ दें।" }
      },
      {
        title: { en: "Quick broom sweep around bin corner", hi: "डिब्बे के कोने में हल्की झाड़ू लगाएँ" },
        tag: { en: "Once daily", hi: "दिन में 1 बार" },
        body: { en: "Sweep loose crumbs and dust around the kitchen bin station so ants and fruit flies never settle.", hi: "डिब्बों के आसपास गिरे दाने और धूल रोज़ साफ़ करें ताकि चींटियाँ और मक्खियाँ न आएँ।" }
      }
    ],
    twice: [
      {
        title: { en: "Deep-wash Green wet bin with baking soda & lemon", hi: "बेकिंग सोडा और नींबू से हरा डिब्बा धोएँ" },
        tag: { en: "2x per week (every 2–3 days)", hi: "हफ़्ते में 2 बार (हर 2–3 दिन)" },
        body: { en: "Scrub inside walls and lid hinges with warm water, mild dish soap, 1 tbsp baking soda, and half a lemon. Sun-dry upside down for 15–20 minutes.", hi: "गुनगुने पानी, हल्के साबुन, 1 चम्मच बेकिंग सोडा और आधे नींबू से अंदर और ढक्कन रगड़कर धोएँ। 15–20 मिनट उल्टा करके धूप में सुखाएँ।" }
      },
      {
        title: { en: "Disinfect Red sanitary bin lid & rim", hi: "लाल सैनिटरी डिब्बे का ढक्कन और किनारा साफ़ करें" },
        tag: { en: "Every 2–3 days", hi: "हर 2–3 दिन" },
        body: { en: "Wipe the pedal, rim, and inner walls with mild antiseptic solution and lay a fresh folded newspaper sheet at the base.", hi: "पेडल, किनारे और अंदर की दीवार को हल्के कीटाणुनाशक से पोंछें और तली में ताज़ा अख़बार बिछाएँ।" }
      }
    ],
    weekly: [
      {
        title: { en: "Dry-wipe Blue recyclables bin", hi: "नीले सूखे डिब्बे को सूखे कपड़े से पोंछें" },
        tag: { en: "Once a week (Sunday)", hi: "हफ़्ते में 1 बार (रविवार)" },
        body: { en: "Shake out paper dust, wipe with a slightly damp cloth, and towel completely dry before putting fresh clean dry items back.", hi: "काग़ज़ की धूल झाड़ें, हल्के गीले कपड़े से पोंछकर पूरी तरह सुखा लें ताकि सूखा कचरा गीला न हो।" }
      },
      {
        title: { en: "Mop under all bin corners & restock paper", hi: "डिब्बों के नीचे पोंछा और अख़बार रिफ़िल" },
        tag: { en: "Once a week", hi: "हफ़्ते में 1 बार" },
        body: { en: "Move all bins out, mop the floor beneath with disinfectant, wash kitchen wipes, and restock wrapping newspaper beside the red bin.", hi: "सभी डिब्बे हटाकर नीचे पोंछा लगाएँ, रसोई के कपड़े धोएँ और लाल डिब्बे के पास लपेटने का अख़बार भरें।" }
      }
    ],
    monthly: [
      {
        title: { en: "Inspect Black special-care dry box", hi: "काले विशेष देखभाल बॉक्स की जाँच करें" },
        tag: { en: "Once a month", hi: "महीने में 1 बार" },
        body: { en: "Check stored batteries for corrosion or leaks (keep dry, never wash with water) and verify expired medicine/e-waste drop-off points locally.", hi: "पुरानी बैटरियों में रिसाव या जंग जाँचें (इसे पानी से न धोएँ, सूखा रखें) और अधिकृत केंद्र पर जमा करने की योजना बनाएँ।" }
      },
      {
        title: { en: "Scrub bin handles, hinges & check cracks", hi: "डिब्बों के हैंडल, कब्ज़े और दरारें जाँचें" },
        tag: { en: "Once a month", hi: "महीने में 1 बार" },
        body: { en: "Deep-scrub lid rims where grease hides and replace cracked lids so odour and pests cannot slip inside.", hi: "ढक्कन के किनारों की चिकनाई साफ़ करें और टूटे ढक्कन बदलें ताकि बदबू और कीड़े अंदर न जाएँ।" }
      }
    ]
  }

  const GOLDEN_RULES = [
    { en: "<strong>Never add liquid:</strong> Drained scraps cut wet-bin odour by 80%.", hi: "<strong>तरल न डालें:</strong> पानी निथारकर डालने से गीले डिब्बे की बदबू लगभग ख़त्म हो जाती है।" },
    { en: "<strong>Sun-dry 15 mins:</strong> Direct sunlight kills odour bacteria after washing.", hi: "<strong>15 मिनट धूप:</strong> धोने के बाद धूप में सुखाने से बदबू और बैक्टीरिया ख़त्म होते हैं।" },
    { en: "<strong>Keep dry bin dry:</strong> Wipe with cloth. Moisture ruins paper recycling.", hi: "<strong>सूखा डिब्बा सूखा रखें:</strong> केवल कपड़े से पोंछें, नमी से काग़ज़ ख़राब होता है।" }
  ]

  let activeRole = "student"
  let activeCadence = "daily"
  let checked = new Set()
  let stepChecks = {}
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")
    if (Array.isArray(saved)) checked = new Set(saved)
    const savedSteps = JSON.parse(localStorage.getItem(STEP_STORAGE_KEY) || "{}")
    if (savedSteps && typeof savedSteps === "object") stepChecks = savedSteps
  } catch { /* ignore storage errors */ }

  const saveChecked = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...checked]))
      localStorage.setItem(STEP_STORAGE_KEY, JSON.stringify(stepChecks))
    } catch {}
  }

  function isStepChecked(stopKey, idx) {
    if (checked.has(stopKey)) return true
    return Array.isArray(stepChecks[stopKey]) && stepChecks[stopKey].includes(idx)
  }

  function toggleSingleStep(stopKey, idx, totalSteps) {
    const cur = new Set(
      checked.has(stopKey)
        ? Array.from({ length: totalSteps }, (_, i) => i)
        : (Array.isArray(stepChecks[stopKey]) ? stepChecks[stopKey] : [])
    )
    if (cur.has(idx)) cur.delete(idx)
    else cur.add(idx)
    stepChecks[stopKey] = [...cur]
    if (cur.size >= totalSteps && totalSteps > 0) checked.add(stopKey)
    else checked.delete(stopKey)
    saveChecked()
    renderStepCheckStates()
    renderProgress()
  }

  function renderStepCheckStates() {
    for (const btn of story.querySelectorAll(".rt-step-btn")) {
      const stopKey = btn.dataset.stopKey
      const idx = Number(btn.dataset.stepIdx)
      btn.setAttribute("aria-checked", String(isStepChecked(stopKey, idx)))
    }
  }

  const roleBtns = Array.from(story.querySelectorAll("[data-role-tab]"))
  const cadBtns = Array.from(story.querySelectorAll("[data-cadence]"))
  const checkBtns = Array.from(story.querySelectorAll("[data-check]"))
  const progressLabel = story.querySelector("#rt-progress-label")
  const progressFill = story.querySelector("#rt-progress-fill")
  const roleSummary = story.querySelector("#rt-role-summary")
  const cadenceList = story.querySelector("#rt-cadence-list")
  const goldenRulesEl = story.querySelector("#rt-golden-rules")

  function renderProgress() {
    const total = checkBtns.length
    const done = checkBtns.filter(b => checked.has(b.dataset.check)).length
    if (progressLabel) {
      progressLabel.textContent = isHi() ? `आज ${done} / ${total} पूरे हुए` : `${done} / ${total} done today`
    }
    if (progressFill) progressFill.style.width = `${Math.round((done / total) * 100)}%`
    for (const btn of checkBtns) {
      const on = checked.has(btn.dataset.check)
      btn.setAttribute("aria-pressed", String(on))
      btn.textContent = on
        ? (isHi() ? "✓ आज पूरा हुआ" : "✓ Done today")
        : (isHi() ? "आज का चरण पूरा करें" : "Mark done today")
    }
  }

  function renderRoleAndSteps() {
    const lang = isHi() ? "hi" : "en"
    story.dataset.role = activeRole
    for (const btn of roleBtns) {
      btn.setAttribute("aria-selected", String(btn.dataset.roleTab === activeRole))
    }
    if (roleSummary) roleSummary.textContent = ROLE_SUMMARIES[activeRole][lang]

    for (const ul of story.querySelectorAll("[data-steps]")) {
      const key = ul.dataset.steps
      const items = STOP_STEPS[key]?.[lang] || []
      ul.replaceChildren()
      items.forEach((text, idx) => {
        const li = document.createElement("li")
        const btn = document.createElement("button")
        btn.type = "button"
        btn.className = "rt-step-btn"
        btn.setAttribute("role", "checkbox")
        btn.dataset.stopKey = key
        btn.dataset.stepIdx = String(idx)
        btn.setAttribute("aria-checked", String(isStepChecked(key, idx)))
        btn.innerHTML = `<span class="rt-step-box" aria-hidden="true"></span><span class="rt-step-txt"></span>`
        btn.querySelector(".rt-step-txt").textContent = text
        btn.addEventListener("click", () => toggleSingleStep(key, idx, items.length))
        li.append(btn)
        ul.append(li)
      })
    }

    const roleLabel = {
      student: { en: "Student / Hostel perspective", hi: "छात्र / हॉस्टल दृष्टिकोण" },
      family: { en: "Family Home perspective", hi: "परिवार दृष्टिकोण" },
      working: { en: "Working Adult perspective", hi: "कामकाजी दृष्टिकोण" }
    }[activeRole][lang]

    for (const box of story.querySelectorAll("[data-tip]")) {
      const tipText = STOP_STEPS[box.dataset.tip]?.tips?.[activeRole]?.[lang] || ""
      box.innerHTML = `<strong>${roleLabel}</strong><span>${tipText}</span>`
    }
  }

  function renderCadence() {
    const lang = isHi() ? "hi" : "en"
    for (const btn of cadBtns) {
      btn.setAttribute("aria-selected", String(btn.dataset.cadence === activeCadence))
    }
    if (cadenceList) {
      cadenceList.replaceChildren()
      for (const item of CARE_SCHEDULE[activeCadence] || []) {
        const card = document.createElement("article")
        card.className = "rt-care-row"
        card.innerHTML =
          `<div class="rt-care-top"><strong>${item.title[lang]}</strong><span class="rt-care-tag">${item.tag[lang]}</span></div>` +
          `<p>${item.body[lang]}</p>`
        cadenceList.append(card)
      }
    }
    if (goldenRulesEl) {
      goldenRulesEl.replaceChildren()
      for (const rule of GOLDEN_RULES) {
        const div = document.createElement("div")
        div.className = "rt-golden-pill"
        div.innerHTML = rule[lang]
        goldenRulesEl.append(div)
      }
    }
  }

  for (const btn of roleBtns) {
    btn.addEventListener("click", () => {
      activeRole = btn.dataset.roleTab
      renderRoleAndSteps()
    }, { signal })
  }

  for (const btn of cadBtns) {
    btn.addEventListener("click", () => {
      activeCadence = btn.dataset.cadence
      renderCadence()
    }, { signal })
  }

  for (const btn of checkBtns) {
    btn.addEventListener("click", () => {
      const id = btn.dataset.check
      const count = (STOP_STEPS[id]?.en || []).length
      if (checked.has(id)) {
        checked.delete(id)
        stepChecks[id] = []
      } else {
        checked.add(id)
        stepChecks[id] = Array.from({ length: count }, (_, i) => i)
      }
      saveChecked()
      renderStepCheckStates()
      renderProgress()
    }, { signal })
  }

  story.querySelector("#rt-reset-btn")?.addEventListener("click", () => {
    checked.clear()
    stepChecks = {}
    saveChecked()
    renderStepCheckStates()
    renderProgress()
  }, { signal })

  const pickup = story.querySelector(".van")
  if (pickup) {
    pickup.tabIndex = -1
    story.querySelector(".routine-next")?.addEventListener("click", () => {
      pickup.focus({ preventScroll: true })
      pickup.scrollIntoView({ behavior: "smooth", block: "start" })
    }, { signal })
  }

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue
      observer.unobserve(target)
      const arrival = target === pickup
      const img = target.querySelector(".rt-art-main")
      if (img) {
        img.animate([
          { transform: arrival ? "translateX(-65%)" : "translateY(28px) rotate(-3deg)", opacity: 0 },
          { transform: "translateY(-4px)", opacity: 1, offset: 0.78 },
          { transform: "none", opacity: 1 }
        ], { duration: arrival ? 1100 : 760, easing: "cubic-bezier(.22,.7,.3,1)" })
      }
    }
  }, { threshold: 0.16 })
  story.querySelectorAll(".routine-stop").forEach(stop => observer.observe(stop))
  signal.addEventListener("abort", () => observer.disconnect(), { once: true })

  function syncAll() {
    renderRoleAndSteps()
    renderCadence()
    renderProgress()
  }

  shell.addEventListener("bc-lang-change", syncAll, { signal })
  syncAll()
}
