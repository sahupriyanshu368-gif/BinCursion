const categories = ["Wet","Dry","Sanitary","Special care"]
const glyphs = ["\ue2da","\ue75a","\ue210","\ue4e0"]

function renderPage({parentElement, data, setStateValue}) {
  const page = parentElement.querySelector(".catalog")
  const find = selector => page.querySelector(selector)
  const state = page.state ??= {seq:0, first:true}
  const input = find("input")
  const select = find("select")
  const receipt = find(".receipt")
  const matches = find(".matches")
  const save = find(".save")
  const scroll = to => find(to).scrollIntoView({block:"center"})
  function add(parent, tag, text) {
    const node = document.createElement(tag)
    node.textContent = text
    parent.append(node)
    return node
  }
  function request(category, id, query = "", delay = 0) {
    clearTimeout(state.timer)
    const event = {seq:++state.seq, category, id, query}
    if (input.value !== query) input.value = query
    matches.replaceChildren()
    receipt.textContent = "Looking up the rule…"
    find("strong").textContent = "Searching…"
    find(".channel").textContent = ""
    select.disabled = save.disabled = true
    select.replaceChildren()
    page.querySelectorAll(".next,.prev,.shuffle").forEach(el => el.disabled = true)
    state.timer = setTimeout(() => setStateValue("event", event), delay)
  }
  if (state.first) {
    state.first = false
    const examples = ["Food scraps", "Paper and packaging", "Personal hygiene", "Batteries and more"]
    page.querySelectorAll(".tile").forEach((tile, i) => {
      const name = categories[i]
      add(tile,"i",glyphs[i])
      const copy = add(tile,"span","")
      add(copy,"b",name)
      add(copy,"small",examples[i])
      add(tile,"span",data.counts[name] + " ↗")
      const pin = add(find(".controls"),"button",name)
      pin.onclick = () => request(name)
      tile.onclick = () => { request(name); scroll(".station") }
    })
    find(".browse").onclick = () => { request("Wet"); scroll(".station") }
    find(".back").onclick = () => { scroll(".intro"); input.focus({preventScroll:true}) }
    state.seq = data.seq
    input.value = data.query
  }
  if (data.seq !== state.seq) return
  const {category, options, rule, query} = data
  input.oninput = () => request(category, null, input.value, 230)
  matches.replaceChildren()
  select.replaceChildren()
  receipt.replaceChildren()
  const choose = id => request(category, id, query)
  const current = options.findIndex(x => x.id === rule?.id)
  page.querySelectorAll(".controls button").forEach((button,i) =>
    button.setAttribute("aria-pressed", categories[i] === (rule?.category || (!query && category))))
  if (!rule) select.add(new Option("Select a description", ""))
  options.forEach(({id,label}) => {
    select.add(new Option(label, id, false, id === rule?.id))
    if (query) add(matches,"button",label + " ↗").onclick = () => { choose(id); scroll(".station") }
  })
  if (!options.length) matches.textContent = query.length < 2 ? "Type at least two characters." : "Unknown item. Try a different description."
  select.disabled = !options.length
  select.onchange = () => choose(select.value)
  find(".channel").textContent = rule ? rule.category + "  /  " + (current+1) + " of " + options.length : "Ward 48"
  find("strong").textContent = rule?.item || (options.length ? "Choose an item" : "Unknown item")
  page.querySelectorAll(".next,.prev,.shuffle").forEach(el => el.disabled = !rule || options.length < 2)
  const step = delta => choose(options[(current + delta + options.length) % options.length].id)
  find(".prev").onclick = () => step(-1)
  find(".next").onclick = () => step(1)
  find(".shuffle").onclick = () => step(1 + Math.floor(Math.random() * (options.length - 1)))
  if (page.dataset.view === "account") {
    const list = find(".bookmarks div")
    save.hidden = false
    save.disabled = !rule
    if (!state.saved) {
      state.saved = []
      try {
        const rows = JSON.parse(localStorage.getItem("bc.preview.saved"))
        if (Array.isArray(rows)) state.saved = rows.filter(row => row && categories.includes(row.category) && typeof row.item === "string")
      } catch { /* The preview can also run without storage. */ }
    }
    function refresh() {
      const saved = state.saved.some(row => row.id === rule?.id)
      save.textContent = saved ? "✓ Saved" : "+ Save item"
      save.setAttribute("aria-pressed", saved)
      list.replaceChildren()
      find(".bookmarks").hidden = !state.saved.length
      for (const row of state.saved) {
        add(list,"button",row.item).onclick = () => { request(row.category,row.id); scroll(".station") }
      }
    }
    save.onclick = () => {
      const index = state.saved.findIndex(row => row.id === rule.id)
      if (index >= 0) state.saved.splice(index,1)
      else state.saved.push({id:rule.id, item:rule.item, category:rule.category})
      try { localStorage.setItem("bc.preview.saved", JSON.stringify(state.saved)) }
      catch { find(".bookmarks h2").textContent = "Saved for this preview" }
      refresh()
    }
    refresh()
  }
  if (!rule) {
    receipt.textContent = options.length ? "Select the matching description to see its rule." : "No verified rule found."
    return
  }
  add(receipt,"b",rule.id + "   /   " + rule.category.toUpperCase())
  add(receipt,"p",rule.item)
  if (rule.aliases.length) add(receipt,"p","Also called · " + rule.aliases.join(", "))
  for (const source of rule.sources) {
    const link = add(receipt,"a",source.label + " ↗")
    link.href = source.url
    link.target = "_blank"
    link.rel = "noopener noreferrer"
  }
  add(receipt,"small","Ward 48 · Catalog v" + data.version + " · Local handover " + data.handover)
}
