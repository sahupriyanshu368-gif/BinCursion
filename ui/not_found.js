// Build solid, bevelled digits once. A shared pair of materials keeps the sides darker.
function buildErrorNumber({T,scene,camera}){
  const four=new T.Shape()
  four.moveTo(.28,0)
  for(const [x,y] of [[.48,0],[.48,.2],[.56,.2],[.56,.38],[.48,.38],
    [.48,1],[.22,1],[0,.38],[0,.2],[.28,.2]])four.lineTo(x,y)
  four.closePath()
  const opening=new T.Path()
  opening.moveTo(.285,.365)
  opening.lineTo(.145,.365)
  opening.lineTo(.285,.805)
  opening.closePath()
  four.holes.push(opening)
  const zero=new T.Shape()
  zero.moveTo(0,.28)
  zero.lineTo(0,.72)
  zero.bezierCurveTo(0,1.12,.56,1.12,.56,.72)
  zero.lineTo(.56,.28)
  zero.bezierCurveTo(.56,-.12,0,-.12,0,.28)
  const counter=new T.Path()
  counter.moveTo(.205,.27)
  counter.bezierCurveTo(.205,.15,.355,.15,.355,.27)
  counter.lineTo(.355,.73)
  counter.bezierCurveTo(.355,.85,.205,.85,.205,.73)
  counter.closePath()
  zero.holes.push(counter)
  const settings={depth:.19,bevelSize:.012,bevelThickness:.016,bevelSegments:4,curveSegments:18}
  const materials=[0xe92e19,0x9f1e10].map(color=>new T.MeshStandardMaterial({color,roughness:.62}))
  const fourMesh=new T.ExtrudeGeometry(four,settings)
  const zeroMesh=new T.ExtrudeGeometry(zero,settings)
  for(const i of [-1,0,1]){
    const digit=new T.Mesh(i===0?zeroMesh:fourMesh,materials)
    digit.position.set(i*.625-.28,-.5,-.095)
    scene.add(digit)
  }
  camera.position.set(-2,5.8,22)
  camera.lookAt(0,0,0)
  return ()=>false
}

function renderPage({parentElement}) {
  const page=parentElement.querySelector(".nf-page")
  if(page.started)return
  page.started=true
  const shell=page.closest(".shell")
  const {signal}=shell.listeners
  const find=s=>page.querySelector(s)
  const message=find(".nf-message")
  modelScene(find(".nf-code canvas"),1.93,1.15,buildErrorNumber)
  const drive=find(".nf-drive")
  const cast=find(".nf-cast")
  const skip=find(".nf-skip")
  const reduced=matchMedia("(prefers-reduced-motion: reduce)")
  let landedAt=0, start=0, frame=0, distance=0, drawCast
  const duration=4900
  function translate(){
    skip.textContent=shell.bcLang()==="hi"?"एनीमेशन छोड़ें →":"Skip animation →"
  }
  translate()
  shell.addEventListener("bc-lang-change",translate,{signal})
  function finish(){
    if(landedAt)return
    cancelAnimationFrame(frame)
    landedAt=performance.now()
    page.dataset.scene="landed"
    message.style.clipPath=""
    drawCast?.()
  }
  skip.onclick=()=>{
    finish()
    find(".nf-actions a").focus({preventScroll:true})
  }
  reduced.addEventListener("change",()=>{if(reduced.matches)finish();drawCast?.()},{signal})
  signal.addEventListener("abort",()=>cancelAnimationFrame(frame),{once:true})
  function advance(now){
    if(signal.aborted || landedAt)return
    if(shell.querySelector(".bc-transition").dataset.phase!=="idle"){
      frame=requestAnimationFrame(advance)
      return
    }
    if(!start){
      start=now
      page.dataset.scene="driving"
    }
    const p=Math.min(1,(now-start)/duration)
    const width=drive.offsetWidth
    const x=page.clientWidth-(page.clientWidth+width)*p
    distance=(page.clientWidth-x)*10.2/width
    drive.style.transform="translate3d("+x+"px,0,0)"
    // The reveal edge travels with the rear of the vehicle, including on resize.
    message.style.clipPath="inset(0 0 0 "+Math.max(0,x+width*.86)+"px)"
    if(p===1)finish()
    else frame=requestAnimationFrame(advance)
  }
  if(reduced.matches)finish()
  else {
    frame=requestAnimationFrame(advance)
    modelScene(drive.querySelector("canvas"),10.2,5.75,context=>{
      const {van,wheels}=buildBhopalVan(context)
      van.rotation.y=Math.PI
      context.camera.position.set(0,1.8,24)
      context.camera.lookAt(0,0,0)
      return ()=>{
        if(landedAt)return false
        for(const {hub,side} of wheels)hub.rotation.z=-side*distance/.675
        van.position.y=-2.18+Math.sin(distance*3)*.025
        van.rotation.z=Math.sin(distance*2)*.007
        return true
      }
    })
  }

  // One shared orthographic stage keeps all four hinged lids and shadows aligned.
  const targets=Array.from(cast.querySelectorAll("img"))
  let layout=[]
  function measure(){
    const box=cast.getBoundingClientRect()
    const unit=10/box.height
    layout=targets.map(img=>({
      x:(img.offsetLeft+img.offsetWidth/2-box.width/2)*unit,
      scale:img.offsetWidth*unit/1.58
    }))
    drawCast?.()
  }
  const observer=new ResizeObserver(measure)
  observer.observe(cast)
  targets.forEach(img=>observer.observe(img))
  signal.addEventListener("abort",()=>observer.disconnect(),{once:true})
  measure()
  modelScene(cast.querySelector("canvas"),.1,10,({scene,tools,camera,draw})=>{
    drawCast=draw
    camera.position.set(0,2,24)
    camera.lookAt(0,0,0)
    const bins=["Wet","Dry","Sanitary","Special care"].map((stream,i)=>({
      ...buildBin(tools,scene,stream),phase:i*1.75,delay:[.08,.28,.19,0][i]
    }))
    let nextTurn=2, dancer=0
    return ()=>{
      if(!landedAt)return false
      const still=reduced.matches
      const elapsed=(performance.now()-landedAt)/1000
      if(!still && elapsed>nextTurn){
        dancer=(dancer+1+Math.floor(Math.random()*3))%4
        bins[dancer].turn=elapsed
        nextTurn=elapsed+2+Math.random()*2
      }
      bins.forEach(({root,lid,phase,delay,turn},i)=>{
        const {x,scale}=layout[i]
        const time=still?2:Math.max(0,elapsed-delay)
        const flight=Math.min(1,time/.59)
        const after=Math.max(0,time-.59)
        const bounce=scale*1.25*Math.abs(Math.sin(after*12))*Math.exp(-5.6*after)
        const beat=still?0:Math.sin(time*3+phase)
        const spin=still||!turn?1:Math.min(1,(elapsed-turn)/1.12)
        const yaw=spin*spin*(3-2*spin)*Math.PI*2
        root.scale.setScalar(scale)
        root.position.set(x,-5+240/cast.clientHeight+12*(1-flight*flight)+bounce,0)
        root.rotation.y=(i < 2 ? .22 : -.22)+beat*.13+yaw
        root.rotation.z=beat*.048
        lid.rotation.x=-(.53+beat*.14+(still?0:.08*Math.sin(time*7+phase)))
      })
      return !still
    }
  })
}
