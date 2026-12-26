function renderPage({ parentElement, data, setStateValue }) {
  const find = selector => parentElement.querySelector(selector)
  const page = find(".page")
  const input = find("input")
  const results = find("#results")
  const intro = find("#intro")
  const area = find("#area")
  const state = page.guideState ??= { seq: 0, query: "", ward: "" }

  function clear() {
    clearTimeout(state.timer)
    state.seq++
    results.replaceChildren()
  }

  function send(extra = {}) {
    clear()
    setStateValue("event", { seq: state.seq, ward: state.ward, query: state.query, ...extra })
  }

  function element(tag, text) {
    const node = document.createElement(tag)
    node.textContent = text
    results.append(node)
    return node
  }

  function action(label, handler, type = "option") {
    const button = element("button", label)
    button.className = type
    button.onclick = handler
    return button
  }

  function search(query) {
    input.value = query
    state.query = query
    if (query.trim().length >= 2) send()
    else input.focus()
  }

  function unknown() {
    element("h2", "Unknown item")
    element("p", "We couldn’t verify a disposal rule. Try a more specific name or check with your local waste collector.")
  }

  function clarify(match) {
    clear()
    element("h2", "Does this describe your item?")
    element("p", match.item)
    action("Yes, show guidance", () => send({ id: match.id, confirmed: true }), "primary").focus()
    action("I’m not sure", () => { clear(); unknown() })
  }

  if (!state.ready) {
    state.ready = true
    find("#ward-48").onclick = () => {
      area.click()
      if (state.ward === "48") input.focus()
      else find("#confirm").click()
    }
    find("#other-ward").onclick = () => {
      area.click()
      clear()
      state.ward = ""
      input.value = state.query = ""
      find("#wards").hidden = false
      find("#search").hidden = find("aside").hidden = true
      find("#ward-label").textContent = "Select ward"
      find("#ward-48").setAttribute("aria-pressed", "false")
      find("#other").click()
      find("#other").focus()
    }
    find("#other").onclick = () => {
      intro.textContent = "Only Ward 48 in Bhopal is covered right now. Please check with your local waste collector."
    }
    find("#confirm").onclick = () => {
      state.ward = "48"
      send()
    }
    input.oninput = () => {
      clear()
      state.query = input.value
      if (state.query.trim().length >= 2) state.timer = setTimeout(() => send(), 250)
    }
    find("form").onsubmit = event => {
      event.preventDefault()
      search(input.value)
    }
    const quick = find(".quick")
    for (const name of ["Battery", "Banana peel", "Newspaper", "Plastic bottle", "Sanitary pad"]) {
      const button = document.createElement("button")
      button.textContent = name
      button.onclick = () => { search(name); input.focus() }
      quick.append(button)
    }
  }

  if (data?.seq !== state.seq || data.coverage !== "confirmed") return
  if (!find("#wards").hidden) {
    find("#wards").hidden = true
    find("#search").hidden = find("aside").hidden = false
    intro.textContent = "Search in English, Hindi or Hinglish."
    find("#ward-label").textContent = "Ward 48"
    find("#ward-48").setAttribute("aria-pressed", "true")
    input.focus()
  }
  results.replaceChildren()
  if (data.category) {
    element("h2", data.category)
    element("p", data.item)
    if (data.category === "Special care") element("p", "Keep separate from regular waste. Use an authorised collector.")
    if (data.category === "Sanitary") element("p", "Wrap securely and keep separate.")
    element("p", "Ward 48 handover point and pickup time are unverified.")
    data.sources.forEach((url, index) => {
      const link = element("a", index ? "Battery rules ↗" : "Official source ↗")
      link.href = url
      link.target = "_blank"
      link.rel = "noopener noreferrer"
    })
    action("Search again", () => { clear(); search("") })
  } else if (state.query.trim()) {
    if (!data.matches.length) unknown()
    else {
      element("h2", "Choose your item")
      for (const match of data.matches) action(match.item, () => clarify(match))
    }
  }
}
