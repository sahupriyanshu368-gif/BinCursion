const categories = ["Wet", "Dry", "Sanitary", "Special care"]
const glyphs = ["\ue2da", "\ue75a", "\ue210", "\ue4e0"]

function showToast(root, text) {
  const toast = root.querySelector("#ds-toast")
  if (!toast) return
  toast.textContent = text
  toast.hidden = false
  clearTimeout(root._toastTimer)
  root._toastTimer = setTimeout(() => { toast.hidden = true }, 2200)
}

function copyText(root, text, label) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => {})
  }
  showToast(root, label || ("Copied: " + text))
}

function makeCardShell(root, { id, name, source, aiRef, searchText }) {
  const card = document.createElement("article")
  card.className = "spec-card"
  card.dataset.search = (id + " " + name + " " + source + " " + (searchText || "")).toLowerCase()

  const meta = document.createElement("div")
  meta.className = "spec-meta"

  const idBtn = document.createElement("button")
  idBtn.type = "button"
  idBtn.className = "spec-id"
  idBtn.textContent = id
  idBtn.title = "Copy component ID & AI edit reference"
  idBtn.onclick = () => copyText(root, aiRef, "Copied " + id + " AI edit ref")

  const title = document.createElement("h3")
  title.className = "spec-title"
  title.textContent = name

  meta.append(idBtn, title)

  const stage = document.createElement("div")
  stage.className = "spec-stage"

  const foot = document.createElement("div")
  foot.className = "spec-foot"

  const src = document.createElement("span")
  src.textContent = source

  const copyBtn = document.createElement("button")
  copyBtn.type = "button"
  copyBtn.className = "copy-ref-btn"
  copyBtn.textContent = "Copy AI Ref"
  copyBtn.onclick = () => copyText(root, aiRef, "Copied " + id + " ref")

  foot.append(src, copyBtn)
  card.append(meta, stage, foot)
  return { card, stage }
}

