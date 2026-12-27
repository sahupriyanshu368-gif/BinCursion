function setupShowcase(page) {
  const host = page.closest(".shell")
  const hi = () => host.dataset.lang === "hi"
  const { hindi } = binTranslations
  const find = selector => page.querySelector(selector)
  const signal = page.closest(".shell").listeners.signal
  const band = find("#bin-showcase")
  const frame = find(".showcase-frame")
  const main = find("#sc-main")
  const streams = Object.keys(binPaint)
  const last = streams.length - 1

  const STREAM_GUIDE = {
    Wet: {
      img: "green",
      enTitle: "Wet waste",
      hiTitle: "गीला कचरा (हरा डिब्बा)",
      enCopy: "Biodegradable kitchen and garden waste that can be composted or turned into bio-CNG when kept free of plastics.",
      hiCopy: "सड़ने योग्य रसोई और बगीचे का कचरा, जिसे प्लास्टिक से अलग रखने पर खाद या बायो-सीएनजी बनाया जा सकता है।",
      ctaEn: "Explore wet bin in 3D →",
      ctaHi: "हरा डिब्बा 3D में देखें →",
      source: "https://swm.cpcb.gov.in/images/solid-waste-management-rules-2026.pdf#page=81",
      facts: [
        { kEn: "What goes in", kHi: "इसमें क्या डालें", vEn: "Fruit and vegetable peels, cooked food leftovers, loose tea leaves, coffee grounds, eggshells, and wilted flowers.", vHi: "फलों और सब्ज़ियों के छिलके, बचा हुआ खाना, चायपत्ती, कॉफ़ी का बुरादा, अंडे के छिलके और सूखे फूल।" },
        { kEn: "How to prepare", kHi: "डालने से पहले तैयारी", vEn: "Drain extra gravy, dal, or tea liquid in a sink strainer first. Remove rubber bands, foil, and wrappers.", vHi: "दाल, तरी या चाय का अतिरिक्त पानी सिंक की जाली में निथार लें। रबर बैंड, फ़ॉइल और रैपर हटा दें।" },
        { kEn: "Keep out", kHi: "क्या न डालें", vEn: "Plastic carry bags, milk pouches, diapers, pads, broken glass, or spent batteries.", vHi: "प्लास्टिक की थैलियाँ, दूध के पाउच, डायपर, पैड, टूटा काँच या पुरानी बैटरियाँ।" }
      ]
    },
    Dry: {
      img: "blue",
      enTitle: "Dry waste",
      hiTitle: "सूखा कचरा (नीला डिब्बा)",
      enCopy: "Clean, moisture-free recyclables like paper, cardboard, plastics, metal, and intact glass that retain recycling value.",
      hiCopy: "साफ़ और बिना नमी वाला रीसाइकल होने योग्य कचरा जैसे कागज़, गत्ता, प्लास्टिक, धातु और साबुत काँच।",
      ctaEn: "Explore dry bin in 3D →",
      ctaHi: "नीला डिब्बा 3D में देखें →",
      source: "https://swm.cpcb.gov.in/images/solid-waste-management-rules-2026.pdf#page=81",
      facts: [
        { kEn: "What goes in", kHi: "इसमें क्या डालें", vEn: "Newspapers, notebooks, flattened cartons, rinsed PET bottles, clean milk pouches, metal tins, and glass jars.", vHi: "अख़बार, कॉपियाँ, चपटे गत्ते, धुली प्लास्टिक बोतलें, साफ़ दूध की थैलियाँ, धातु के डिब्बे और काँच के जार।" },
        { kEn: "How to prepare", kHi: "डालने से पहले तैयारी", vEn: "Empty liquids, rinse food containers quickly, and let them dry completely. Fold boxes flat to save space.", vHi: "तरल खाली कर डिब्बों को हल्का धोएँ और पूरा सुखा लें। जगह बचाने के लिए गत्ते के डिब्बे चपटा मोड़ दें।" },
        { kEn: "Keep out", kHi: "क्या न डालें", vEn: "Wet food scraps, oil-soaked paper or greasy pizza bottoms, used tissues, and sanitary pads.", vHi: "गीला खाना, तेल से सना कागज़ या चिपचिपा पिज़्ज़ा बॉक्स, इस्तेमाल टिश्यू और सैनिटरी पैड।" }
      ]
    },
    Sanitary: {
      img: "red",
      enTitle: "Sanitary waste",
      hiTitle: "सैनिटरी कचरा (लाल डिब्बा)",
      enCopy: "Personal hygiene waste that must be wrapped securely and kept apart to protect sanitation workers and prevent contamination.",
      hiCopy: "व्यक्तिगत स्वच्छता से जुड़ा कचरा जिसे सफ़ाईकर्मियों की सुरक्षा के लिए अच्छी तरह लपेटकर अलग रखना ज़रूरी है।",
      ctaEn: "Explore sanitary bin in 3D →",
      ctaHi: "लाल डिब्बा 3D में देखें →",
      source: "https://swm.cpcb.gov.in/images/solid-waste-management-rules-2026.pdf#page=82",
      facts: [
        { kEn: "What goes in", kHi: "इसमें क्या डालें", vEn: "Used disposable menstrual pads, baby and adult diapers, tampons, soiled bandages, and cotton swabs.", vHi: "इस्तेमाल किए गए सैनिटरी पैड, बच्चों व बड़ों के डायपर, टैम्पोन, गंदी पट्टियाँ और रूई के फाहे।" },
        { kEn: "How to prepare", kHi: "डालने से पहले तैयारी", vEn: "Wrap every item tightly in newspaper or a marked paper pouch before placing it inside a covered red bin.", vHi: "हर वस्तु को अख़बार या चिह्नित कागज़ के लिफ़ाफ़े में कसकर लपेटकर ढक्कन वाले लाल डिब्बे में डालें।" },
        { kEn: "Keep out", kHi: "क्या न डालें", vEn: "Never mix into wet or dry bins, and never flush pads, wipes, or diapers down household drains.", vHi: "इसे कभी गीले या सूखे डिब्बे में न मिलाएँ, और पैड या डायपर को कभी टॉयलेट में न बहाएँ।" }
      ]
    },
    "Special care": {
      img: "black",
      enTitle: "Special care",
      hiTitle: "विशेष देखभाल (काला डिब्बा)",
      enCopy: "Domestic hazardous and e-waste items that can leak heavy metals, spark compactor fires, or cause chemical harm if binned normally.",
      hiCopy: "घरेलू खतरनाक और ई-कचरा जो सामान्य कचरे में जाने पर ज़हरीले रसायन फैला सकता है या गाड़ी में आग लगा सकता है।",
      ctaEn: "Explore special care bin in 3D →",
      ctaHi: "काला डिब्बा 3D में देखें →",
      source: "https://eprbattery.cpcb.gov.in/upload/adminDoc/Battery-WasteManagementRules-2022.pdf#page=30",
      facts: [
        { kEn: "What goes in", kHi: "इसमें क्या डालें", vEn: "Spent AA/AAA and button batteries, expired medicines, fused CFL bulbs and tube lights, paint cans, and small e-waste.", vHi: "पुरानी AA/AAA व बटन बैटरियाँ, एक्सपायर दवाएँ, फ़्यूज़ सीएफ़एल व ट्यूबलाइट, पेंट के डिब्बे और छोटा ई-कचरा।" },
        { kEn: "How to prepare", kHi: "डालने से पहले तैयारी", vEn: "Store dry in a rigid box out of children’s reach. Tape battery ends apart and keep bulbs wrapped so they do not shatter.", vHi: "बच्चों से दूर एक सूखे मज़बूत डिब्बे में रखें। बैटरी के सिरे अलग रखें और बल्ब को टूटने से बचाकर लपेटें।" },
        { kEn: "Handover", kHi: "कचरा कैसे दें", vEn: "Hand over only to an authorised battery, e-waste, or municipal hazard collector. Confirm your local drop-off point first.", vHi: "केवल अधिकृत बैटरी, ई-कचरा या नगर निगम के विशेष संग्रह केंद्र को ही दें। देने से पहले स्थानीय केंद्र पक्का करें।" }
      ]
    }
  }

  const image = name => "/app/static/bins/" + STREAM_GUIDE[name].img + ".webp"
  const waypoints = streams.map((_, i) => {
    const marker = document.createElement("span")
    marker.className = "sc-waypoint"
    marker.style.top = "calc(var(--step) * " + i + ")"
    band.append(marker)
    return marker
  })
  let selected = -1, progress = 0, draw, settleTimer, jump
  const angles = streams.map(() => -.36)
  const choices = [0, 1, 2].map(() => {
    const button = document.createElement("button")
    button.type = "button"
    button.innerHTML = '<img alt="" loading="lazy" decoding="async"><span></span>'
    button.onclick = () => choose(button.dataset.scBin)
    find(".sc-choices").append(button)
    return button
  })

  function choose(name) {
    const index = streams.indexOf(name)
    if (index < 0) return
    clearTimeout(settleTimer)
    measure()
    jump = Math.abs(selected - index) > 1 ? { from: selected, to: index, amount: 0 } : null
    progress = index
    update(index)
    waypoints[index].scrollIntoView({ block: "start", behavior: "instant" })
    draw?.()
  }

  for (const row of page.querySelectorAll("[data-jump-stream]")) {
    row.onclick = () => {
      choose(row.dataset.jumpStream)
      main.focus({ preventScroll: true })
    }
  }

  function update(index) {
    if (index === selected) return
    selected = index
    const name = streams[index]
    const info = STREAM_GUIDE[name]
    const isHindi = hi()
    band.dataset.stream = name.toLowerCase().replace(" ", "-")
    find("#sc-title").textContent = isHindi ? info.hiTitle : info.enTitle
    find("#sc-copy").textContent = isHindi ? info.hiCopy : info.enCopy
    main.querySelector("img").src = image(name)
    main.setAttribute("aria-label", name + (main.disabled ? " bin preview" : " bin lid"))
    if (!main.disabled) main.setAttribute("aria-pressed", "true")

    const remaining = streams.filter(other => other !== name)
    choices.forEach((button, i) => {
      button.dataset.scBin = remaining[i]
      button.querySelector("span").textContent = isHindi ? hindi[remaining[i]][0] : remaining[i]
      button.querySelector("img").src = image(remaining[i])
    })

    const link = find("#sc-open-cat")
    link.href = "/bins?stream=" + encodeURIComponent(name)
    link.textContent = isHindi ? info.ctaHi : info.ctaEn

    const source = find("#sc-source")
    source.textContent = isHindi ? "आधिकारिक नियम ↗" : "Official rules ↗"
    source.hidden = !info.source
    if (info.source) source.href = info.source

    const factsWrap = find("#sc-facts")
    if (factsWrap) {
      factsWrap.replaceChildren()
      const icons = ["✓", "→", "✕"]
      info.facts.forEach((f, idx) => {
        const row = document.createElement("div")
        row.className = "sc-fact-row"
        row.dataset.kind = idx === 2 ? "out" : idx === 1 ? "prep" : "in"
        const head = document.createElement("div")
        head.className = "sc-fact-head"
        const badge = document.createElement("span")
        badge.className = "sc-fact-badge"
        badge.setAttribute("aria-hidden", "true")
        badge.textContent = icons[idx] || "•"
        const k = document.createElement("strong")
        k.textContent = isHindi ? f.kHi : f.kEn
        head.append(badge, k)
        const v = document.createElement("p")
        v.textContent = isHindi ? f.vHi : f.vEn
        row.append(head, v)
        factsWrap.append(row)
      })
    }
  }

  function measure() {
    const nav = parseFloat(getComputedStyle(page).getPropertyValue("--nav"))
    const fits = frame.offsetHeight + nav <= innerHeight + 1
    band.classList.toggle("sc-pinned", fits)
    readPosition()
  }

  function readPosition() {
    const travel = band.offsetHeight - frame.offsetHeight
    if (travel < 1) {
      progress = selected
      draw?.()
      return
    }
    const offset = parseFloat(getComputedStyle(frame).top) - band.getBoundingClientRect().top
    const next = Math.min(last, Math.max(0, last * offset / travel))
    if (Math.abs(next - progress) < .0001) return
    if (jump && Math.abs(next - jump.to) > .01) jump = null
    progress = next
    update(Math.round(next))
    draw?.()
    clearTimeout(settleTimer)
    settleTimer = setTimeout(() => {
      progress = selected
      draw?.()
    }, 130)
  }

  host.addEventListener("bc-lang-change", () => {
    const previous = selected
    selected = -1
    update(previous)
  }, { signal })
  update(0)

  const size = new ResizeObserver(measure)
  size.observe(frame)
  signal.addEventListener("abort", () => {
    clearTimeout(settleTimer)
    size.disconnect()
  }, { once: true })
  window.addEventListener("resize", measure, { signal })

  let scheduled = false
  document.addEventListener("scroll", () => {
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(() => {
      scheduled = false
      if (!signal.aborted) readPosition()
    })
  }, { signal, passive: true, capture: true })

  turnModel(main, delta => {
    angles[selected] += delta
    draw?.()
  }, () => {
    main.setAttribute("aria-pressed", main.getAttribute("aria-pressed") !== "true")
    draw?.()
  })

  modelScene(find(".sc-stage canvas"), 5.4, 7, context => {
    draw = context.draw
    const bins = streams.map(name => buildBin(context.tools, context.scene, name))
    let position = progress
    function pose(i, stop) {
      if (i === stop) return [0, -1.03, 1.23]
      const slot = i < stop ? i : i - 1
      return [(slot - 1) * 1.8, -3.18, .44]
    }
    return blend => {
      let from, to, fraction, moving
      if (jump) {
        from = jump.from
        to = jump.to
        moving = approach(jump, "amount", 1, blend)
        fraction = jump.amount
        position = to
        if (!moving) jump = null
      } else {
        position += (progress - position) * blend
        if (Math.abs(progress - position) < .001) position = progress
        moving = position !== progress
        from = Math.floor(position)
        to = Math.min(last, from + 1)
        fraction = position - from
      }
      const t = Math.min(1, Math.max(0, (fraction - .16) / .68))
      const arc = Math.sin(t * Math.PI)
      bins.forEach(({ body, root, lid }, i) => {
        const a = pose(i, from), b = pose(i, to)
        const lerp = k => a[k] + (b[k] - a[k]) * t
        const bend = i === from ? arc : i === to ? -arc : 0
        root.position.set(lerp(0) + bend * 1.05, lerp(1) + .38 * Math.abs(bend), 0)
        root.scale.setScalar(lerp(2))
        body.rotation.y = angles[i] + bend * 1.9
        const open = i === selected && main.getAttribute("aria-pressed") === "true"
        moving = approach(lid.rotation, "x", open ? -.78 : 0, blend) || moving
      })
      return moving
    }
  }).then(ready => {
    if (ready) return
    main.disabled = true
    main.setAttribute("aria-label", "Still bin preview")
    main.removeAttribute("aria-pressed")
    find(".sc-hint").textContent = hi() ? "जानकारी देखने के लिए डिब्बा चुनें।" : "Select a bin to read its guidelines."
  })
}
