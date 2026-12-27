// Global accessible Toast Notification stack (Success green, Info blue, Warning amber, Error red).
function setupToasts(shell) {
  if (!shell) return
  let stack = shell.querySelector(".bc-toast-stack")
  if (!stack) {
    stack = document.createElement("div")
    stack.className = "bc-toast-stack"
    stack.setAttribute("role", "status")
    stack.setAttribute("aria-live", "polite")
    shell.append(stack)
  }

  const ICONS = {
    success: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 16L7 11L13 18L27 2L31 6L13 30Z"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4m0-4h.01"/></svg>',
    warning: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 20h20L12 3Zm0 7v4m0 3.5h.01"/></svg>',
    error: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 8L9 3L16 11L25 2L30 8L21 16L30 25L24 30L16 21L8 30L2 24L11 16Z"/></svg>'
  }
  const DEFAULT_TITLES = {
    success: "Done",
    info: "Updated",
    warning: "Safety check",
    error: "Attention"
  }

  function pushToast(message, opts = {}) {
    if (!message || !stack.isConnected) return
    const type = ["success", "info", "warning", "error"].includes(opts.type) ? opts.type : "info"
    const hindi = shell.dataset.lang === "hi"
    const titles = hindi ? {success:"हो गया", info:"जानकारी", warning:"सावधानी", error:"ध्यान दें"} : DEFAULT_TITLES
    const title = opts.title || titles[type]
    const duration = Math.max(1800, Math.min(8000, Number(opts.duration) || 3600))

    if (opts.replace) stack.querySelectorAll(".bc-toast").forEach(t => {
      if (t.dataset.group === opts.replace) t.remove()
    })
    const limit = innerWidth <= 560 ? 2 : 3
    while (stack.children.length >= limit) stack.firstElementChild?.remove()

    const node = document.createElement("div")
    node.className = "bc-toast"
    node.dataset.type = type
    if (opts.replace) node.dataset.group = opts.replace
    node.style.setProperty("--t-dur", `${duration}ms`)

    const ico = document.createElement("span")
    ico.className = "bc-toast-ico"
    ico.innerHTML = ICONS[opts.replace === "language" ? "success" : type]

    const body = document.createElement("div")
    body.className = "bc-toast-body"
    const h = document.createElement("strong")
    h.textContent = title
    const p = document.createElement("span")
    p.textContent = message
    body.append(h, p)

    const closeBtn = document.createElement("button")
    closeBtn.type = "button"
    closeBtn.className = "bc-toast-close"
    closeBtn.setAttribute("aria-label", hindi ? "सूचना बंद करें" : "Dismiss notification")
    closeBtn.textContent = "×"

    const bar = document.createElement("span")
    bar.className = "bc-toast-bar"

    node.append(ico, body, closeBtn, bar)
    stack.append(node)
    requestAnimationFrame(() => node.classList.add("is-open"))

    let closed = false
    const dismiss = () => {
      if (closed) return
      closed = true
      clearTimeout(timer)
      node.classList.remove("is-open")
      node.classList.add("is-leaving")
      setTimeout(() => node.remove(), 260)
    }
    closeBtn.onclick = dismiss
    const timer = setTimeout(dismiss, duration)
  }

  shell.bcToast = pushToast
  window.bcToast = pushToast
}
