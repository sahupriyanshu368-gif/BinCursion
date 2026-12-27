function renderPage({ parentElement }) {
  const story = parentElement.querySelector(".routine")
  if (story.dataset.ready) return
  story.dataset.ready = "true"
  const shell = story.closest(".shell")
  const { signal } = shell.listeners
  const pickup = story.querySelector(".van")
  pickup.tabIndex = -1
  story.querySelector(".routine-next").addEventListener("click", () => {
    pickup.focus({ preventScroll: true })
    pickup.scrollIntoView({ behavior: "smooth", block: "start" })
  }, { signal })

  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue
      observer.unobserve(target)
      const arrival = target === pickup
      target.querySelector("img").animate([
        { transform: arrival ? "translateX(-85%)" : "translateY(36px) rotate(-5deg)", opacity: 0 },
        { transform: "translateY(-5px)", opacity: 1, offset: .78 },
        { transform: "none", opacity: 1 }
      ], { duration: arrival ? 1300 : 900, easing: "cubic-bezier(.22,.7,.3,1)" })
    }
  }, { threshold: .18 })
  story.querySelectorAll(".routine-stop").forEach(stop => observer.observe(stop))
  signal.addEventListener("abort", () => observer.disconnect(), { once: true })
}
