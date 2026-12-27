// Use one orthographic room. DOM targets follow the projected models, even on resize.
function buildInteractiveKitchen3D(canvas, state) {
  const stage = canvas.parentElement
  const reduced = matchMedia("(prefers-reduced-motion: reduce)")
  return modelScene(canvas, 1, 1, ({ T, scene, camera, draw, tools }) => {
    const {group, box, cylinder, part} = tools
    const room = group(scene)
    const ink = "#242d33", steel = "#a4b4bd", mint = "#286458", gold = "#e9a752"
    const wood = "#be6837", ice = "#cee7ee", ivory = "#fff4da"
    const ball = (p,c,x,y,z,w,h=w,d=w) => {
      const m = part(p,new T.SphereGeometry(1,24,16),c,x,y,z)
      m.scale.set(w,h,d)
      return m
    }
    const tube = (p,c,r,...points) => part(p,new T.TubeGeometry(
      new T.CatmullRomCurve3(points.map(v => new T.Vector3(...v))),24,r,10,false
    ),c,0,0,0)
    const jar = (p,x,y,z,r,h,c,cap) => {
      cylinder(p,c,r,h,x,y+h/2,z,"y")
      cylinder(p,cap,r*1.04,.09,x,y+h+.04,z,"y")
      cylinder(p,ivory,r*1.01,.035,x,y+h*.23,z,"y")
    }
    // Tile grout, inset fronts, brass pulls and the dark stone worktop.
    const floor=group(room)
    box(floor,"#bea991",36,.16,40,0,-.08,0)
    for(let i=-7;i<=7;i++) {
      box(floor,"#edceb0",2.48,.03,24,i*2.5,0,7)
      box(room,"#996e4a",2.48,2.55,2,i*2.5,1.31,-1.3,.04)
      for(const sign of [-1,1]){
        const x = i*2.5+sign*.62
        box(room,mint,1.21,2.26,.14,x,1.37,-.24,.04)
        box(room,"#347b69",1.03,2.02,.06,x,1.37,-.15,.03)
        box(room,gold,.09,.47,.12,x-sign*.4,2,-.08,.045)
        box(room,wood,1.23,3,.9,x,6.44,-1.84,.05)
        box(room,"#e49a5e",1.12,2.87,.06,x,6.45,-1.37,.03)
        box(room,ink,.5,.055,.08,x,5.13,-1.3,.02)
      }
    }
    for(let j=1;j<=10;j++) box(floor,"#b98e6c",36,.014,.025,0,.017,j*1.8)
    box(room,"#918471",36,10,.2,0,5,-2.5)
    for(let j=0;j<5;j++) for(let i=-14;i<=14;i++) {
      box(room,(i+j)%4 ? "#f8e1bf" : "#ffedcd",.976,.47,.06,i+(j%2)*.5,2.83+j*.49,-2.36,.02)
    }
    box(room,"#ffdf93",36,.055,.2,0,4.93,-1.63)
    box(room,ink,36,.22,2.76,0,2.67,-1.04,.06)
    box(room,"#566164",36,.035,2.74,0,2.78,-1.04)
    // Separate cooler and freezer, shelves recessed behind a hinged door.
    const fridge = group(room,0,0,.6)
    box(fridge,"#596769",2.68,5.62,1.95,0,2.91,-1,.13)
    box(fridge,ice,2.47,5.35,.12,0,2.94,0,.06)
    for(const s of [-1,1]) box(fridge,ivory,.13,5.48,1.04,s*1.26,2.94,.46,.06)
    for(const y of [.27,1.25,2.26,3.42,4.31,5.59]){
      box(fridge,"#ecfbff",2.48,.105,.96,0,y,.51,.035)
      box(fridge,"#8eb6c6",2.42,.05,.05,0,y-.04,1)
    }
    box(fridge,"#97c7d1",2.24,.7,.76,0,.74,.56,.08)
    box(fridge,ivory,.83,.06,.08,0,.96,.96,.025)
    for(let i=0;i<6;i++) ball(fridge,i%2?ivory:"#efb582",-.91+i*.36,3.73,.69,.163,.236,.163)
    box(fridge,"#c4a272",2.2,.17,.6,0,3.57,.68,.04)
    jar(fridge,-.82,4.39,.54,.24,.34,"#f48599","#fff6f0")
    jar(fridge,-.22,4.39,.54,.15,.61,"#b77ab4",gold)
    box(fridge,"#faffff",.91,.49,.65,.59,4.65,.55,.09)
    jar(fridge,.69,2.33,.48,.26,.72,"#c54f30",gold)
    for(let i=0;i<3;i++){
      const y=2.67+i*.14
      tube(fridge,"#ffce22",.104,[-.91,y,.64],[-.52,y-.16,.67],[.05,y+.07,.69])
      ball(fridge,"#70412d",-.91,y,.64,.084)
      ball(fridge,"#877338",.05,y+.07,.69,.087)
    }
    const door = group(fridge,-1.32,0,1.06)
    box(door,"#ef7952",2.65,5.58,.28,1.325,2.91,.15,.14)
    box(door,ivory,2.43,5.33,.09,1.32,2.91,-.014,.04)
    box(door,steel,.1,1.8,.21,2.39,3,.4,.05)
    for(const y of [1,2.9,4.32]){
      for(let i=0;i<3;i++) jar(door,.69+i*.65,y,-.28,.2,i===1?.81:.56,["#cb4934","#f8ae31","#509888"][i],ink)
      box(door,ice,2.21,.32,.61,1.31,y,-.31,.05)
    }
    door.rotation.y = -2.22
    // Gas hob, two trivets, pressure cooker with locking handle and regulator.
    const hob = group(room,0,2.81,-1)
    box(hob,ink,3,.23,1.92,0,.12,0,.08)
    box(hob,steel,2.98,.18,.07,0,.115,.96,.03)
    for(const x of [-.74,.74]){
      cylinder(hob,ink,.11,.14,x,.12,1.06)
      cylinder(hob,steel,.48,.09,x,.27,0,"y")
      cylinder(hob,ink,.34,.1,x,.31,0,"y")
      for(let j=0;j<4;j++){
        const a=j*Math.PI/2
        box(hob,ink,.11,.18,.26,x+Math.sin(a)*.48,.35,Math.cos(a)*.48,.03).rotation.y=a
      }
    }
    const pot = group(hob,.67,.42,0)
    cylinder(pot,steel,.56,.71,0,.39,0,"y")
    ball(pot,"#c8d4dc",0,.78,0,.62,.15,.62)
    cylinder(pot,ink,.09,.18,0,1,0,"y")
    box(pot,ink,.85,.14,.23,-.83,.64,.02,.055)
    box(pot,ink,.32,.15,.27,.61,.64,0,.05)
    box(hob,ink,3.12,.22,1.39,0,2.08,-.64,.06)
    box(hob,steel,3,.15,1.32,0,2.24,-.64,.035)
    for(let j=0;j<3;j++) cylinder(hob,j?ivory:"#f24c34",.04,.05,1-j*.15,2.08,.07)
    const spices = group(room,0,2.8,-1.82)
    for(let j=0;j<4;j++) jar(spices,j*.57,0,0,.23,.52,["#c83b19",gold,"#978841","#882916"][j],wood)
    const plant = group(room,0,2.8,-.86)
    cylinder(plant,"#e97744",.4,.64,0,.33,0,"y")
    cylinder(plant,wood,.44,.13,0,.61,0,"y")
    for(let j=-3;j<=3;j++) ball(plant,j%2?"#459444":"#257457",j*.16,1.2-Math.abs(j)*.09,j*.05,.16,.47,.12).rotation.z=-j*.38
    const board = group(room,0,2.83,-.43)
    box(board,wood,1.76,.105,1.17,0,0,0,.05)
    box(board,"#e6ab6f",1.68,.02,1.08,0,.058,0)
    // Each collectible stays a mesh throughout pick-up, flight and release.
    const items = Object.fromEntries(KITCHEN_ITEMS.map(({id})=>[id,group(room)]))
    const {banana,tea,tomato,carton,bottle,sanitary,battery} = items
    for(let i=-1;i<=1;i++){
      const peel = group(banana)
      peel.rotation.y=i*1.99
      tube(peel,"#ffbc04",.102,[0,.29,0],[0,.05,.06],[0,-.17,.35],[0,-.22,.64])
      tube(peel,"#ffed89",.055,[0,.12,.12],[0,-.08,.36],[0,-.16,.59])
      ball(peel,"#714221",0,-.22,.68,.068)
    }
    cylinder(banana,"#714221",.105,.11,0,.31,0,"y")
    const strainer=group(room)
    cylinder(strainer,steel,.47,.085,0,0,0,"y")
    cylinder(strainer,ink,.4,.088,0,.005,0,"y")
    box(strainer,steel,.54,.055,.102,-.66,0,0,.026)
    for(let i=0;i<23;i++){
      const a=i*2.4,r=Math.sqrt(i)*.075
      ball(tea,i%2?"#713618":"#442615",r*Math.cos(a),.11-r*.58,r*Math.sin(a),.12,.082,.065).rotation.y=a
    }
    // Spoiled tomato on the lower fridge shelf.
    ball(tomato,"#dc4524",0,0,0,.39,.32,.36)
    for(let i=0;i<4;i++) ball(tomato,"#75482a",-.13+i*.055,.11*Math.sin(i),.342,.08)
    for(let i=0;i<3;i++) ball(tomato,mint,0,.3,0,.23,.045,.073).rotation.y=i*1.1
    for(let i=0;i<3;i++) box(carton,i%2?"#925329":"#cb8744",1.12,.098,.7,0,i*.11-.11,0,.021).rotation.y=i*.1
    box(carton,"#ffe0aa",.16,.34,.79,0,0,0,.025)
    cylinder(bottle,"#51aedd",.24,.7,0,-.1,0,"y")
    ball(bottle,"#72cbea",0,.24,0,.24,.16,.24)
    cylinder(bottle,"#15519d",.12,.19,0,.44,0,"y")
    for(let j=0;j<3;j++) cylinder(bottle,"#a5ddf7",.246,.047,0,-.28+j*.18,0,"y")
    box(sanitary,"#ffb9c9",.84,.46,.54,0,0,0,.12)
    box(sanitary,"#c83260",.13,.48,.56,0,0,0,.04)
    box(sanitary,"#ee7595",.857,.084,.56,0,0,0,.04)
    for(const x of [-.16,.16]){
      cylinder(battery,ink,.13,.57,x,-.085,0,"y")
      cylinder(battery,"#f08437",.132,.18,x,.29,0,"y")
      cylinder(battery,steel,.065,.06,x,.4,0,"y")
    }
    const shelf=group(room)
    box(shelf,wood,2.64,.13,1.53,0,0,0,.05)
    const bins = ["Wet","Dry","Sanitary","Special care"].map((name,i)=>({
      ...buildBin(tools,room,name),key:STREAM_ORDER[i+1]
    }))
    const homes = {}, flights = new Map()
    const control = id => stage.querySelector('[data-item-id="'+id+'"]')
    const project = (el,x,y,w,h) => {
      if(!el) return
      const v=new T.Vector3(x,y,0).project(camera)
      Object.assign(el.style,{left:(v.x+1)*50+"%",top:(1-v.y)*50+"%",
        width:w*50/camera.right+"%",height:h*50/camera.top+"%"})
    }
    let narrow
    const slope=.165
    // y is the apparent height on the frontal plane, regardless of model depth.
    const at = (mesh,x,y,z) => mesh.position.set(x,y+slope*z,z)
    function layout(){
      const ratio=canvas.clientWidth/canvas.clientHeight
      narrow=ratio<1.32
      const width=narrow?Math.max(8.5,9.62*ratio):Math.max(15.8,6.98*ratio)
      const height=width/ratio, cy=narrow?1.26:2.48
      camera.position.set(0,cy+20*slope,20)
      camera.lookAt(0,cy,0)
      Object.assign(camera,{left:-width/2,right:width/2,top:height/2,bottom:-height/2})
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      const fx=narrow?-2.57:-3.46
      fridge.position.x=fx
      plant.position.x=narrow?5.8:width*.41
      spices.position.x=narrow?1.96:3.52
      hob.position.x=narrow?.27:.54
      board.position.x=narrow?2.72:2.96
      shelf.position.set(narrow?2.81:5.64,narrow?4.69:4.1,-1.13)
      const sx=shelf.position.x, sy=shelf.position.y
      const spots={
        banana:[board.position.x,3.19,-.35],tea:[narrow?.14:-1.54,2.99,.32],
        tomato:[fx-.12,1.51,1.12],bottle:[narrow?1.52:4.47,3.26,.23],
        carton:[narrow?-.44:-1.18,narrow?5.18:5.07,-.64],
        sanitary:[sx-.62,sy+.52,-.79],battery:[sx+.63,sy+.58,-.8]
      }
      strainer.position.set(spots.tea[0],2.856,.31)
      cartonShelf.position.set(spots.carton[0],spots.carton[1]-.34,-.86)
      for(const [id,[x,y,z]] of Object.entries(spots)){
        homes[id]=new T.Vector3(x,y+z*slope,z)
        project(control(id),x,y,1.12,1.07)
      }
      project(stage.querySelector("#sr-fridge"),fx,3.22,2.5,5.28)
      const ground=narrow?cy-height/2+.87:-.72
      floor.position.y=ground+5*slope-.03
      bins.forEach((b,i)=>{
        const s=narrow?.99:1.03
        const x=narrow?(i-1.5)*width*.241:Math.sign(i-1.5)*(width/2-([0,3].includes(i)?1.14:3.12))
        const y=ground
        at(b.root,x,y,5)
        b.root.scale.setScalar(s)
        project(stage.querySelector('[data-bin-zone="'+b.key+'"]'),x,y+1.39*s,1.85*s,2.98*s)
      })
      state.positionControls=layout
      draw()
    }
    const cartonShelf=group(room)
    box(cartonShelf,wood,1.54,.1,1.32,0,0,0,.04)
    state.redraw3D=draw
    state.consume=(id,key)=>{
      flights.set(id,{key,start:performance.now(),from:items[id].position.clone()})
      state.drag=null
      draw()
    }
    state.resetRoom=()=>{flights.clear();state.drag=null;draw()}
    layout()
    return blend=>{
      if(camera.top<=1) layout()
      if(reduced.matches) blend=1
      let moving=approach(door.rotation,"y",state.closed?0:narrow?-1.72:-2.27,blend)
      for(const [id,m] of Object.entries(items)){
        const flight=flights.get(id)
        m.visible=!state.sortedIds.has(id)||!!flight
        if(!m.visible) continue
        m.scale.setScalar(1)
        if(flight){
          const bin=bins.find(b=>b.key===flight.key)
          const t=reduced.matches?1:Math.min(1,(performance.now()-flight.start)/540)
          const dest=bin.root.position.clone()
          dest.y+=3.05
          m.position.lerpVectors(flight.from,dest,Math.min(1,t/.58))
          m.position.y+=Math.sin(Math.min(1,t/.58)*Math.PI)*.86-1.86*Math.max(0,(t-.58)/.42)**2
          m.scale.setScalar(1-.68*t*t)
          if(t===1){flights.delete(id);m.visible=false}
          moving=true
        }else if(state.drag?.id===id){
          at(m,(state.drag.x*2-1)*camera.right,camera.position.y-20*slope+(1-state.drag.y*2)*camera.top*Math.hypot(1,slope),8)
          m.scale.setScalar(1.18)
        }else{
          m.position.copy(homes[id])
          if(state.selectedItemId===id) m.position.y+=.18
        }
      }
      for(const b of bins){
        const open=state.hoverBin===b.key||Array.from(flights.values()).some(f=>f.key===b.key)
        moving=approach(b.lid.rotation,"x",open?-1.37:-.16,blend)||moving
      }
      return moving
    }
  })
}
