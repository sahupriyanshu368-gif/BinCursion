function setupBar(shell) {
  const find = selector => shell.querySelector(selector)
  const bar = find(".topbar")
  const menu = find(".menu")
  const signal = new AbortController()
  if (!bar || !menu) return signal
  const currentPath = (window.location.pathname || "/").replace(/\/+$/, "") || "/"
  shell.querySelectorAll("#links a[href]").forEach(link => {
    const href = (link.getAttribute("href") || "/").replace(/\/+$/, "") || "/"
    if (href === currentPath) {
      link.setAttribute("aria-current", "page")
      const parentGroup = link.closest(".nav-group")?.querySelector(".nav-drop-btn")
      if (parentGroup) parentGroup.dataset.groupActive = "true"
    } else {
      link.removeAttribute("aria-current")
    }
    if (href.startsWith("/#")) {
      link.addEventListener("click", event => {
        const targetId = href.slice(2)
        const target = shell.querySelector("#" + targetId)
        if (target && currentPath === "/") {
          event.preventDefault()
          toggleMenu(false)
          target.scrollIntoView({ behavior: "smooth", block: "start" })
        }
      }, { signal: signal?.signal })
    }
  })
  const backTop = find(".back-top")
  if (backTop) {
    backTop.onclick = () => {
      shell.scrollIntoView({block:"start", behavior:"smooth"})
      find(".topbar .brand")?.focus({preventScroll:true})
    }
  }

  // Bilingual EN / Hindi UI toggle persisted across all BinCursion routes
  const langBtn = find("#lang-toggle")
  const i18nNode = find("#i18n-data")
  let i18n = null
  if (i18nNode) {
    try { i18n = JSON.parse(i18nNode.textContent) } catch { i18n = null }
  }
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
    shell.dispatchEvent(new CustomEvent("bc-lang-change", { detail: { lang: code, i18n } }))
  }
  let savedLang = "en"
  try { savedLang = localStorage.getItem("bc_lang") || "en" } catch {}
  applyLang(savedLang)
  if (langBtn) {
    langBtn.onclick = () => {
      const next = shell.dataset.lang === "hi" ? "en" : "hi"
      applyLang(next)
      shell.bcToast?.(
        next === "hi" ? "हिंदी मोड चालू हो गया है — मुख्य लेबल और डिब्बे हिंदी में दिखेंगे।" : "Switched interface back to English mode.",
        { type: "info", title: next === "hi" ? "भाषा: हिंदी" : "Language: English", duration: 2800 }
      )
    }
  }
  let active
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
    }
  })
  document.addEventListener("pointerdown", event => {
    if (!event.composedPath().includes(bar)) {
      close()
      toggleMenu(false)
    }
  }, {signal:signal.signal})
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return
    if (active) close(true)
    else if (bar.classList.contains("expanded")) {
      toggleMenu(false)
      menu.focus()
    }
  }, {signal:signal.signal})
  document.addEventListener("scroll", () => {
    bar.classList.toggle("scrolled", shell.getBoundingClientRect().top < 0)
  }, {signal:signal.signal, capture:true, passive:true})
  return signal
}

export default function mount(component) {
  const shell = component.parentElement.querySelector(".shell")
  if (typeof setupToasts === "function") setupToasts(shell)
  shell.listeners ??= setupBar(shell)
  if (typeof setupTransitions === "function") setupTransitions(shell)
  if (typeof setupMotion === "function") setupMotion(shell)
  renderPage(component)
  return () => {
    if (!shell.isConnected) shell.listeners.abort()
  }
}
