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
    success: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4m0-4h.01"/></svg>',
    warning: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 20h20L12 3Zm0 7v4m0 3.5h.01"/></svg>',
    error: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m15 9-6 6m0-6 6 6"/></svg>'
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
    const title = opts.title || DEFAULT_TITLES[type]
    const duration = Math.max(1800, Math.min(8000, Number(opts.duration) || 3600))

    // Cap visible stack at 3 toasts so the screen stays calm
    while (stack.children.length >= 3) stack.firstElementChild?.remove()

    const node = document.createElement("div")
    node.className = "bc-toast"
    node.dataset.type = type
    node.style.setProperty("--t-dur", `${duration}ms`)

    const ico = document.createElement("span")
    ico.className = "bc-toast-ico"
    ico.innerHTML = ICONS[type]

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
    closeBtn.setAttribute("aria-label", "Dismiss notification")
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
