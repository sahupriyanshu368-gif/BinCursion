function renderPage({ parentElement }) {
  const find = selector => parentElement.querySelector(selector)
  const page = find(".journey-page")
  if (!page || page.journeyReady) return
  page.journeyReady = true
  const shell = page.closest(".shell")
  const {signal} = shell.listeners
  const {streams,scenarios,handovers,bmc_portal_url} = JSON.parse(find("#journey-data").textContent)
  const tabs = find(".jn-tabs"), list = find("#jn-mistake-list")
  const hero = find(".jn-hero"), van = find(".jn-van")
  const reduced = matchMedia("(prefers-reduced-motion: reduce)")
  const assets = ["green","blue","red","black"]
  const items = ["chai","cardboard","wrapped","batteries"]
  const colors = ["#116940","#1949bb","#ab2529","#292c34"]
  let current = 0, mistake = 0, hi, redraw, progress = 0

  // The bin buttons remain in document order. Only their artwork travels from the hopper.
  function scrollScene() {
    const rect = hero.getBoundingClientRect()
    const start = van.getBoundingClientRect()
    const t = reduced.matches ? 1 : Math.min(1,Math.max(0,(shell.querySelector(".topbar").offsetHeight-rect.top)/Math.min(350,rect.height*.52)))
    if (t===1 && progress===1 && tabs.firstElementChild.firstElementChild.style.opacity==="1") return
    progress = t
    const targets = Array.from(tabs.children, el => el.getBoundingClientRect())
    targets.forEach((target,i)=>{
      const image = tabs.children[i].querySelector("img")
      const fraction = Math.max(0, Math.min(1,(t-i*.053)*1.21))
      const x = start.left+start.width*.34-target.left-target.width/2
      const y = start.top+start.height*.42-target.top-image.offsetHeight/2
      const lift = Math.sin(fraction*Math.PI)*start.height*.52
      image.style.transform = `translate(${x*(1-fraction)}px,${y*(1-fraction)-lift}px) scale(${.09+.91*fraction})`
      image.style.opacity = Math.min(1,fraction*6)
    })
    redraw?.()
  }
  modelScene(van.querySelector("canvas"),10.2,5.75,context=>{
    const {hinges} = buildBhopalVan({...context,lettering:false})
    context.camera.position.set(0,2,24)
    context.camera.lookAt(0,0,0)
    redraw=context.draw
    return ()=>{
      for(const h of hinges){
        if(h.side===1 && ["Wet","Dry"].includes(h.bay)){
          h.root.rotation[h.axis]=h.closed+(h.open-h.closed)*Math.sin(Math.PI*progress)
        }
      }
      return false
    }
  })
  const labels = ["गीला","सूखा","सैनिटरी","विशेष देखभाल"]
  const names = ["Tea leaves","Cardboard","Sanitary pad","Spent batteries"]
  const namesHi = ["चायपत्ती","गत्ता","सैनिटरी पैड","पुरानी बैटरियाँ"]
  const routeIcon = `<svg class="jn-arrow" viewBox="0 0 170 96" aria-hidden="true">
    <path d="M6 9C14 99 111 73 93 35S42 78 148 74M131 57l23 18-24 15" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`
  function destination(i){
    const symbols=[
      '<path fill="#69b951" d="M118 137Q27 125 32 45Q118 42 118 137"/><path fill="#24a661" d="M120 111Q124 12 212 19Q216 101 120 111"/><path d="M120 178V111L173 57M120 141L68 81"/><path fill="#b46832" d="M26 198Q120 108 214 198Z"/>',
      '<path fill="#eca64d" d="M36 60L120 21L204 60V160L120 204L36 160Z"/><path fill="#ffd989" d="M36 60L120 101L204 60L120 21Z"/><path d="M120 101V204"/><path fill="#fff4db" d="M69 44L154 85V134L175 123V74L91 34Z"/>',
      '<path fill="#ef5650" d="M120 22L202 55Q210 170 120 205Q30 170 38 55Z"/><path stroke="white" stroke-width="17" d="M78 112L109 143L164 78"/>',
      '<rect x="91" y="17" width="58" height="36" rx="6" fill="#aaa"/><rect x="62" y="41" width="116" height="162" rx="19" fill="#efa13c"/><path fill="#fff6da" d="M132 66L85 128H118L105 179L155 109H124Z"/>'
    ]
    return `<svg viewBox="0 0 240 220" aria-hidden="true"><ellipse cx="120" cy="202" rx="106" ry="10" fill="#321a0b22"/><g stroke="#241f1e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none">${symbols[i]}</g></svg>`
  }
  function showStream(i){
    current=i
    const stream=streams[i]
    page.style.setProperty("--route",colors[i])
    Array.from(tabs.children).forEach((btn,n)=>btn.setAttribute("aria-pressed",i===n))
    find(".jn-banner").innerHTML=`<h2>${(hi?namesHi:names)[i]}</h2><small>${hi?"नियम ("+stream.legal_basis+")":stream.legal_basis}</small>`
    const visuals=[
      `<img src="/app/static/routine/${items[i]}.webp" alt="" loading="lazy" decoding="async">`,
      `<img src="/app/static/bins/${assets[i]}.webp" alt="" loading="lazy" decoding="async">`,
      '<canvas aria-hidden="true"></canvas>',
      destination(i)
    ]
    const steps=find(".jn-steps")
    // Reuse the collection illustration across language and stream changes.
    const truck=steps.querySelector("canvas")
    steps.innerHTML=stream.stages.map((stage,n)=>`<article class="jn-step">
      <div class="jn-inner"><figure>${visuals[n]}</figure>
      <div class="jn-copy"><b>0${stage.step}</b>
      <h3>${hi?stage.title_hi:stage.title}</h3>
      <p>${hi?stage.summary_hi:stage.summary}</p></div>
      ${n<3?routeIcon:""}</div></article>`).join("")
    const canvas=steps.querySelector("canvas")
    if(truck) canvas.replaceWith(truck)
    else modelScene(canvas,10.6,5.7,context=>{
      buildBhopalVan({...context,lettering:false})
      context.camera.position.set(0,1,24)
      context.camera.lookAt(0,0,0)
      return ()=>false
    })
    find(".jn-handover-line").innerHTML=`${hi?"स्थानीय समय और संग्रह केंद्र की पुष्टि अभी नहीं हुई है।":"Local pickup times and drop-off points remain unverified."}
      <a href="${bmc_portal_url}" target="_blank" rel="noopener noreferrer">${hi?"नगर निगम से पूछें":"Check with the municipality"} ↗</a>`
  }
  function showMistake(i){
    mistake=i
    const sc=scenarios[i]
    Array.from(list.children).forEach((b,n)=>b.setAttribute("aria-pressed",i===n))
    const [title,home,crew,plant,fix]=hi?sc.hindi_effects:
      [sc.impact_title,sc.what_happens,sc.batch_risk,sc.treatment_risk,sc.how_to_fix]
    const tiers=hi?["घर में","सफ़ाईकर्मियों पर असर","निपटान केंद्र पर"]:["At home","On the collection round","At the plant or landfill"]
    const levels=hi?{critical:"गंभीर ख़तरा",high:"ज़्यादा मिलावट",medium:"मध्यम मिलावट"}:
      {critical:"Critical hazard",high:"High contamination",medium:"Moderate contamination"}
    find("#jn-impact-panel").innerHTML=`<article class="jn-impact-card">
      <strong class="jn-stamp">${levels[sc.severity]}</strong>
      <h3>${title}</h3>
      ${[home,crew,plant].map((text,n)=>`<div class="jn-impact-tier"><strong>${tiers[n]}</strong><p>${text}</p></div>`).join("")}
      <div class="jn-fix"><strong>${hi?"क्या करें":"How to prevent it"}</strong><p>${fix}</p></div>
      <small>${hi?"नियम ("+sc.legal_basis+")":sc.legal_basis}</small></article>`
  }
  // Exercise answers stay in this page. Only a deliberate report link opens a draft.
  const chain = find("#chain")
  const stops = find(".jn-stops")
  const questions = find(".jn-questions")
  const owner = find(".jn-inspection h3")
  const checks = handovers.flatMap(stage => stage.checks)
  const answers = new Map()
  const local = pair => pair[hi ? 1 : 0]
  const reference = find(".jn-reference")
  let activeStage = 0
  let lastStage = 0

  function openChecks(animate){
    chain.focus({preventScroll:true})
    chain.scrollIntoView({block:"start",behavior:animate && !reduced.matches ? "smooth" : "instant"})
  }

  function updateChecks(){
    const failed = checks.filter(c => answers.get(c.key)==="no").length
    const passed = checks.filter(c => answers.get(c.key)==="yes").length
    const pending = checks.length - passed - failed
    const status = find(".jn-chain-meter strong")
    status.textContent = hi
      ? `${passed} सही · ${failed} समस्याएँ · ${pending} जाँच बाकी`
      : `${passed} passed · ${failed} flagged · ${pending} to verify`
    const meter = find(".jn-chain-meter progress")
    meter.max = checks.length
    meter.value = passed
    meter.setAttribute("aria-label",hi?"सही पाए गए जवाब":"Checks passed")

    handovers.forEach((stage,i)=>{
      const button = stops.children[i]
      const issues = stage.checks.filter(c => answers.get(c.key)==="no").length
      const ok = stage.checks.every(c => answers.get(c.key)==="yes")
      const unknown = stage.checks.some(c => answers.get(c.key)==="unsure")
      button.dataset.state = issues ? "hold" : ok ? "ok" : "pending"
      button.setAttribute("aria-pressed",i===activeStage)
      button.querySelector("small").textContent = issues ? (hi?"सुधार करें":"Fix needed")
        : ok ? (hi?"✓ सही":"✓ Passed") : unknown ? (hi?"पुष्टि करें":"Verify")
        : (hi?"जाँच बाकी":"Pending")
    })
    const stage = handovers[activeStage]
    if(!stage) return
    for(const check of stage.checks){
      const detail = find(`#fix-${check.key}`)
      const answer = answers.get(check.key)
      detail.hidden = !answer || answer==="yes"
      detail.dataset.answer = answer || ""
      detail.querySelector("strong").textContent = answer==="no" ? local(check.problem)
        : (hi?"पहले टीम से पूछें। समस्या मिले तो ये कदम उठाएँ।":"Check with the team first. If the check fails, follow these steps.")
      detail.querySelector("a").hidden = answer!=="no"
    }
  }

  function showChecks(index, focus=false){
    activeStage = index
    const stage = handovers[index]
    const next = find(".jn-next")
    const allFixes = index==="reference"
    reference.textContent = allFixes ? (hi?"जाँच पर लौटें":"Back to checks")
      : (hi?`सभी ${checks.length} हल देखें ↓`:`View all ${checks.length} fixes ↓`)
    find(".jn-reset").hidden = allFixes
    if(stage){
      lastStage = index
      owner.textContent = local(stage.owner)
      const choices = [["yes",hi?"हाँ":"Yes"],["no",hi?"नहीं":"No"],["unsure",hi?"पता नहीं":"Unsure"]]
      questions.innerHTML = stage.checks.map(check => `
        <div class="jn-question">
          <fieldset>
            <legend>${local(check.question)}</legend>
            <div class="jn-choices">${choices.map(([value,label])=>`
              <label><input type="radio" name="${check.key}" value="${value}"
                aria-controls="fix-${check.key}" ${answers.get(check.key)===value?"checked":""}>
                <span>${label}</span></label>`).join("")}
            </div>
          </fieldset>
          <div class="jn-correction" id="fix-${check.key}" hidden>
            <strong></strong>
            <p>${local(check.action)}</p>
            <a href="/schemes?issue=${check.key}#report" target="_blank" rel="noopener noreferrer">
              ${hi?"यह देखा है? रिपोर्ट का मसौदा खोलें":"Saw this happen? Open a report draft"} ↗
            </a>
          </div>
        </div>`).join("")
      next.textContent = index===handovers.length-1 ? (hi?"नतीजे देखें →":"Review all stages →")
        : (hi?"अगला चरण →":"Next stage →")
    }else{
      const complete = checks.every(c => answers.get(c.key)==="yes")
      owner.textContent = allFixes ? (hi?"हर चरण की समस्या और हल":"Fixes at each stage")
        : complete ? (hi?"अभ्यास की सभी जाँच पूरी हुईं":"All practice checks passed")
        : (hi?"कहाँ ध्यान देना है?":"What still needs attention?")
      questions.innerHTML = handovers.map((item,i)=>{
        const remaining = item.checks.filter(c => allFixes || answers.get(c.key)!=="yes")
        return `<div class="jn-result">
          <button type="button" data-review="${i}">${local(item.title)} · ${local(item.owner)} ↗</button>
          ${remaining.length ? remaining.map(c=>allFixes || answers.get(c.key)==="no"
            ? `<p><b>${local(c.problem)}</b> ${local(c.action)}</p>`
            : `<p>${hi?"पुष्टि करें":"Verify"} · ${local(c.question)}</p>`).join("")
            : `<p>✓ ${hi?"सभी जाँच सही":"All checks passed"}</p>`}
        </div>`
      }).join("")
      next.textContent = hi?"जाँच पर लौटें":"Back to checks"
    }
    updateChecks()
    if(focus){
      owner.focus({preventScroll:true})
      owner.scrollIntoView({block:"start",behavior:"instant"})
    }
  }

  reference.onclick = () => showChecks(activeStage==="reference" ? lastStage : "reference",true)
  stops.onclick = event => {
    const button = event.target.closest("[data-stop]")
    if(button) showChecks(Number(button.dataset.stop),innerWidth<=760)
  }
  questions.onchange = event => {
    answers.set(event.target.name,event.target.value)
    updateChecks()
  }
  questions.onclick = event => {
    const button = event.target.closest("[data-review]")
    if(button) showChecks(Number(button.dataset.review),true)
  }
  find(".jn-next").onclick = () => {
    if(activeStage==="reference") return showChecks(lastStage,true)
    const firstOpen = handovers.findIndex(stage=>stage.checks.some(c=>answers.get(c.key)!=="yes"))
    showChecks(activeStage<handovers.length ? activeStage+1 : Math.max(firstOpen,0),true)
  }
  find(".jn-reset").onclick = () => {
    answers.clear()
    showChecks(0)
    openChecks(false)
  }

  function translateChecks(){
    find(".jn-check-link").textContent = hi?"चारों चरण जाँचें ↓":"Check all four stages ↓"
    find("#jn-chain-title").textContent = hi?"कचरा कहाँ मिल जाता है?":"Where can waste get mixed?"
    find(".jn-chain-hint").textContent = hi
      ? "हर चरण पर जाँच करें। ‘नहीं’ चुनकर समस्या और उसका हल देखें।"
      : "Choose No at any handover to see the problem and the fix."
    stops.setAttribute("aria-label",hi?"संग्रह से छँटाई तक":"Collection to sorting")
    stops.innerHTML = handovers.map((stage,i)=>`
      <button type="button" data-stop="${i}"><b aria-hidden="true">0${i+1}</b>
        <span>${local(stage.title)}<small></small></span></button>`).join("")
    find(".jn-reset").textContent = hi?"फिर से शुरू करें":"Start over"
    find(".jn-chain-notes span").textContent = hi
      ? "यह अभ्यास है। जवाब यहाँ सेव नहीं होते। स्थानीय गाड़ियों और रास्तों की पुष्टि नहीं हुई है।"
      : "Practice only. Answers stay on this page. Local vehicles and routes are unverified."
    const sources = chain.querySelectorAll(".jn-chain-notes a")
    sources[0].textContent = hi?"ठोस कचरा नियम, पृ. 108 ↗":"Solid waste rules, p. 108 ↗"
    sources[1].textContent = hi?"सीपीसीबी ई-कचरा मार्गदर्शिका ↗":"CPCB e-waste guide ↗"
    showChecks(activeStage)
  }

  function translate(){
    hi=shell.dataset.lang==="hi"
    translateChecks()
    find(".jn-go").textContent=hi?"गाड़ी के साथ चलें ↓":"Follow the van ↓"
    find(".jn-prompt").textContent=hi?"डिब्बा चुनें":"Choose a bin"
    tabs.setAttribute("aria-label",hi?"कचरे का प्रकार":"Waste stream")
    tabs.innerHTML=streams.map((s,i)=>`<button type="button" class="jn-tab" data-stream="${s.key}">
      <img alt="" width="321" height="520" src="/app/static/bins/${assets[i]}.webp" loading="lazy" decoding="async">
      <span>${hi?labels[i]:s.stream}</span></button>`).join("")
    list.innerHTML=scenarios.map(sc=>`<button type="button" class="jn-mistake-btn" data-scenario="${sc.id}">${hi?sc.hindi_label:sc.mistake_item}<span aria-hidden="true">↗</span></button>`).join("")
    Array.from(tabs.children).forEach((btn,i)=>btn.onclick=()=>showStream(i))
    Array.from(list.children).forEach((btn,i)=>btn.onclick=()=>showMistake(i))
    showStream(current)
    showMistake(mistake)
    scrollScene()
  }
  translate()
  find(".jn-check-link").onclick=()=>openChecks(true)
  if(location.hash==="#chain") requestAnimationFrame(()=>openChecks(false))
  find(".jn-go").onclick=()=>{
    tabs.scrollIntoView({block:"start",behavior:reduced.matches?"instant":"smooth"})
    tabs.children[current].focus({preventScroll:true})
  }
  shell.addEventListener("bc-lang-change",translate,{signal})
  document.addEventListener("scroll",scrollScene,{signal,capture:true,passive:true})
  reduced.addEventListener("change",scrollScene,{signal})
  const resize=new ResizeObserver(scrollScene)
  resize.observe(hero)
  signal.addEventListener("abort",()=>resize.disconnect(),{once:true})
}
