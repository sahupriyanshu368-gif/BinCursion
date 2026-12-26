function setupBar(shell) {
  const find = selector => shell.querySelector(selector)
  const bar = find(".topbar")
  const menu = find(".menu")
  const dev = find(".dev")
  find(".back-top").onclick = () => {
    shell.scrollIntoView({block:"start", behavior:"smooth"})
    find(".topbar .brand").focus({preventScroll:true})
  }
  let active
  function close(restore = false) {
    if (!active) return
    find("#" + active.dataset.panel).hidden = true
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
      find("#" + button.dataset.panel).hidden = false
    }
  })
  if (dev) {
    const select = mode => {
      dev.querySelectorAll("[data-mode]").forEach(button => {
        button.setAttribute("aria-pressed", button.dataset.mode === mode)
      })
      dev.querySelector("a").href = "/component?view=" + mode
    }
    dev.querySelectorAll("[data-mode]").forEach(button => {
      button.onclick = () => select(button.dataset.mode)
    })
    select(find(".catalog")?.dataset.view || "guest")
  }
  const signal = new AbortController()
  document.addEventListener("pointerdown", event => {
    if (!event.composedPath().includes(bar) && !event.composedPath().includes(dev)) {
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
  shell.listeners ??= setupBar(shell)
  renderPage(component)
  return () => {
    if (!shell.isConnected) shell.listeners.abort()
  }
}
