function renderPage({parentElement,data,setStateValue}) {
  const root=parentElement.querySelector(".map-page")
  const shell=root.closest(".shell")
  const find=s=>root.querySelector(s)
  const {wards}=JSON.parse(find("#map-civic-data").textContent)
  const state=root.mapState ??= {seq:0,markers:new Map(),ward:"48"}
  const mapEl=find("#mp-leaflet")
  const layerBtns=Array.from(root.querySelectorAll("[data-layer]"))
  const out=find("#mp-resolve-out")
  const input=find("#mp-resolve-input")
  const clearBtn=find("#mp-resolve-clear")
  const syncClear=()=>{if(clearBtn)clearBtn.hidden=!input.value.trim()}
  const reduced=matchMedia("(prefers-reduced-motion: reduce)")
  const t=(en,hi)=>shell.dataset.lang==="hi"?hi:en
  const label=w=>localityName(w,shell.dataset.lang==="hi")
  const selectedLabel=w=>state.village && w.ward==="48"?t("Shahpura village","शाहपुरा गाँव"):label(w)
  const portal="https://www.bmconline.gov.in/sap/bc/ui5_ui5/sap/zbmcprdhome/index.html"
  function showWard(code,move=false){
    state.ward=code
    const w=wards.find(item=>item.ward===code)
    const active=code==="48"
    for(const b of root.querySelectorAll("[data-ward]"))b.setAttribute("aria-pressed",String(b.dataset.ward===code))
    find("#mp-hud-ward").textContent=w?selectedLabel(w):t("Select a locality","इलाका चुनें")
    find("#mp-hud-coords").textContent=w?w.lat.toFixed(4)+"°N · "+w.lng.toFixed(4)+"°E":""
    state.highlight?.(w)
    if(move && w && state.map){
      const point=[w.lat,w.lng]
      if(reduced.matches)state.map.setView(point,14)
      else state.map.flyTo(point,14,{duration:.65})
    }
    const info=find("#mp-advice")
    info.replaceChildren()
    function line(tag,text,href){
      const el=document.createElement(tag)
      el.textContent=text
      if(href){el.href=href;el.target=href.startsWith("/")?"_self":"_blank";el.rel="noopener"}
      info.append(el)
    }
    line("h2",w?selectedLabel(w):t("Check your locality","अपना इलाका जाँचें"))
    if(w && shell.dataset.lang!=="hi")line("p",w.localities.join(" · "))
    if(w && shell.dataset.lang==="hi")line("p",{
      "48":"अरेरा कॉलोनी · शाहपुरा गाँव · दस नंबर मार्केट",
      "51":"शाहपुरा ए और बी · मनीषा मार्केट","80":"सर्वधर्म ए · कोलार रोड",
      "82":"दानिश कुंज · सर्वधर्म बी","52":"रोहित नगर · बावड़िया कलाँ","08":"संत हिरदाराम नगर"
    }[code])
    line("p",active?t("169 verified items. Separate wet scraps, clean dry materials, wrapped sanitary waste and special care items before pickup.","169 वस्तुओं के नियम उपलब्ध हैं। गीला, साफ़ सूखा, लपेटा हुआ सैनिटरी और विशेष देखभाल वाला कचरा अलग रखें।"):
      t("Local sorting instructions are not verified for this area. Use the general guide and ask your municipality about collection.","इस क्षेत्र के स्थानीय नियमों की पुष्टि नहीं हुई है। सामान्य गाइड पढ़ें और संग्रह के लिए नगर निगम से पूछें।"))
    line("a",active?t("Look up an item →","वस्तु खोजें →"):t("Read the guide →","गाइड पढ़ें →"),active?"/":"/guide")
    line("a",t("Bhopal municipal portal ↗","भोपाल नगर निगम ↗"),portal)
    line("small",t("The blue circle shows the approximate area. Official boundaries may differ. Pickup times and drop-off points are unverified.","नीला घेरा अनुमानित इलाका दिखाता है। आधिकारिक सीमाओं, संग्रह के समय और केंद्रों की पुष्टि नहीं हुई है।"))
  }
  function choose(code,village=false){
    state.village=village
    input.value=""
    syncClear()
    state.seq++
    state.res=null
    out.replaceChildren()
    root.querySelectorAll(".mp-quick-loc button").forEach(b=>b.setAttribute("aria-pressed","false"))
    showWard(code,true)
  }
  function focusCandidates(candidates){
    if(!candidates?.length || !state.map)return
    const matched=candidates.map(c=>wards.find(w=>w.ward===c.ward)).filter(Boolean)
    if(!matched.length)return
    showWard(matched[0].ward,false)
    if(matched.length===1){
      const pt=[matched[0].lat,matched[0].lng]
      if(reduced.matches)state.map.setView(pt,14)
      else state.map.flyTo(pt,14,{duration:.65})
      return
    }
    const lats=matched.map(w=>w.lat), lngs=matched.map(w=>w.lng)
    const bounds=[[Math.min(...lats)-.008,Math.min(...lngs)-.01],[Math.max(...lats)+.008,Math.max(...lngs)+.01]]
    if(reduced.matches)state.map.fitBounds(bounds,{maxZoom:14})
    else state.map.flyToBounds(bounds,{duration:.65,maxZoom:14})
  }
  function findLocalWard(raw){
    const q=(raw||"").trim().toLowerCase()
    if(!q)return null
    if(/^(shahpura|शाहपुरा|kolar|कोलार|sarvadharm|सर्वधर्म)$/.test(q))return null
    const hits=wards.filter(w=>{
      const hay=[w.ward,w.name,...(w.localities||[])].join(" ").toLowerCase()
      return hay.includes(q)
    })
    return hits.length===1 ? hits[0] : null
  }
  function resolution(res){
    out.replaceChildren()
    if(!res)return
    const pending=res.candidates?.length
    const text=document.createElement("strong")
    text.textContent=pending?t("Which area do you mean?","कौन सा इलाका है?"):res.ward?selectedLabel(wards.find(w=>w.ward===res.ward)):t("No matching locality found.","यह इलाका सूची में नहीं मिला।")
    out.append(text)
    const wrap=document.createElement("div")
    wrap.className="mp-cand-list"
    for(const c of res.candidates||[]){
      const button=document.createElement("button")
      button.textContent=c.ward==="48"?t("Shahpura village","शाहपुरा गाँव"):label(wards.find(w=>w.ward===c.ward))
      button.onclick=()=>{choose(c.ward,c.ward==="48");jump()}
      wrap.append(button)
    }
    if(!pending){
      const a=document.createElement("a")
      a.href=res.ward==="48"?"/":"/guide"
      a.target="_self"
      a.textContent=res.ward==="48"?t("Search 169 items →","169 वस्तुएँ खोजें →"):t("General guidelines →","सामान्य नियम →")
      const b=document.createElement("a")
      b.href=portal;b.target="_blank";b.rel="noopener"
      b.textContent=t("Check with BMC ↗","नगर निगम से पूछें ↗")
      wrap.append(a,b)
    }
    out.append(wrap)
  }
  function jump(){find(".mp-workspace").scrollIntoView({block:"center",behavior:reduced.matches?"instant":"smooth"})}
  function translate(){
    const list=find("#mp-ward-list")
    list.replaceChildren()
    for(const w of wards){
      const btn=document.createElement("button")
      btn.dataset.ward=w.ward
      btn.textContent=label(w)
      btn.onclick=()=>{choose(w.ward);jump()}
      list.append(btn)
    }
    input.setAttribute("aria-label",t("Bhopal locality","भोपाल का इलाका"))
    root.querySelectorAll("[data-loc]").forEach((b,i)=>b.textContent=t(b.dataset.loc,["शाहपुरा","कोलार","अरेरा कॉलोनी"][i]))
    showWard(state.ward)
    if(state.offline)mapEl.textContent=t("Map offline. Use the locality list below.","नक्शा उपलब्ध नहीं है। नीचे इलाका चुनें।")
    resolution(state.res)
  }
  if(!root.ready){
    root.ready=true
    const {signal}=shell.listeners
    const selected=shell.querySelector("#locality-select").value
    state.village=selected==="shahpura-48"
    if(selected==="shahpura-51")state.ward="51"
    else if(!selected.endsWith("-48"))state.ward=null
    translate()
    shell.addEventListener("bc-lang-change",translate,{signal})
    shell.addEventListener("bc-locality-change",e=>{
      const id=e.detail.id
      choose(e.detail.covered?"48":id==="shahpura-51"?"51":null,id==="shahpura-48")
      if(id.endsWith("-80"))submit("Kolar")
    },{signal})
    let frame
    const tilt=()=>{
      cancelAnimationFrame(frame)
      frame=requestAnimationFrame(()=>{
        const rect=find(".mp-intro").getBoundingClientRect()
        const f=Math.max(0,Math.min(1,(rect.bottom-shell.querySelector(".topbar").offsetHeight)/rect.height))
        find(".mp-workspace").style.transform=reduced.matches||!f?"none":"rotate("+(-f*f*(innerWidth<=760?1.5:3))+"deg)"
      })
    }
    document.addEventListener("scroll",tilt,{capture:true,passive:true,signal})
    window.addEventListener("resize",tilt,{signal})
    reduced.addEventListener("change",tilt,{signal})
    signal.addEventListener("abort",()=>{cancelAnimationFrame(frame);state.map?.remove()},{once:true})
    tilt()
    function submit(query){
      if(!query.trim())return
      input.value=query
      syncClear()
      const qLow=query.trim().toLowerCase()
      root.querySelectorAll(".mp-quick-loc button").forEach(b=>{
        const loc=(b.dataset.loc||"").toLowerCase()
        b.setAttribute("aria-pressed",String(qLow===loc || qLow===b.textContent.trim().toLowerCase()))
      })
      state.village=/shahpura|शाहपुरा/i.test(query)
      const direct=findLocalWard(query)
      if(direct)showWard(direct.ward,true)
      setStateValue("event",{seq:++state.seq,query})
    }
    input.addEventListener("input",syncClear,{signal})
    if(clearBtn){
      clearBtn.onclick=()=>{
        input.value=""
        syncClear()
        state.res=null
        out.replaceChildren()
        root.querySelectorAll(".mp-quick-loc button").forEach(b=>b.setAttribute("aria-pressed","false"))
        input.focus()
      }
    }
    find("#mp-resolve-form").onsubmit=e=>{e.preventDefault();submit(input.value)}
    root.querySelectorAll("[data-loc]").forEach(b=>b.onclick=()=>submit(b.dataset.loc || b.textContent))
    syncClear()
    async function initLeaflet() {
      if (!mapEl) return
      try {
        const rootNode = mapEl.getRootNode()
        if (rootNode && !rootNode.querySelector('link[data-leaflet-css="1"]')) {
          const link = document.createElement("link")
          link.rel = "stylesheet"
          link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          link.dataset.leafletCss = "1"
          if (rootNode instanceof ShadowRoot) rootNode.prepend(link)
          else document.head.append(link)
        }
        const mod = await import("https://esm.sh/leaflet@1.9.4")
        if(signal.aborted)return
        const L = mod.default || mod

        const map = L.map(mapEl, { center: [23.2167, 77.4344], zoom: 13, scrollWheelZoom: false, dragging: !L.Browser.mobile })
        state.map = map

        const sat = L.layerGroup([
          L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { attribution: "Imagery © Esri", maxZoom: 18 }),
          L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", { maxZoom: 18, opacity: 0.9 })
        ])
        const terrain = L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", { attribution: "Terrain © OpenTopoMap · OSM", maxZoom: 17 })

        state.layers = { satellite: sat, terrain }
        state.activeBase = sat.addTo(map)


        // Geographic meter-based circle so zooming in/out scales accurately with real Bhopal distance.
        const WARD_RADIUS_M = { "48": 820, "51": 760, "80": 850, "82": 850, "52": 900, "08": 950 }
        const haloOuter = L.circle(map.getCenter(), {
          radius: 820,
          color: "#103ba1",
          weight: 3,
          opacity: 0.95,
          fillColor: "#328aff",
          fillOpacity: 0.24,
          interactive: false,
          className: "mp-halo"
        })
        const haloInner = L.circle(map.getCenter(), {
          radius: 740,
          color: "#fffde9",
          weight: 2,
          dashArray: "7 6",
          opacity: 0.9,
          fill: false,
          interactive: false,
          className: "mp-halo-inner"
        })
        state.highlight = w => {
          if (!w) {
            haloOuter.remove()
            haloInner.remove()
            return
          }
          const r = WARD_RADIUS_M[w.ward] || 820
          haloOuter.setLatLng([w.lat, w.lng]).setRadius(r).addTo(map)
          haloInner.setLatLng([w.lat, w.lng]).setRadius(Math.max(200, r - 70)).addTo(map)
          const el = haloOuter.getElement()
          if (el) el.dataset.area = w.ward
          state.markers.get(w.ward)?.bringToFront()
        }
        for (const w of wards) {
          const isLive = w.ward === "48"
          const marker = L.circleMarker([w.lat, w.lng], {
            radius: isLive ? 10 : 7,
            color: "#ffffff",
            weight: 2.5,
            fillColor: isLive ? "#c52e21" : "#1d4ed8",
            fillOpacity: 0.95
          }).addTo(map)
          marker.on("click", () => choose(w.ward))
          state.markers.set(w.ward, marker)
        }

        for (const btn of layerBtns) {
          btn.onclick = () => {
            const key = btn.dataset.layer
            if (!state.layers[key] || state.layers[key] === state.activeBase) return
            if (state.activeBase) map.removeLayer(state.activeBase)
            state.activeBase = state.layers[key].addTo(map)
            for (const b of layerBtns) b.setAttribute("aria-pressed", b.dataset.layer === key ? "true" : "false")
          }
        }
        showWard(state.ward,true)
        const observer=new ResizeObserver(()=>map.invalidateSize())
        observer.observe(mapEl)
        signal.addEventListener("abort",()=>observer.disconnect(),{once:true})
      } catch {
        state.offline=true
        mapEl.textContent=t("Map offline. Use the locality list below.","नक्शा उपलब्ध नहीं है। नीचे इलाका चुनें।")
        layerBtns.forEach(b=>b.disabled=true)
      }
    }
    initLeaflet()
  }


  if(data?.resolution && data.seq===state.seq){
    state.res=data.resolution
    if(state.res.ward)showWard(state.res.ward,true)
    else if(state.res.candidates?.length)focusCandidates(state.res.candidates)
    else{
      const direct=findLocalWard(input.value)
      if(direct)showWard(direct.ward,true)
    }
    resolution(state.res)
  }
}
