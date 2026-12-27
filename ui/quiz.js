function renderPage({parentElement}) {
  const page = parentElement.querySelector(".quiz-page")
  if (!page || page.quizReady) return
  page.quizReady = true
  const shell = page.closest(".shell")
  const find = s => page.querySelector(s)
  const bank = JSON.parse(find("#quiz-data").textContent)
  const catalog = new Map(bank.filter(item=>item.rule_id).map(item=>[item.rule_id,item]))
  const modeNav = find("#quiz-modes")
  const app = find("#quiz-app")
  const choices = [
    ["Wet","गीला","green"], ["Dry","सूखा","blue"], ["Sanitary","सैनिटरी","red"],
    ["Special care","विशेष देखभाल","black"], ["Unknown","पहले जाँचें","gold"]
  ]
  const hi = () => shell.dataset.lang === "hi"
  const t = (en,hindi) => hi() ? hindi : en
  const label = c => c[0] === "Unknown" ? t("Verify first","पहले जाँचें") : t(c[0],c[1])
  const choiceLabel = key => label(choices.find(c=>c[0]===key))
  const answer = q => choiceLabel(q.expected)
  const name = q => t(q.prompt,q.hindi_hint)
  function sourceName(url) {
    const {hostname,hash} = new URL(url)
    const pageNumber = hash.split("=")[1]
    if (hostname==="www.pib.gov.in") return t("PIB · Sorting rules","पीआईबी · छँटाई के नियम")
    if (hostname==="www.eprewaste.cpcb.gov.in") return t("CPCB · E-waste","सीपीसीबी · ई-कचरा")
    const battery=hostname==="eprbattery.cpcb.gov.in"
    const title=battery ? t("Battery Rules 2022","बैटरी नियम 2022") : t("Solid Waste Rules 2026","ठोस कचरा नियम 2026")
    return title + t(" · p. "," · पृष्ठ ") + pageNumber
  }
  const sources = q => q.sources.map(url =>
    `<a href="${url}" target="_blank" rel="noopener noreferrer">${sourceName(url)} ↗</a>`).join(" ")
  const correct = (pick,i) => pick === round[i].expected
  const mistake = i => correct(history[i],i) ? "" :
    `<p class="qz-mistake">${t("Incorrect choice","गलत चयन")} · ${choiceLabel(history[i])}</p>`
  let round, history, index, clue
  function shuffled(arr) {
    const copy = [...arr]
    for(let n=copy.length-1;n>0;n--){
      const j = Math.floor(Math.random()*(n+1))
      ;[copy[n],copy[j]] = [copy[j],copy[n]]
    }
    return copy
  }
  // Prefer unseen items within each stream, then the least recently played.
  const lastPlayed = new Map()
  const storageKey = "bc.quiz.recent"
  let turn = 0
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) || "[]")
    if (Array.isArray(saved)) saved.forEach(id=>lastPlayed.set(id,++turn))
  } catch { /* Private browsing can disable storage. */ }
  function start(size) {
    const age = q => lastPlayed.get(q.qid) || 0
    const pool = shuffled(bank).sort((a,b)=>age(a)-age(b))
    const groups = size===6 ? ["Unknown","Special care","Sanitary"] : choices.map(c=>c[0])
    const picks = groups.map(key=>pool.find(q=>q.expected===key))
    const extra = pool.filter(q=>!picks.includes(q) && q.expected!=="Unknown" && (size!==6 || q.is_safety_trap))
    round = shuffled([...picks,...extra.slice(0,size-picks.length)])
    for (const q of round) {
      lastPlayed.delete(q.qid)
      lastPlayed.set(q.qid,++turn)
    }
    try { sessionStorage.setItem(storageKey,JSON.stringify([...lastPlayed.keys()])) } catch {}
    index=0
    history=[]
    clue=false
    render()
  }
  function focusBlock(el) {
    el.focus({preventScroll:true})
    el.scrollIntoView({block:"nearest",behavior:"instant"})
  }
  function option(c, q, answered) {
    const right = answered && c[0]===q.expected
    const wrong = answered && !right && c[0]===history[index]
    const state = right ? "right" : wrong ? "wrong" : "idle"
    const verdict = right ? t("Correct answer","सही जवाब") : t("Incorrect choice","गलत चयन")
    const art = c[2]==="gold" ? '<span class="qz-gold">?</span>' : `<img src="/app/static/bins/${c[2]}.webp" alt="" decoding="async">`
    return `<button class="q-choice" data-pick="${c[0]}" data-result="${state}" ${answered?"disabled":""}
      aria-label="${label(c)}${right||wrong?', '+verdict:''}">
      <span class="qz-visual">
      <span class="qz-object" ${c[2]==="gold"?"":`style="--bin-image:url('/app/static/bins/${c[2]}.webp')"`}>${art}</span>
      ${right||wrong?`<span class="qz-mark" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="${right?"M5 17l7 8L28 6":"M7 7l18 18M25 7L7 25"}"/></svg></span>`:""}
    </span><strong>${label(c)}</strong></button>`
  }
  function binExample(q) {
    const sample=catalog.get(q.paired_item_id)
    if(!sample)return ""
    const [, ,color]=choices.find(c=>c[0]===sample.expected)
    const material=sample.expected==="Dry"
      ? t("Clean cardboard packaging","साफ़ गत्ते की पैकिंग")
      : t("Leftover food removed from the packaging","पैकेट से निकला बचा खाना")
    const note=sample.expected==="Dry"
      ? t("Only the clean shipping box goes here. Take the device to an e-waste collection point.",
          "सिर्फ़ साफ़ गत्ता इस डिब्बे में डालें। उपकरण ई-कचरा संग्रह केंद्र को दें।")
      : t("Only the leftover food goes here. Check locally before discarding the stained wrapper.",
          "सिर्फ़ बचा खाना इस डिब्बे में डालें। गंदे पैकेट के लिए स्थानीय सफ़ाईकर्मी से पूछें।")
    return `<div class="qz-example" data-bin="${sample.expected}">
      <img src="/app/static/bins/${color}.webp" alt="" loading="lazy" decoding="async">
      <div><b>${t("Bin example","डिब्बे का उदाहरण")} · ${answer(sample)}</b>
      <strong>${material}</strong><p>${note}</p>
      <a href="${sample.sources[0]}" target="_blank" rel="noopener noreferrer">${sourceName(sample.sources[0])}&nbsp;↗</a></div>
    </div>`
  }
  function guidance(q) {
    const prep=t(q.prep_tip,q.prep_hi)
    if(q.expected!=="Unknown") return `<p>${prep}</p>`
    const destination=q.art_key==="charger"
      ? t("E-waste collection","ई-कचरा संग्रह केंद्र")
      : t("Separate food and check the packaging","खाना अलग करें और पैकेट की जाँच करें")
    const steps=prep.split(hi()?"। ":". ")
    return `${binExample(q)}<div class="qz-referral"><strong>${t("Our suggestion","हमारा सुझाव")} → ${destination}</strong>
      <ol>${steps.map(step=>`<li>${step}</li>`).join("")}</ol></div>`
  }
  function render() {
    const score=history.filter(correct).length
    const points=value=>`★ ${t("Score","स्कोर")} ${value}`
    const q=round[index]
    const answered=index<history.length
    find("#quiz-modes").setAttribute("aria-label", t("Quiz length","सवालों की संख्या"))
    const modes = [[ "Quick five","पाँच सवाल"],["Safety six","सुरक्षा के छह सवाल"],["Full round · 12","पूरे 12 सवाल"]]
    page.querySelectorAll("[data-size]").forEach((b,i)=>{
      b.textContent=t(...modes[i])
      b.setAttribute("aria-pressed", String(+b.dataset.size===round.length))
      b.onclick=()=>{start(+b.dataset.size); focusBlock(find("h1"))}
    })
    if(!q) {
      app.after(modeNav)
      let streak=0, best=0, safe=0, safetyTotal=0
      history.forEach((pick,i)=>{
        const right=correct(pick,i)
        streak=right ? streak+1 : 0
        best=Math.max(best,streak)
        if(round[i].is_safety_trap){
          safetyTotal++
          if(right) safe++
        }
      })
      app.innerHTML=`<header><strong>${t("Your score","आपका स्कोर")}</strong>
        <h1 tabindex="-1">${score} / ${round.length}</h1>
        <p class="qz-stats">${Math.round(100*score/round.length)}% · ${t("Best streak","लगातार सही जवाब")} ${best} · ${t("Safety","सुरक्षा")} ${safe}/${safetyTotal}</p>
        <button class="qz-next" id="quiz-again">${t("Play again","फिर खेलें")} ↻</button></header>
        <div class="qz-practice">
          <a href="/sorter" target="_self">${t("Sort your own items","अपनी चीज़ें छाँटें")} →</a>
          <a href="/journey" target="_self">${t("Follow the waste journey","कचरे का सफ़र देखें")} →</a>
        </div>
        <section class="qz-review">${round.map((item,i)=>`<article>
          <strong>${correct(history[i],i)?"✓":"✗"} ${name(item)} → ${answer(item)}</strong>
          ${mistake(i)}${binExample(item)}<p>${t(item.prep_tip,item.prep_hi)}</p>${sources(item)}</article>`).join("")}</section>`
      find("#quiz-again").onclick=()=>{start(round.length);focusBlock(find("h1"))}
      return
    }
    const referral=q.expected==="Unknown"
    function result(answered) {
      return answered?`<div class="quiz-feedback" tabindex="-1">
      <div class="qz-fb-cards"><h2>${correct(history[index],index)?t("Correct","बिल्कुल सही"):t("Correct answer","सही जवाब")} · ${answer(q)}</h2>
      ${mistake(index)}
      <p>${t(q.explanation,q.reason_hi)}</p>
      ${guidance(q)}
      <small>${q.rule_id || (q.example_of?t("Practice example","अभ्यास का उदाहरण"):t("Local confirmation needed","स्थानीय पुष्टि ज़रूरी है"))}${hi()?"":" · "+q.legal_basis}</small>
      <div>${sources(q)} ${referral?`<a href="/map" target="_self">${t("Check locally","इलाके में जाँचें")} →</a>`:""}</div></div>

    </div>`:`<p class="qz-note">↗ ${t("Choose the gold option if the four bins don’t cover this item.","अगर चारों डिब्बों में सही विकल्प नहीं है तो सुनहरा बटन चुनें।")}</p>`
    }
    const stepLabel = t("Question","सवाल")
    app.innerHTML=`<div class="qz-stage">
    <aside class="qz-side">
      <div class="qz-art"><img src="/app/static/bhopal-van.webp" alt="" decoding="async"></div>
      <div class="qz-intro">
        <b>${t("Sorting Quiz","कचरा छँटाई क्विज़")}</b>
        <p>${stepLabel} ${index+1} / ${round.length} <span class="qz-points">${points(score)}</span></p>
      </div>
      <div class="qz-tip">
        <button id="qz-clue-btn" aria-controls="qz-clue-text" aria-expanded="${clue}">${clue?t("Hide hint","संकेत छिपाएँ"):t("Show hint","संकेत देखें")}</button>
        <p id="qz-clue-text" ${clue?"":"hidden"}>${t(q.clue_hint,q.clue_hi)}</p>
      </div>
      <ol class="qz-steps" aria-label="${t("Progress","प्रगति")}" data-count="${round.length}">
        ${round.map((_,i)=>`<li ${i===index?'aria-current="step"':""} data-state="${i>=history.length?"open":correct(history[i],i)?"right":"wrong"}">
        <button data-step="${i}" aria-label="${stepLabel} ${i+1}" ${i>history.length?"disabled":""}>${i+1}</button></li>`).join("")}
      </ol>
    </aside>
    <div class="qz-main">
      <p class="qz-ask">${t("Where should this go?","इसे कहाँ रखना चाहिए?")}</p>
      <h1 tabindex="-1">${name(q)}</h1>
    <section class="qz-play"><div class="qz-bin-grid">
      ${choices.map(c=>option(c,q,answered)).join("")}
    </div>
    <div class="qz-result">${result(answered)}</div>
    </section>
    <div class="qz-actions" tabindex="-1">
      <button id="qz-prev" ${index===0?"disabled":""}>← ${t("Previous","पिछला सवाल")}</button>
      <button class="qz-next" ${answered?"":"disabled"}>${index+1===round.length?t("See score","स्कोर देखें"):t("Next question","अगला सवाल")} →</button>
    </div>
    </div></div>`
    find(".qz-side").append(modeNav)
    function goTo(i) {
      index=i
      clue=false
      render()
      find("h1").focus({preventScroll:true})
      find(".qz-stage").scrollIntoView({block:"start",behavior:"instant"})
    }
    find("#qz-prev").onclick=()=>goTo(index-1)
    page.querySelectorAll("[data-step]").forEach(btn=>btn.onclick=()=>goTo(+btn.dataset.step))
    find("#qz-clue-btn").onclick=event=>{
      clue=!clue
      find("#qz-clue-text").hidden=!clue
      event.currentTarget.textContent=clue?t("Hide hint","संकेत छिपाएँ"):t("Show hint","संकेत देखें")
      event.currentTarget.setAttribute("aria-expanded",String(clue))
    }
    page.querySelectorAll(".q-choice").forEach(btn=>btn.onclick=()=>{
      if(index<history.length)return
      history.push(btn.dataset.pick)
      find(".qz-bin-grid").innerHTML=choices.map(c=>option(c,q,true)).join("")
      find(".qz-result").innerHTML=result(true)
      find(".qz-points").textContent=points(history.filter(correct).length)
      find(".qz-steps [aria-current]").dataset.state=correct(history[index],index)?"right":"wrong"
      const nextStep=find(`[data-step="${index+1}"]`)
      if(nextStep)nextStep.disabled=false
      find(".qz-next").disabled=false
      find(".quiz-feedback").focus({preventScroll:true})
    })
    find(".qz-next").onclick=()=>goTo(index+1)
  }
  shell.addEventListener("bc-lang-change",render,{signal:shell.listeners.signal})
  start(5)
}