function initDesignSystem(root) {
  if (root._dsMounted) return
  root._dsMounted = true

  let registry = {}
  try {
    registry = JSON.parse(root.querySelector("#ds-registry-data").textContent)
  } catch {}

  const find = sel => root.querySelector(sel)
  const nav = find("#ds-nav")
  const sidebar = find("#ds-sidebar")
  const drawerBtn = find("#ds-drawer-btn")
  const backdrop = find("#ds-backdrop")

  /* 1. Build numbered left sidebar nav + scrollspy */
  if (nav && Array.isArray(registry.sections)) {
    nav.replaceChildren()
    for (const sec of registry.sections) {
      const a = document.createElement("a")
      a.href = "#" + sec.id
      a.innerHTML =
        `<span class="nav-num">${sec.num}</span>` +
        `<span>${sec.label}</span>` +
        `<span class="nav-cnt">${sec.count}</span>`
      a.onclick = ev => {
        ev.preventDefault()
        const target = find("#" + sec.id)
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" })
          target.focus({ preventScroll: true })
        }
        setDrawer(false)
      }
      nav.append(a)
    }
  }

  function setDrawer(open) {
    if (!sidebar || !drawerBtn || !backdrop) return
    sidebar.classList.toggle("open", open)
    drawerBtn.setAttribute("aria-expanded", open ? "true" : "false")
    backdrop.hidden = !open
  }
  if (drawerBtn) drawerBtn.onclick = () => setDrawer(!sidebar.classList.contains("open"))
  if (backdrop) backdrop.onclick = () => setDrawer(false)

  /* Scrollspy with native CSS scroll-target-group check + IntersectionObserver fallback */
  const navLinks = Array.from(root.querySelectorAll("#ds-nav a"))
  const sections = Array.from(root.querySelectorAll(".ds-section[id]"))

  function setActiveLink(id) {
    for (const link of navLinks) {
      const active = link.getAttribute("href") === "#" + id
      link.classList.toggle("target-current", active)
      link.setAttribute("aria-current", active ? "true" : "false")
    }
  }

  if (sections.length) {
    setActiveLink(sections[0].id)
    if (CSS.supports && CSS.supports("scroll-target-group: auto")) {
      const syncAria = () => {
        const current = root.querySelector("#ds-nav a:target-current")
        if (current) {
          for (const l of navLinks) l.setAttribute("aria-current", l === current ? "true" : "false")
        }
      }
      document.addEventListener("scrollend", syncAria, { passive: true })
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActiveLink(entry.target.id)
      }
    }, { rootMargin: "-25% 0px -65% 0px", threshold: 0 })
    for (const sec of sections) observer.observe(sec)
  }

  /* 2. Render 01 · Buttons & Triggers */
  const btnGrid = find("#ds-buttons-grid")
  if (btnGrid && Array.isArray(registry.buttons)) {
    btnGrid.replaceChildren()
    for (const item of registry.buttons) {
      const { card, stage } = makeCardShell(root, {
        id: item.id,
        name: item.name,
        source: item.source_file,
        aiRef: `Update ${item.id} (${item.name} · ${item.selector}) in ${item.source_file}: `,
        searchText: item.selector + " " + item.used_on + " button trigger"
      })
      if (item.kind === "hero-cta") {
        const b = document.createElement("button")
        b.type = "button"
        b.className = "demo-hero-cta"
        b.textContent = item.label + " ↗"
        stage.append(b)
      } else if (item.kind === "solid") {
        const b = document.createElement("button")
        b.type = "button"
        b.className = "demo-solid-btn"
        b.textContent = item.label
        stage.append(b)
      } else if (item.kind === "mode") {
        const b = document.createElement("button")
        b.type = "button"
        b.className = "demo-mode-pill"
        b.textContent = item.label
        stage.append(b)
      } else if (item.kind === "chips") {
        const row = document.createElement("div")
        row.className = "demo-chip-row"
        for (const [idx, lbl] of item.label.split("|").entries()) {
          const ch = document.createElement("button")
          ch.type = "button"
          ch.className = "demo-chip"
          ch.textContent = lbl.trim()
          ch.setAttribute("aria-pressed", idx === 0 ? "true" : "false")
          ch.onclick = () => {
            row.querySelectorAll(".demo-chip").forEach(x => x.setAttribute("aria-pressed", "false"))
            ch.setAttribute("aria-pressed", "true")
          }
          row.append(ch)
        }
        stage.append(row)
      } else if (item.kind === "sticky") {
        const b = document.createElement("button")
        b.type = "button"
        b.className = "demo-sticky-btn"
        b.innerHTML = `<span class="pin-dot" aria-hidden="true"></span>${item.label}`
        stage.append(b)
      } else {
        const b = document.createElement("button")
        b.type = "button"
        b.className = "demo-outline-btn"
        b.textContent = item.label
        stage.append(b)
      }
      btnGrid.append(card)
    }
  }

  /* 3. Render 02 · Typography Scale */
  const typeList = find("#ds-type-list")
  const typeInput = find("#ds-type-input")
  const sampleEls = []
  if (typeList && Array.isArray(registry.typography)) {
    typeList.replaceChildren()
    const styles = {
      "BC-TYPE-01": "font:900 clamp(26px,3.2vw,42px)/1 var(--font-hero);letter-spacing:-0.04em",
      "BC-TYPE-02": "font:400 clamp(26px,3vw,40px)/1 var(--font-display);letter-spacing:0.02em",
      "BC-TYPE-03": "font:600 18px/1.35 var(--font-ui);letter-spacing:-0.015em",
      "BC-TYPE-04": "font:550 clamp(22px,2.4vw,30px)/1.15 var(--font-serif);letter-spacing:-0.03em",
      "BC-TYPE-05": "font:700 28px/1.1 var(--font-hand);color:var(--red)",
      "BC-TYPE-06": "font:600 13.5px/1.4 var(--font-mono);letter-spacing:0.03em"
    }
    for (const t of registry.typography) {
      const row = document.createElement("article")
      row.className = "type-row"
      row.dataset.search = (t.id + " " + t.name + " " + t.family + " " + t.token + " typography font").toLowerCase()

      const info = document.createElement("div")
      info.className = "type-info"

      const idBtn = document.createElement("button")
      idBtn.type = "button"
      idBtn.className = "spec-id"
      idBtn.textContent = t.id
      idBtn.onclick = () => copyText(root, `Update ${t.id} (${t.family} · ${t.token}) in ${t.source_file}: `, "Copied " + t.id + " ref")

      const name = document.createElement("strong")
      name.textContent = `${t.name} · ${t.family}`

      const meta = document.createElement("span")
      meta.textContent = `${t.token} · wt ${t.weight} · ${t.source_file}`

      info.append(idBtn, name, meta)

      const sample = document.createElement("div")
      sample.className = "type-sample"
      sample.style.cssText = styles[t.id] || ""
      sample.textContent = t.sample
      sampleEls.push({ el: sample, fallback: t.sample })

      row.append(info, sample)
      typeList.append(row)
    }
    if (typeInput) {
      typeInput.oninput = () => {
        const val = typeInput.value.trim()
        for (const entry of sampleEls) entry.el.textContent = val || entry.fallback
      }
    }
  }

  /* 4. Render 03 · Colors & Streams */
  const brandWrap = find("#ds-brand-swatches")
  const streamWrap = find("#ds-stream-swatches")
  if (Array.isArray(registry.colors)) {
    brandWrap?.replaceChildren()
    streamWrap?.replaceChildren()
    for (const c of registry.colors) {
      const btn = document.createElement("button")
      btn.type = "button"
      btn.className = "swatch-card"
      btn.dataset.search = (c.id + " " + c.name + " " + c.token + " " + c.hex + " " + c.role + " color").toLowerCase()
      btn.innerHTML =
        `<div class="swatch-well" style="background:${c.hex}">` +
        `<span class="swatch-hex">${c.id}</span>` +
        `<span class="swatch-hex">${c.hex}</span></div>` +
        `<div class="swatch-body"><strong>${c.name}</strong><code>var(${c.token})</code><small>${c.role}</small></div>`
      btn.onclick = () => copyText(root, `var(${c.token}) /* ${c.hex} · ${c.id} in ui/tokens.css */`, `Copied ${c.token} (${c.hex})`)
      if (c.group === "stream") streamWrap?.append(btn)
      else brandWrap?.append(btn)
    }
  }

  /* 5. Render 04 · Backgrounds & Surfaces */
  const surfGrid = find("#ds-surfaces-grid")
  if (surfGrid && Array.isArray(registry.surfaces)) {
    surfGrid.replaceChildren()
    for (const s of registry.surfaces) {
      const { card, stage } = makeCardShell(root, {
        id: s.id,
        name: s.name,
        source: s.source_file,
        aiRef: `Update ${s.id} (${s.name} · ${s.selector}) in ${s.source_file}: `,
        searchText: s.selector + " " + s.used_on + " background bgm surface"
      })
      stage.style.padding = "10px"
      const box = document.createElement("div")
      box.className = "surf-preview " + s.preview_class
      if (s.preview_class === "surf-sat") {
        box.innerHTML = `<span>#05 BHOPAL · SATELLITE</span>`
      } else if (s.preview_class === "surf-tiles") {
        box.innerHTML = `<i></i><i></i><i></i><i></i><i></i>`
        const replay = document.createElement("button")
        replay.type = "button"
        replay.textContent = "Replay 5-strip wipe"
        replay.onclick = () => {
          const cur = root.closest(".shell")?.querySelector(".bc-transition") || document.querySelector(".bc-transition")
          if (!cur) return
          cur.dataset.phase = "in"
          setTimeout(() => { cur.dataset.phase = "out" }, 420)
          setTimeout(() => { cur.dataset.phase = "idle" }, 1050)
        }
        box.append(replay)
      } else if (s.preview_class === "surf-radial") {
        box.innerHTML = `<strong>Click stream to switch radial tint</strong>`
        const dots = document.createElement("div")
        dots.className = "surf-radial-dots"
        for (const [m, lbl] of [["wet", "Wet"], ["dry", "Dry"], ["sanitary", "Sanitary"], ["special", "Special"]]) {
          const b = document.createElement("button")
          b.type = "button"
          b.textContent = lbl
          b.onclick = () => { box.dataset.mode = m }
          dots.append(b)
        }
        box.append(dots)
      } else {
        const cap = document.createElement("span")
        cap.style.font = "600 12.5px var(--font-mono)"
        cap.textContent = s.selector
        box.append(cap)
      }
      const note = document.createElement("small")
      note.style.cssText = "font-size:12.5px;color:var(--muted)"
      note.textContent = s.css_note + " · Used on: " + s.used_on
      stage.replaceChildren(box)
      card.insertBefore(note, card.querySelector(".spec-foot"))
      surfGrid.append(card)
    }
  }

  /* 6. Render 05 · Cards & Sticky Notes */
  const cardsGrid = find("#ds-cards-grid")
  if (cardsGrid) {
    cardsGrid.replaceChildren()
    const cardDefs = [
      {
        id: "BC-CARD-01",
        name: "Pinned Sticky Note Card",
        source: "ui/components.css",
        searchText: "sticky note pin caveat corkboard",
        build(stage) {
          const wrap = document.createElement("div")
          wrap.className = "demo-sticky-cluster"
          for (const [i, lbl] of ["Wet", "Dry", "Sanitary"].entries()) {
            const b = document.createElement("button")
            b.type = "button"
            b.setAttribute("aria-pressed", i === 0 ? "true" : "false")
            b.innerHTML = `<span class="pin-dot" aria-hidden="true"></span>${lbl}`
            b.onclick = () => {
              wrap.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", "false"))
              b.setAttribute("aria-pressed", "true")
            }
            wrap.append(b)
          }
          stage.append(wrap)
        }
      },
      {
        id: "BC-CARD-02",
        name: "Organic Curved Category Tile",
        source: "ui/components.css & ui/bins.css",
        searchText: "organic curved card border radius tile",
        build(stage) {
          stage.innerHTML =
            `<div class="demo-organic-tile"><i>&#xe2da;</i>` +
            `<div><strong>Wet organics</strong><div style="font-size:12.5px;color:var(--muted)">27 verified rules</div></div>` +
            `<span style="margin-left:auto;font-weight:700;color:var(--red)">↗</span></div>`
        }
      },
      {
        id: "BC-CARD-03",
        name: "Infirals Perforated Satellite Ticket",
        source: "ui/rankings.css & ui/sections.css",
        searchText: "rankings esports satellite ticket perforated",
        build(stage) {
          stage.innerHTML =
            `<div class="demo-sat-ticket">` +
            `<span class="demo-sat-rank">#05</span>` +
            `<div><strong style="display:block;font-size:16px">BHOPAL</strong>` +
            `<small style="color:var(--muted)">Madhya Pradesh · BinCursion Pilot City</small></div></div>`
        }
      },
      {
        id: "BC-CARD-04",
        name: "Dark Studio Item Card",
        source: "ui/bins.css",
        searchText: "dark card bins studio item",
        build(stage) {
          stage.innerHTML =
            `<div class="demo-dark-card"><small>BC-W001 · WET BIN</small>` +
            `<strong>Banana peel</strong><p>Fruit &amp; vegetable peels · Swachh Bharat 4-bin verified.</p></div>`
        }
      },
      {
        id: "BC-CARD-05",
        name: "Dashed Civic Dossier Card",
        source: "ui/schemes.css & ui/articles.css",
        searchText: "dossier dashed schemes guides audit",
        build(stage) {
          stage.innerHTML =
            `<div class="demo-dossier-card"><span class="spec-id" style="cursor:default">SWM RULES · 2026</span>` +
            `<strong style="display:block;margin:6px 0 2px">Four-stream segregation at source</strong>` +
            `<small style="color:var(--muted)">Wet, Dry, Sanitary &amp; Special care effective 1 Apr 2026.</small></div>`
        }
      },
      {
        id: "BC-CARD-06",
        name: "Ward 48 Coverage Stat Card",
        source: "ui/guide.css",
        searchText: "analytics stat card bar chart",
        build(stage) {
          stage.innerHTML =
            `<div class="demo-stat-card"><div style="display:flex;justify-content:space-between;align-items:baseline">` +
            `<strong>60 verified rules</strong><span style="font:600 12px var(--font-mono);color:var(--red)">WARD 48</span></div>` +
            `<div class="demo-stat-bar"><span style="flex:27;background:#15803d"></span><span style="flex:20;background:#1d4ed8"></span>` +
            `<span style="flex:6;background:#b91c1c"></span><span style="flex:7;background:#1f2937"></span></div></div>`
        }
      }
    ]
    for (const def of cardDefs) {
      const { card, stage } = makeCardShell(root, {
        id: def.id,
        name: def.name,
        source: def.source,
        aiRef: `Update ${def.id} (${def.name}) in ${def.source}: `,
        searchText: def.searchText
      })
      def.build(stage)
      cardsGrid.append(card)
    }
  }

  /* 7. Render 06 · Core UI Controls */
  const ctrlGrid = find("#ds-controls-grid")
  if (ctrlGrid) {
    ctrlGrid.replaceChildren()
    const ctrlDefs = [
      {
        id: "BC-UI-01",
        name: "Live Search Combobox",
        source: "ui/guide.js & ui/guide.css",
        searchText: "search input combobox autocomplete suggestions",
        build(stage) {
          const box = document.createElement("div")
          box.className = "ctrl-combo"
          const inp = document.createElement("input")
          inp.type = "search"
          inp.placeholder = "Type battery, kela or pizza…"
          const list = document.createElement("div")
          list.className = "ctrl-combo-list"
          const items = ["Spent AA battery", "Banana peel (kela)", "Clean pizza box", "Used baby diaper"]
          const render = q => {
            list.replaceChildren()
            for (const x of items.filter(i => !q || i.toLowerCase().includes(q.toLowerCase()))) {
              const sp = document.createElement("span")
              sp.textContent = x
              list.append(sp)
            }
          }
          inp.oninput = () => render(inp.value)
          render("")
          box.append(inp, list)
          stage.append(box)
        }
      },
      {
        id: "BC-UI-02",
        name: "Ward Selector Dropdown",
        source: "ui/ward.html & ui/navbar.css",
        searchText: "dropdown menu ward selector bhopal",
        build(stage) {
          const wrap = document.createElement("div")
          wrap.className = "ctrl-ward-wrap"
          const trig = document.createElement("button")
          trig.type = "button"
          trig.className = "ctrl-ward-trigger"
          trig.innerHTML = `<span>Bhopal · Ward 48</span><span>▾</span>`
          const menu = document.createElement("div")
          menu.className = "ctrl-ward-menu"
          menu.hidden = true
          for (const [idx, lbl] of ["Ward 48 · Arera Colony", "Other Bhopal ward (unverified)"].entries()) {
            const opt = document.createElement("button")
            opt.type = "button"
            opt.textContent = lbl
            opt.setAttribute("aria-pressed", idx === 0 ? "true" : "false")
            opt.onclick = () => {
              menu.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", "false"))
              opt.setAttribute("aria-pressed", "true")
              trig.firstElementChild.textContent = idx === 0 ? "Bhopal · Ward 48" : "Other ward"
              menu.hidden = true
            }
            menu.append(opt)
          }
          trig.onclick = () => { menu.hidden = !menu.hidden }
          wrap.append(trig, menu)
          stage.append(wrap)
        }
      },
      {
        id: "BC-UI-03",
        name: "3D Bin Lid Angle Control",
        source: "ui/bins.js & ui/bins.css",
        searchText: "slider 3d glb lid pivot angle",
        build(stage) {
          const box = document.createElement("div")
          box.className = "ctrl-lid-box"
          const top = document.createElement("div")
          top.style.cssText = "display:flex;justify-content:space-between;font:600 12.5px var(--font-mono)"
          const val = document.createElement("span")
          val.textContent = "Lid pivot: 22° (Ajar)"
          top.append(val)
          const range = document.createElement("input")
          range.type = "range"
          range.min = "0"
          range.max = "75"
          range.value = "22"
          range.oninput = () => {
            const v = Number(range.value)
            const tag = v === 0 ? "Closed" : v >= 60 ? "Open" : "Ajar"
            val.textContent = `Lid pivot: ${v}° (${tag})`
          }
          const presets = document.createElement("div")
          presets.className = "demo-chip-row"
          for (const [deg, lbl] of [[0, "Closed"], [22, "Ajar"], [72, "Open"]]) {
            const b = document.createElement("button")
            b.type = "button"
            b.className = "demo-chip"
            b.textContent = lbl
            b.onclick = () => { range.value = String(deg); range.oninput() }
            presets.append(b)
          }
          box.append(top, range, presets)
          stage.append(box)
        }
      },
      {
        id: "BC-UI-04",
        name: "Compliance Checklist Row",
        source: "ui/schemes.js & ui/schemes.css",
        searchText: "checkbox checklist household compliance",
        build(stage) {
          const wrap = document.createElement("div")
          wrap.className = "ctrl-check-list"
          const count = document.createElement("small")
          count.style.cssText = "font:600 11.5px var(--font-mono);color:var(--red)"
          count.textContent = "1 / 3 checked"
          const rows = ["Rinse clean plastic bottles", "Wrap used pads in newspaper", "Keep dead batteries dry"]
          for (const [i, text] of rows.entries()) {
            const lbl = document.createElement("label")
            const cb = document.createElement("input")
            cb.type = "checkbox"
            cb.checked = i === 0
            cb.onchange = () => {
              const n = wrap.querySelectorAll("input:checked").length
              count.textContent = `${n} / ${rows.length} checked`
            }
            lbl.append(cb, document.createTextNode(text))
            wrap.append(lbl)
          }
          wrap.prepend(count)
          stage.append(wrap)
        }
      },
      {
        id: "BC-UI-05",
        name: "Verification & Coverage Badges",
        source: "ui/map.css & ui/schemes.css",
        searchText: "badges status pills verified unverified handover",
        build(stage) {
          stage.innerHTML =
            `<div class="ctrl-badges">` +
            `<span class="status-pill st-ok">Verified · 60 rules</span>` +
            `<span class="status-pill st-warn">Handover: Unverified</span>` +
            `<span class="status-pill st-ambig">Needs clarification</span>` +
            `<span class="status-pill st-out">Outside pilot</span></div>`
        }
      },
      {
        id: "BC-UI-06",
        name: "Official 4-Bin Emblems",
        source: "static/bins/*.webp",
        searchText: "bins green blue red black wet dry sanitary special",
        build(stage) {
          stage.innerHTML =
            `<div class="ctrl-bins-row">` +
            `<div class="ctrl-bin-item"><img src="/app/static/bins/green.webp" alt="Green Wet bin"><span style="color:#15803d">WET</span></div>` +
            `<div class="ctrl-bin-item"><img src="/app/static/bins/blue.webp" alt="Blue Dry bin"><span style="color:#1d4ed8">DRY</span></div>` +
            `<div class="ctrl-bin-item"><img src="/app/static/bins/red.webp" alt="Red Sanitary bin"><span style="color:#b91c1c">SANITARY</span></div>` +
            `<div class="ctrl-bin-item"><img src="/app/static/bins/black.webp" alt="Black Special care bin"><span style="color:#1f2937">SPECIAL</span></div></div>`
        }
      }
    ]
    for (const def of ctrlDefs) {
      const { card, stage } = makeCardShell(root, {
        id: def.id,
        name: def.name,
        source: def.source,
        aiRef: `Update ${def.id} (${def.name}) in ${def.source}: `,
        searchText: def.searchText
      })
      def.build(stage)
      ctrlGrid.append(card)
    }
  }

  /* 8. Wire 08 · Global Token Playground */
  const pgState = { accent: "#c52e21", canvas: "#fcfaf5", radius: "16px" }
  const codeOut = find("#pg-code-out")
  function syncPlayground() {
    root.style.setProperty("--red", pgState.accent)
    root.style.setProperty("--bg", pgState.canvas)
    root.style.setProperty("--radius-md", pgState.radius)
    if (codeOut) {
      codeOut.textContent =
        `/* Global override for ui/tokens.css */\n` +
        `:root, .shell {\n` +
        `  --red: ${pgState.accent};\n` +
        `  --bg: ${pgState.canvas};\n` +
        `  --radius-md: ${pgState.radius};\n` +
        `}`
    }
  }
  root.querySelectorAll(".pg-pills").forEach(group => {
    const key = group.dataset.pg
    group.querySelectorAll("button").forEach(btn => {
      btn.onclick = () => {
        group.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", "false"))
        btn.setAttribute("aria-pressed", "true")
        pgState[key] = btn.dataset.val
        syncPlayground()
      }
    })
  })
  syncPlayground()

  const copyCssBtn = find("#pg-copy-css")
  if (copyCssBtn) copyCssBtn.onclick = () => copyText(root, codeOut.textContent, "Copied ui/tokens.css override block")
  const resetCssBtn = find("#pg-reset-css")
  if (resetCssBtn) {
    resetCssBtn.onclick = () => {
      pgState.accent = "#c52e21"
      pgState.canvas = "#fcfaf5"
      pgState.radius = "16px"
      root.querySelectorAll(".pg-pills").forEach(g => {
        const key = g.dataset.pg
        g.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.val === pgState[key] ? "true" : "false"))
      })
      syncPlayground()
      showToast(root, "Tokens reset to BinCursion defaults")
    }
  }

  /* 9. Render 09 · Application Routes */
  const routesGrid = find("#ds-routes-grid")
  if (routesGrid && Array.isArray(registry.routes)) {
    routesGrid.replaceChildren()
    for (const r of registry.routes) {
      const card = document.createElement("article")
      card.className = "route-card"
      card.dataset.search = (r.id + " " + r.path + " " + r.name + " " + r.backend + " " + r.assets + " route").toLowerCase()
      card.innerHTML =
        `<div class="route-head"><span class="route-path">${r.path}</span><span class="route-status">${r.status}</span></div>` +
        `<h3>${r.name}</h3><p>${r.summary}</p>` +
        `<div class="route-files">Backend: ${r.backend}<br>Assets: ${r.assets}</div>`
      const foot = document.createElement("div")
      foot.className = "route-foot"
      const refBtn = document.createElement("button")
      refBtn.type = "button"
      refBtn.className = "spec-id"
      refBtn.textContent = r.id
      refBtn.onclick = () => copyText(root, `Update route ${r.path} (${r.id} · ${r.assets}): `, "Copied " + r.id + " ref")
      const open = document.createElement("a")
      open.className = "route-open"
      open.href = r.path
      open.target = r.path === "/component" ? "_self" : "_blank"
      open.rel = "noopener noreferrer"
      open.textContent = r.path === "/component" ? "Current page" : "Open route ↗"
      foot.append(refBtn, open)
      card.append(foot)
      routesGrid.append(card)
    }
  }

  /* 10. Topbar live component filter + '/' hotkey */
  const filterInp = find("#ds-filter")
  if (filterInp) {
    filterInp.oninput = () => {
      const q = filterInp.value.trim().toLowerCase()
      const items = root.querySelectorAll("[data-search]")
      for (const el of items) {
        const hit = !q || el.dataset.search.includes(q)
        el.classList.toggle("ds-dim", !hit)
      }
    }
    document.addEventListener("keydown", ev => {
      if (ev.key === "/" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {
        ev.preventDefault()
        filterInp.focus()
      }
    })
  }
}

