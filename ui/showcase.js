function setupShowcase(page) {
  const host=page.closest(".shell")
  const hi=()=>host.dataset.lang==="hi"
  const {groupsHi,hindi}=binTranslations
  let visit=Math.floor(Math.random()*100)
  const find = selector => page.querySelector(selector)
  const signal = page.closest(".shell").listeners.signal
  const band = find("#bin-showcase")
  const frame = find(".showcase-frame")
  const main = find("#sc-main")
  const catalog = JSON.parse(find("#catalog-data").textContent)
  const streams = Object.keys(binPaint)
  const last = streams.length - 1
  const meta = {
    Wet: ["green", "Wet waste", "Put fruit peels, tea leaves and leftovers in the green bin. Remove wrappers and drain excess liquid first."],
    Dry: ["blue", "Dry waste", "Keep paper, cardboard and packaging clean and dry. Empty bottles and jars before you set them aside."],
    Sanitary: ["red", "Sanitary waste", "Wrap used pads and diapers securely. Keep them separate from food scraps and dry recyclables."],
    "Special care": ["black", "Special care", "Keep batteries, expired medicines and bulbs separate from regular waste. Take spent batteries to an authorised collector."]
  }
  const image = name => "/app/static/bins/" + meta[name][0] + ".webp"
  const waypoints = streams.map((_,i) => {
    const marker = document.createElement("span")
    marker.className = "sc-waypoint"
    marker.style.top = "calc(var(--step) * " + i + ")"
    band.append(marker)
    return marker
  })
  let selected = -1, progress = 0, draw, settleTimer, jump
  const angles = streams.map(() => -.36)
  const choices = [0,1,2].map(() => {
    const button = document.createElement("button")
    button.type = "button"
    button.innerHTML = '<img alt=""><span></span>'
    button.onclick = () => choose(button.dataset.scBin)
    find(".sc-choices").append(button)
    return button
  })
  function choose(name) {
    const index = streams.indexOf(name)
    if (index < 0) return
    clearTimeout(settleTimer)
    measure()
    // Direct choices travel straight to their destination, skipping unrelated bins.
    jump = Math.abs(selected - index) > 1 ? {from:selected, to:index, amount:0} : null
    progress = index
    update(index)
    waypoints[index].scrollIntoView({block:"start", behavior:"instant"})
    draw?.()
  }
  for (const row of page.querySelectorAll("[data-jump-stream]")) {
    row.onclick = () => {
      choose(row.dataset.jumpStream)
      main.focus({preventScroll:true})
    }
  }
  function example(item,label) {
    const button = document.createElement("button")
    button.type = "button"
    button.textContent = label
    button.onclick = () => {
      find(".hero-band").scrollIntoView({block:"start",behavior:"instant"})
      if (find("#search").hidden) {
        find("#confirm").focus({preventScroll:true})
        return
      }
      const input = find("#search input")
      input.value = item
      input.dispatchEvent(new Event("input",{bubbles:true}))
      input.focus({preventScroll:true})
    }
    return button
  }
  function update(index) {
    if (index === selected) return
    if(selected!==-1)visit++
    selected = index
    const name = streams[index]
    const items = catalog.filter(item => item.category === name)
    const [,title,copy] = meta[name]
    band.dataset.stream = name.toLowerCase().replace(" ","-")
    find("#sc-title").textContent = hi()?hindi[name][0]+" कचरा":title
    find("#sc-copy").textContent = hi()?hindi[name][1]:copy
    main.querySelector("img").src = image(name)
    main.setAttribute("aria-label", name + (main.disabled ? " bin preview" : " bin lid"))
    if (!main.disabled) main.setAttribute("aria-pressed","true")
    const remaining = streams.filter(other => other !== name)
    choices.forEach((button,i) => {
      button.dataset.scBin = remaining[i]
      button.querySelector("span").textContent = hi()?hindi[remaining[i]][0]:remaining[i]
      button.querySelector("img").src = image(remaining[i])
    })
    const link = find("#sc-open-cat")
    link.href = "/bins?stream=" + encodeURIComponent(name)
    link.textContent = hi()?`सभी ${items.length} चीज़ें देखें`:"Browse all " + items.length + " items"
    const source = find("#sc-source")
    source.textContent=hi()?"आधिकारिक नियम ↗":"Official rules ↗"
    source.hidden = !items[0]?.sources.length
    if (!source.hidden) source.href = items[0].sources[0]
    const graph = find("#sc-graph")
    const chips = find("#sc-chips")
    graph.replaceChildren()
    chips.replaceChildren()
    const groups = new Map()
    for (const item of items) {
      if (!groups.has(item.group)) groups.set(item.group,[])
      groups.get(item.group).push(item)
    }
    for (const [group, entries] of groups) {
      const row = document.createElement("div")
      const share = Math.round(100*entries.length/items.length)
      row.innerHTML = "<span></span><b></b><i></i>"
      row.firstChild.textContent = hi()?groupsHi[group]:group
      row.children[1].textContent = entries.length + (hi()?" चीज़ें":entries.length === 1 ? " item" : " items") + " · " + share + "%"
      row.lastChild.style.setProperty("--share", share + "%")
      graph.append(row)
      const pool=entries.filter(e=>e.item.length<=44)
      const chosen=pool.length?pool[visit%pool.length]:entries[visit%entries.length]
      if (chips.childElementCount < 2) chips.append(example(chosen.item,hi()?chosen.hi:chosen.item))
    }
  }
  // Pin only when every control fits. Short screens retain direct selection.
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
    const next = Math.min(last, Math.max(0, last*offset/travel))
    if (Math.abs(next-progress) < .0001) return
    if (jump && Math.abs(next-jump.to) > .01) jump = null
    progress = next
    update(Math.round(next))
    draw?.()
    // Finish a partial wheel or touch gesture without moving the document for the user.
    clearTimeout(settleTimer)
    settleTimer = setTimeout(() => {
      progress = selected
      draw?.()
    }, 130)
  }
  host.addEventListener("bc-lang-change",()=>{
    const previous=selected
    selected=-1
    update(previous)
  },{signal})
  update(0)
  const size = new ResizeObserver(measure)
  size.observe(frame)
  signal.addEventListener("abort", () => {
    clearTimeout(settleTimer)
    size.disconnect()
  }, {once:true})
  window.addEventListener("resize", measure, {signal})
  let scheduled = false
  document.addEventListener("scroll", () => {
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(() => {
      scheduled = false
      if (!signal.aborted) readPosition()
    })
  }, {signal, passive:true, capture:true})
  turnModel(main, delta => {
    angles[selected] += delta
    draw?.()
  }, () => {
    main.setAttribute("aria-pressed", main.getAttribute("aria-pressed") !== "true")
    draw?.()
  })
  modelScene(find(".sc-stage canvas"),5.4,7,context => {
    draw = context.draw
    const bins = streams.map(name => buildBin(context.tools, context.scene, name))
    let position = progress
    // At each stop the other bins occupy three equally spaced positions below the main one.
    function pose(i, stop) {
      if (i === stop) return [0,-1.03,1.23]
      const slot = i < stop ? i : i-1
      return [(slot-1)*1.8,-3.18,.44]
    }
    return blend => {
      let from, to, fraction, moving
      if (jump) {
        from = jump.from
        to = jump.to
        moving = approach(jump,"amount",1,blend)
        fraction = jump.amount
        position = to
        if (!moving) jump = null
      } else {
        position += (progress-position)*blend
        if (Math.abs(progress-position) < .001) position = progress
        moving = position !== progress
        from = Math.floor(position)
        to = Math.min(last,from+1)
        fraction = position-from
      }
      const t = Math.min(1,Math.max(0,(fraction-.16)/.68))
      const arc = Math.sin(t*Math.PI)
      bins.forEach(({body,root,lid},i) => {
        const a = pose(i,from), b = pose(i,to)
        const lerp = k => a[k]+(b[k]-a[k])*t
        const bend = i === from ? arc : i === to ? -arc : 0
        root.position.set(lerp(0)+bend*1.05,lerp(1)+.38*Math.abs(bend),0)
        root.scale.setScalar(lerp(2))
        body.rotation.y = angles[i]+bend*1.9
        const open = i === selected && main.getAttribute("aria-pressed") === "true"
        moving = approach(lid.rotation,"x",open ? -.78 : 0,blend) || moving
      })
      return moving
    }
  }).then(ready => {
    if (ready) return
    main.disabled = true
    main.setAttribute("aria-label", "Still bin preview")
    main.removeAttribute("aria-pressed")
    find(".sc-hint").textContent = "Select a bin to see its items."
  })
}
