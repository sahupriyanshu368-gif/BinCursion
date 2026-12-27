function renderPage({ parentElement }) {
  const find = selector => parentElement.querySelector(selector)
  const page = find(".journey-page")
  if (!page || page.journeyReady) return
  page.journeyReady = true
  const shell = page.closest(".shell")
  const {signal} = shell.listeners
  const {streams,scenarios,bmc_portal_url} = JSON.parse(find("#journey-data").textContent)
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
      `<img src="/app/static/routine/${items[i]}.webp" alt="">`,
      `<img src="/app/static/bins/${assets[i]}.webp" alt="">`,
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
  function translate(){
    hi=shell.dataset.lang==="hi"
    find(".jn-go").textContent=hi?"गाड़ी के साथ चलें ↓":"Follow the van ↓"
    find(".jn-prompt").textContent=hi?"डिब्बा चुनें":"Choose a bin"
    tabs.setAttribute("aria-label",hi?"कचरे का प्रकार":"Waste stream")
    tabs.innerHTML=streams.map((s,i)=>`<button type="button" class="jn-tab" data-stream="${s.key}">
      <img alt="" width="321" height="520" src="/app/static/bins/${assets[i]}.webp">
      <span>${hi?labels[i]:s.stream}</span></button>`).join("")
    list.innerHTML=scenarios.map(sc=>`<button type="button" class="jn-mistake-btn" data-scenario="${sc.id}">${hi?sc.hindi_label:sc.mistake_item}<span aria-hidden="true">↗</span></button>`).join("")
    Array.from(tabs.children).forEach((btn,i)=>btn.onclick=()=>showStream(i))
    Array.from(list.children).forEach((btn,i)=>btn.onclick=()=>showMistake(i))
    showStream(current)
    showMistake(mistake)
    scrollScene()
  }
  translate()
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
