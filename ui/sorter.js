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
    id: "onion",
    en: "Onion peels",
    hi: "प्याज़ के छिलके",
    target: "wet",
    x: 36, y: 39, rot: "4deg",
    tipEn: "Locked in Green Wet Bin! All raw vegetable peels belong in Wet waste.",
    tipHi: "हरे गीले डिब्बे में गया! सभी सब्ज़ियों के छिलके गीले कचरे में जाते हैं।",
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

function buildInteractiveKitchen3D(canvas, state) {
  if (!canvas || typeof modelScene !== "function" || typeof buildBin !== "function") return null
  return modelScene(canvas, 14.4, 6.6, ({ scene, camera, draw, tools }) => {
    const { group, box, cylinder, print, shadow } = tools
    camera.position.set(0, 4.1, 22)
    camera.lookAt(0, 1.05, 0)

    const root = group(scene, 0, -2.05, 0)

    // Wide edge-to-edge kitchen floor + warm backsplash wall + tiled trim
    box(root, "#dfcfb9", 18.0, 0.18, 5.4, 0, -0.09, 0, 0.03)
    box(root, "#f7f1e7", 18.0, 6.0, 0.22, 0, 2.95, -2.55, 0.03)
    box(root, "#cebba3", 18.0, 0.26, 0.26, 0, 0.13, -2.42, 0.02)

    // LEFT: Full 3D Matte-Cream Refrigerator with Magnetic Weekly Chart
    const fridge = group(root, -5.6, 0, -1.35)
    shadow(fridge, 3.0, 2.6, 0, 0.1)
    box(fridge, "#3a3532", 0.28, 0.14, 0.28, -0.78, 0.07, 0.65, 0.03)
    box(fridge, "#3a3532", 0.28, 0.14, 0.28, 0.78, 0.07, 0.65, 0.03)
    box(fridge, "#faf5ec", 2.25, 4.55, 1.9, 0, 2.38, 0, 0.14)
    box(fridge, "#d4c8b8", 2.28, 0.05, 0.08, 0, 3.16, 0.94, 0.01)
    cylinder(fridge, "#b4bcc4", 0.045, 0.88, 0.85, 3.82, 1.02, "y")
    cylinder(fridge, "#b4bcc4", 0.045, 1.42, 0.85, 2.22, 1.02, "y")
    print(fridge, 1.04, 1.28, -0.14, 2.25, 0.97, (ctx, w, h) => {
      ctx.fillStyle = "#fffdf8"
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = "#cfc2b2"
      ctx.lineWidth = 10
      ctx.strokeRect(8, 8, w - 16, h - 16)
      ctx.fillStyle = "#d73427"
      ctx.beginPath()
      ctx.arc(w / 2, 42, 20, 0, Math.PI * 2)
      ctx.fill()
      const cols = ["#15803d", "#1d4ed8", "#b91c1c", "#2f333a"]
      cols.forEach((col, idx) => {
        const yy = 128 + idx * 112
        ctx.fillStyle = col
        ctx.beginPath()
        ctx.arc(64, yy, 22, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = "#d8cec2"
        ctx.fillRect(110, yy - 11, 210, 20)
        for (let d = 0; d < 3; d++) {
          ctx.strokeStyle = "#6c6158"
          ctx.lineWidth = 6
          ctx.strokeRect(344 + d * 48, yy - 18, 34, 34)
        }
      })
    })

    // CENTER: Warm Wooden Kitchen Counter + Granite Slab + Chopping Board + Knife + Strainer
    const counter = group(root, 0.15, 0, -1.65)
    box(counter, "#e8dfd2", 7.6, 2.25, 1.55, 0, 1.12, 0, 0.06)
    box(counter, "#d7cbb9", 2.35, 1.9, 0.06, -2.4, 1.08, 0.78, 0.03)
    box(counter, "#d7cbb9", 2.35, 1.9, 0.06, 0, 1.08, 0.78, 0.03)
    box(counter, "#d7cbb9", 2.35, 1.9, 0.06, 2.4, 1.08, 0.78, 0.03)
    // Dark granite slab
    box(counter, "#34373d", 7.85, 0.16, 1.72, 0, 2.32, 0.04, 0.03)
    // Wooden chopping board + knife
    box(counter, "#b98450", 1.7, 0.09, 1.05, -0.8, 2.44, 0.12, 0.03)
    box(counter, "#ced6de", 0.76, 0.04, 0.16, -0.35, 2.51, 0.34, 0.01)
    box(counter, "#2b2420", 0.36, 0.06, 0.1, -0.88, 2.51, 0.34, 0.02)
    // Stainless bowl / strainer
    cylinder(counter, "#b7c0c9", 0.34, 0.24, 1.25, 2.52, 0.05, "y")

    // UPPER OAK SHELF on right (cardboard + high-shelf battery box)
    box(root, "#a47a4f", 6.8, 0.16, 0.92, 2.1, 4.15, -2.02, 0.03)
    box(root, "#c79a67", 1.45, 0.12, 0.65, -0.4, 4.30, -2.02, 0.02)
    box(root, "#2d323b", 1.08, 0.54, 0.62, 4.5, 4.50, -2.02, 0.06)
    box(root, "#464d59", 1.15, 0.10, 0.68, 4.5, 4.80, -2.02, 0.03)

    // FOREGROUND: Our 4 Real Interactive 3D BinCursion Bins!
    const specs = [
      { key: "wet", stream: "Wet", x: -3.55, scale: 0.96 },
      { key: "dry", stream: "Dry", x: -1.18, scale: 0.96 },
      { key: "sanitary", stream: "Sanitary", x: 1.18, scale: 0.86 },
      { key: "special-care", stream: "Special care", x: 3.55, scale: 0.86 }
    ]
    const bins = specs.map(spec => {
      const b = buildBin(tools, root, spec.stream)
      b.root.position.set(spec.x, 0, 0.88)
      b.root.scale.setScalar(spec.scale)
      b.baseScale = spec.scale
      b.key = spec.key
      b.pulse = 0
      return b
    })

    state.redraw3D = draw
    state.pulseBin = key => {
      const target = bins.find(b => b.key === key)
      if (target) target.pulse = 1
      draw()
    }

    return blend => {
      let moving = false
      const now = performance.now() * 0.0016
      bins.forEach((b, idx) => {
        const hovered = state.hoverBin === b.key
        const targetLid = hovered ? -1.14 : 0
        const targetZ = hovered ? 1.32 : 0.88
        const bounce = b.pulse > 0.02 ? Math.sin(b.pulse * Math.PI) * 0.18 : 0
        if (b.pulse > 0) {
          b.pulse = Math.max(0, b.pulse - 0.06)
          moving = true
        }
        const targetScale = b.baseScale * (hovered ? 1.09 : 1) + bounce * 0.35
        const targetYaw = (hovered ? 0 : Math.sin(now + idx * 1.4) * 0.06)

        moving = approach(b.lid.rotation, "x", targetLid, blend) || moving
        moving = approach(b.root.position, "z", targetZ, blend) || moving
        moving = approach(b.root.position, "y", bounce, blend) || moving
        moving = approach(b.body.rotation, "y", targetYaw, blend) || moving
        const nextScale = b.root.scale.x + (targetScale - b.root.scale.x) * blend
        if (Math.abs(targetScale - b.root.scale.x) > 0.002) {
          b.root.scale.setScalar(nextScale)
          moving = true
        }
      })
      return moving
    }
  })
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
  const weeklyTbody = find("#sr-weekly-tbody")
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
    pulseBin: null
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
    if (!item || !binKey) return
    const zone = dropZones.find(z => z.dataset.binZone === binKey)
    if (item.target === binKey) {
      state.sortedIds.add(item.id)
      state.selectedItemId = null
      const token = scatteredLayer?.querySelector(`[data-item-id="${item.id}"]`)
      if (token && zone) {
        const stageRect = find("#sr-world-stage").getBoundingClientRect()
        const zoneRect = zone.getBoundingClientRect()
        token.style.left = `${((zoneRect.left + zoneRect.width / 2 - stageRect.left) / stageRect.width) * 100}%`
        token.style.top = `${((zoneRect.top + zoneRect.height * 0.42 - stageRect.top) / stageRect.height) * 100}%`
        token.classList.add("sucked")
      }
      state.pulseBin?.(binKey)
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
      renderScatteredItems()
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
      btn.style.left = `${item.x}%`
      btn.style.top = `${item.y}%`
      btn.style.setProperty("--rot", item.rot)
      btn.innerHTML = `<span class="sr-item-svg" aria-hidden="true">${item.svg}</span><span class="sr-item-name">${isHi() ? item.hi : item.en}</span>`

      let drag = null
      btn.addEventListener("pointerdown", event => {
        if (!event.isPrimary || event.button !== 0) return
        event.preventDefault()
        btn.setPointerCapture(event.pointerId)
        drag = { sx: event.clientX, sy: event.clientY, moved: false }
      })

      btn.addEventListener("pointermove", event => {
        if (!drag || !event.isPrimary) return
        const dx = event.clientX - drag.sx
        const dy = event.clientY - drag.sy
        if (!drag.moved && Math.hypot(dx, dy) < 6) return
        drag.moved = true
        btn.classList.add("dragging")
        const rect = stage.getBoundingClientRect()
        const px = Math.max(4, Math.min(96, ((event.clientX - rect.left) / rect.width) * 100))
        const py = Math.max(8, Math.min(92, ((event.clientY - rect.top) / rect.height) * 100))
        btn.style.left = `${px}%`
        btn.style.top = `${py}%`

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
        if (wasMoved) {
          if (state.hoverBin) {
            attemptDrop(item, state.hoverBin)
          } else {
            btn.style.left = `${item.x}%`
            btn.style.top = `${item.y}%`
          }
        } else {
          // Click/tap mode: select item so clicking a bin drops it cleanly!
          state.selectedItemId = state.selectedItemId === item.id ? null : item.id
          scatteredLayer.querySelectorAll(".sr-item-token").forEach(el => {
            el.classList.toggle("selected", el.dataset.itemId === state.selectedItemId)
          })
          if (state.selectedItemId) {
            showDropFeedback(
              isHi() ? item.hi : item.en,
              isHi() ? "अब नीचे किसी भी 3D डिब्बे पर क्लिक करें।" : "Now click any of the 4 bins below to drop it inside!",
              "ok"
            )
          }
        }
      })

      scatteredLayer.append(btn)
    }
    updateCounter()
  }

  function getChecklistBullets() {
    return state.lastResult?.checklist_bullets || [
      {
        id: "chk-wet-drain",
        stream: "wet",
        en: "Drain tea leaves and watery food scraps in a strainer before dropping peels and leftovers into the Green wet bin.",
        hi: "चाय की पत्ती और गीले खाने का पानी छन्नी में निथारकर ही फलों के छिलके व बचा खाना हरे डिब्बे में डालें।",
        fix_what_en: "Separate liquid before binning wet waste.",
        fix_how_en: "Keep a small sink strainer beside your cutting board. Shake off water and peel off any plastic sticker or rubber band.",
        fix_bin_en: "Drop directly into the Green Wet Bin (compostable stream).",
        fix_what_hi: "गीले कचरे से पानी पहले अलग करें।",
        fix_how_hi: "सब्ज़ी काटने की जगह के पास छोटी छन्नी रखें। अतिरिक्त पानी निथारें और रैपर हटा दें।",
        fix_bin_hi: "सीधे हरे गीले डिब्बे में डालें।"
      },
      {
        id: "chk-dry-prep",
        stream: "dry",
        en: "Empty, rinse and dry bottles, milk cartons and jars, then flatten clean cardboard boxes before placing in the Blue dry bin.",
        hi: "बोतलें, डिब्बे और जार खाली करके धोकर सुखाएँ तथा साफ़ गत्ते को चपटा करके नीले डिब्बे में रखें।",
        fix_what_en: "Keep all recyclables clean, dry and flat.",
        fix_how_en: "Swish empty bottles with a little water, air-dry upside down, and fold delivery cartons flat.",
        fix_bin_en: "Place inside the Blue Dry Bin (recyclable stream).",
        fix_what_hi: "सभी सूखे कचरे को साफ़, सूखा और चपटा रखें।",
        fix_how_hi: "बोतल धोकर सुखाएँ और गत्ते को चपटा कर दें।",
        fix_bin_hi: "नीले सूखे डिब्बे में रखें।"
      },
      {
        id: "chk-packaging-check",
        stream: "unknown",
        en: "Inspect food-stained or greasy delivery boxes and multi-layer wrappers separately; never mix oil-soaked paper with clean dry recyclables.",
        hi: "तेल लगे पिज़्ज़ा बॉक्स या खाने से सने रैपर अलग जाँचें; चिकनाई लगा कागज़ कभी साफ़ सूखे कचरे में न मिलाएँ।",
        fix_what_en: "Stop grease from ruining an entire dry batch.",
        fix_how_en: "Tear off the clean lid for the Blue bin and hold the oil-stained bottom piece separate to verify locally.",
        fix_bin_en: "Keep oily packaging out of clean Dry.",
        fix_what_hi: "तेल को साफ़ कागज़ में मिलने से रोकें।",
        fix_how_hi: "साफ़ ऊपरी हिस्सा नीले डिब्बे में डालें और तेल लगा हिस्सा अलग रखें।",
        fix_bin_hi: "तेल सना गत्ता साफ़ सूखे डिब्बे में न डालें।"
      },
      {
        id: "chk-sanitary-wrap",
        stream: "sanitary",
        en: "Keep spare newspaper near the covered Red bin and wrap every used sanitary pad or diaper securely before disposal.",
        hi: "ढक्कन वाले लाल डिब्बे के पास पुराना अखबार रखें और हर इस्तेमाल किए पैड या डायपर को अच्छी तरह लपेटकर डालें।",
        fix_what_en: "Protect sanitation workers with secure wrapping.",
        fix_how_en: "Fold tightly inside spare newspaper or its disposal pouch before dropping in.",
        fix_bin_en: "Place strictly in the covered Red Sanitary Bin.",
        fix_what_hi: "सफ़ाईकर्मियों की सुरक्षा के लिए हमेशा लपेटें।",
        fix_how_hi: "पुराने अखबार या पाउच में कसकर लपेटकर डालें।",
        fix_bin_hi: "ढक्कन वाले लाल सैनिटरी डिब्बे में डालें।"
      },
      {
        id: "chk-special-isolate",
        stream: "special-care",
        en: "Store spent batteries, fused CFL bulbs and expired medicines dry and high out of children’s reach in a separate Black special-care box.",
        hi: "पुरानी बैटरी, खराब सीएफ़एल (CFL) बल्ब और एक्सपायर्ड दवाइयाँ बच्चों से दूर अलग सूखे काले डिब्बे में रखें।",
        fix_what_en: "Isolate toxic domestic items from kitchen bins.",
        fix_how_en: "Store dry on a high shelf in a closed box so battery terminals stay apart and bulbs do not shatter.",
        fix_bin_en: "Black Special Care box + verify authorised drop-off point.",
        fix_what_hi: "खतरनाक कचरे को रसोई से अलग रखें।",
        fix_how_hi: "बंद सूखे डिब्बे में ऊँचे शेल्फ़ पर सुरक्षित रखें।",
        fix_bin_hi: "काले विशेष देखभाल डिब्बे में रखें व अधिकृत केंद्र पक्का करें।"
      },
      {
        id: "chk-handover-confirm",
        stream: "all",
        en: "Hand over segregated Wet and Dry streams separately at collection, inform crew about wrapped sanitary packets, and confirm your locality timings.",
        hi: "गाड़ी आने पर गीला और सूखा कचरा अलग-अलग दें, लपेटे गए सैनिटरी पैकेट की जानकारी दें और अपने इलाके का समय पक्का करें।",
        fix_what_en: "Keep home segregation intact at doorstep handover.",
        fix_how_en: "Empty Green and Blue into separate hoppers, alert crew to wrapped sanitary packets, and hold batteries for authorised collection.",
        fix_bin_en: "Confirm your locality’s exact pickup timing with your municipal corporation.",
        fix_what_hi: "घर की छँटाई को गाड़ी में देते समय भी अलग रखें।",
        fix_how_hi: "गीला और सूखा अलग खानों में दें और सैनिटरी पैकेट बताकर दें।",
        fix_bin_hi: "अपने नगर निगम से इलाके का सटीक समय पक्का करें।"
      }
    ]
  }

  function renderChecklist() {
    if (!checklistEl) return
    const lang = isHi() ? "hi" : "en"
    const bullets = getChecklistBullets()

    // Populate blank weekly Mon-Sun print table
    if (weeklyTbody) {
      weeklyTbody.replaceChildren()
      for (const b of bullets) {
        const tr = document.createElement("tr")
        const tdH = document.createElement("td")
        tdH.className = "wk-habit"
        tdH.textContent = "• " + (b[lang] || b.en)
        tr.append(tdH)
        for (let d = 0; d < 7; d++) {
          const td = document.createElement("td")
          td.className = "wk-box"
          tr.append(td)
        }
        weeklyTbody.append(tr)
      }
    }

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
      tickBtn.textContent = "✓"
      tickBtn.title = "Already doing this"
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
      crossBtn.textContent = "✗"
      crossBtn.title = "Need help — show exact steps"
      crossBtn.setAttribute("aria-pressed", mark === "cross" ? "true" : "false")
      crossBtn.onclick = () => {
        state.marks[item.id] = state.marks[item.id] === "cross" ? "" : "cross"
        persistMarks()
        renderChecklist()
      }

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
    const bullets = getChecklistBullets()
    const lang = isHi() ? "hi" : "en"
    const rows = bullets.map(b =>
      `<tr><td style="text-align:left;padding:10px;border:1.5px solid #222">• ${b[lang] || b.en}</td>` +
      "<td></td>".repeat(7) + "</tr>"
    ).join("")
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Kitchen Garbage Sorting · Weekly Fridge Template</title>
<style>body{font-family:system-ui,sans-serif;max-width:900px;margin:24px auto;padding:0 16px;color:#1e1815}
h1{margin:0;font-size:28px;color:#164e28;text-transform:uppercase;letter-spacing:.03em}
p{margin:6px 0 18px;color:#554a42;font-size:13px}
table{width:100%;border-collapse:collapse}th,td{border:1.5px solid #222;padding:9px 8px;text-align:center;font-size:13px}
th{background:#f1f7f2;text-transform:uppercase;font-size:11px}</style></head>
<body><h1>Kitchen Garbage Sorting</h1><p>Weekly Household Fridge Template · Tick ✓ or ✗ each day · SWM Rules 2026</p>
<table><thead><tr><th style="text-align:left;width:58%">Daily Kitchen Habits</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th><th>Sun</th></tr></thead><tbody>${rows}</tbody></table>
<p style="margin-top:14px">Confirm your locality’s exact pickup timing and authorised battery drop-off points with your municipal corporation before handover.</p></body></html>`
    const blob = new Blob([html], { type: "text/html;charset=utf-8" })
    const a = document.createElement("a")
    a.href = URL.createObjectURL(blob)
    a.download = "kitchen-garbage-sorting-weekly-template.html"
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    window.bcToast?.("Blank weekly diary template downloaded — open & print anytime!", { type: "success", title: "Weekly Template Saved" })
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

    const resetKitchenBtn = find("#sr-world-reset")
    if (resetKitchenBtn) {
      resetKitchenBtn.onclick = () => {
        state.sortedIds.clear()
        state.selectedItemId = null
        setHoverBin(null)
        if (dropFeedback) dropFeedback.hidden = true
        renderScatteredItems()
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
      window.bcToast?.("Weekly blank fridge template ready — pick 'Save as PDF' or print!", { type: "info", title: "Weekly Diary Template" })
      window.print()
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