function renderPage({ parentElement, data, setStateValue }) {
  const root = parentElement.querySelector("[data-ds-root]")
  if (root) initDesignSystem(root)

  const page = parentElement.querySelector(".catalog")
  if (!page || !data) return
  const find = selector => page.querySelector(selector)
  const state = page.state ??= { seq: 0, first: true }
  const input = find("input")
  const select = find("select")
  const receipt = find(".receipt")
  const matches = find(".matches")
  const save = find(".save")
  const scroll = to => find(to).scrollIntoView({ block: "center" })

  function add(parent, tag, text) {
    const node = document.createElement(tag)
    node.textContent = text
    parent.append(node)
    return node
  }
  function request(category, id, query = "", delay = 0) {
    clearTimeout(state.timer)
    const event = { seq: ++state.seq, category, id, query }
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
      add(tile, "i", glyphs[i])
      const copy = add(tile, "span", "")
      add(copy, "b", name)
      add(copy, "small", examples[i])
      add(tile, "span", data.counts[name] + " ↗")
      const pin = add(find(".controls"), "button", name)
      pin.type = "button"
      pin.onclick = () => request(name)
      tile.onclick = () => { request(name); scroll(".station") }
    })
    find(".browse").onclick = () => { request("Wet"); scroll(".station") }
    find(".back").onclick = () => { scroll(".intro"); input.focus({ preventScroll: true }) }
    state.seq = data.seq
    input.value = data.query
  }
  if (data.seq !== state.seq) return
  const { category, options, rule, query } = data
  input.oninput = () => request(category, null, input.value, 230)
  matches.replaceChildren()
  select.replaceChildren()
  receipt.replaceChildren()
  const choose = id => request(category, id, query)
  const current = options.findIndex(x => x.id === rule?.id)
  page.querySelectorAll(".controls button").forEach((button, i) =>
    button.setAttribute("aria-pressed", categories[i] === (rule?.category || (!query && category))))
  if (!rule) select.add(new Option("Select a description", ""))
  options.forEach(({ id, label }) => {
    select.add(new Option(label, id, false, id === rule?.id))
    if (query) add(matches, "button", label + " ↗").onclick = () => { choose(id); scroll(".station") }
  })
  if (!options.length) matches.textContent = query.length < 2 ? "Type at least two characters." : "Unknown item. Try a different description."
  select.disabled = !options.length
  select.onchange = () => choose(select.value)
  find(".channel").textContent = rule ? rule.category + "  /  " + (current + 1) + " of " + options.length : "Ward 48"
  find("strong").textContent = rule?.item || (options.length ? "Choose an item" : "Unknown item")
  page.querySelectorAll(".next,.prev,.shuffle").forEach(el => el.disabled = !rule || options.length < 2)
  const step = delta => choose(options[(current + delta + options.length) % options.length].id)
  find(".prev").onclick = () => step(-1)
  find(".next").onclick = () => step(1)
  find(".shuffle").onclick = () => step(1 + Math.floor(Math.random() * (options.length - 1)))
  if (!rule) {
    receipt.textContent = options.length ? "Select the matching description to see its rule." : "No verified rule found."
    return
  }
  add(receipt, "b", rule.id + "   /   " + rule.category.toUpperCase())
  add(receipt, "p", rule.item)
  if (rule.aliases.length) add(receipt, "p", "Also called · " + rule.aliases.join(", "))
  for (const source of rule.sources) {
    const link = add(receipt, "a", source.label + " ↗")
    link.href = source.url
    link.target = "_blank"
    link.rel = "noopener noreferrer"
  }
  add(receipt, "small", "Ward 48 · Catalog v" + data.version + " · Local handover " + data.handover)
}
