// Bhopal's yellow door-to-door mini tipper, modelled from the photograph linked in the guide.
// World axes: +X points towards the cab, +Y up, +Z towards the initial loading side.
function buildBhopalVan({ T, scene, tools, lettering = true }) {
  const { group, box, cylinder, part, shadow, print } = tools
  const van = group(scene, 0, -2.18)
  // Warm Bhopal morning sunlight beam catching the yellow cab and open hoppers.
  const morningSun = new T.DirectionalLight(0xffe7b8, 1.35)
  morningSun.position.set(9, 10, 6)
  scene.add(morningSun)
  const yellow = "#ffbf0b", bumper = "#29333e", trim = "#1c2228", steel = "#87939e"
  const chrome = "#c9d4d9", rubber = "#181b1f"
  const hinges = []
  const glass = new T.MeshPhongMaterial({ color: "#213342", specular: "#516476", shininess: 38 })
  const sideGlass = new T.MeshPhongMaterial({
    color: "#243747", transparent: true, opacity: .32, side: T.DoubleSide, depthWrite: false
  })
  function panel(parent, shape, depth, paint, z, bevel = .015) {
    const geo = new T.ExtrudeGeometry(shape, {
      depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10
    })
    return part(parent, geo, paint, 0, 0, z-depth/2)
  }
  function polygon(points) {
    return new T.Shape(points.map(([x,y]) => new T.Vector2(x,y)))
  }
  function label(parent, text, x, y, z, width, height, color) {
    return print(parent, width,height,x,y,z, (ctx,w,h) => {
      ctx.fillStyle = color
      const family = 'VanMukta, "Nirmala UI", "Noto Sans Devanagari", sans-serif'
      ctx.font = "700 100px " + family
      const sample = ctx.measureText(text)
      const scale = Math.min(.96*w/sample.width, .88*h/(sample.actualBoundingBoxAscent + sample.actualBoundingBoxDescent))
      ctx.font = "700 " + Math.floor(100*scale) + "px " + family
      ctx.textAlign = "center"
      const bounds = ctx.measureText(text)
      const y = (h + bounds.actualBoundingBoxAscent - bounds.actualBoundingBoxDescent)/2
      ctx.shadowColor = "rgba(15,25,30,.22)"
      ctx.shadowOffsetY = 1.5
      ctx.fillText(text,w/2,y)
    })
  }
  function tag(root, bay, side) {
    root.traverse(node => {
      if (node.isMesh) node.userData = {bay, side}
    })
  }
  function hinge(root, bay, side, axis, closed, open) {
    tag(root,bay,side)
    root.rotation[axis] = closed
    hinges.push({root,bay,side,axis,closed,open})
  }

  // The two axles share a tyre and pressed-steel wheel design.
  const wheels = []
  const tyre = new T.TorusGeometry(.526,.149,16,48)
  const lip = new T.TorusGeometry(.365,.024,8,40)
  function wheel(parent,x) {
    const hub = group(parent,x,.675,1.29)
    wheels.push({ hub, side: parent.rotation.y ? -1 : 1 })
    part(hub,tyre,rubber,0,0,0)
    cylinder(hub,rubber,.57,.307,0,0,0)
    cylinder(hub,"#303338",.49,.317,0,0,0)
    cylinder(hub,rubber,.448,.324,0,0,0)
    cylinder(hub,"#495360",.37,.34,0,0,0)
    part(hub,lip,steel,0,0,.17)
    cylinder(hub,trim,.301,.352,0,0,0)
    cylinder(hub,"#404b56",.214,.383,0,0,0)
    cylinder(hub,bumper,.102,.46,0,0,0)
    for (let i=0; i<5; i++) {
      const a = i*2*Math.PI/5
      cylinder(hub,chrome,.029,.048,.151*Math.sin(a),.151*Math.cos(a),.207)
    }
    shadow(parent,1.88,1.18,x,1.29)
  }

  shadow(van,10.8,5.5)
  shadow(van,9.45,3.8)
  box(van,trim,8.12,.28,2.12,-.04,1.12,0,.05)
  box(van,"#22567c",5.62,.25,2.36,-1.49,1.32,0,.03)
  box(van,bumper,5.59,.16,2.91,-1.59,1.54,0,.03)
  for (const x of [-2.65,2.47]) cylinder(van,trim,.123,2.59,x,.675,0)
  box(van,trim,1.22,.64,1.7,-.68,.83,0,.08)
  box(van,bumper,.2,.19,3.01,-4.35,1.14,0,.025)

  // Curved roof, windscreen pillars, front bumper and the roof-mounted loudspeaker.
  const roof = new T.Shape()
  roof.moveTo(1.27,3.93).lineTo(1.27,4.03).quadraticCurveTo(1.28,4.17,1.5,4.17)
  roof.lineTo(2.91,4.17).quadraticCurveTo(3.14,4.17,3.27,4.01).lineTo(3.13,3.92)
  panel(van,roof,2.87,yellow,0,.05)
  box(van,yellow,.152,3.09,2.85,1.3,2.52,0,.065)
  box(van,trim,.08,2.85,2.86,1.18,2.65,0,.035)
  box(van,bumper,2.13,.13,2.84,2.51,1.52,0,.045)
  const nose = new T.Shape()
  nose.moveTo(3.53,.92).lineTo(4.34,.92).lineTo(4.34,2.23)
  nose.quadraticCurveTo(4.34,2.46,4.165,2.605).lineTo(3.55,2.66)
  panel(van,nose,2.76,yellow,0,.09)
  const screen = group(van,3.695,3.34)
  screen.rotation.z = .598
  box(screen,trim,.145,1.84,2.9,0,0,0,.068)
  box(screen,glass,.147,1.61,2.69,.025,.042,0,.06)
  // Sky and dashboard reflections across the sloping glass.
  print(screen,2.61,1.47,.1,.045,0, (ctx,w,h) => {
    const sky = ctx.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,"#c1d9e391")
    sky.addColorStop(.57,"#3d576bb8")
    sky.addColorStop(1,"#0e1e2ad4")
    ctx.fillStyle = sky
    ctx.fillRect(0,0,w,h)
    ctx.transform(1,0,-.49,1,0,0)
    ctx.fillStyle = "#d3f4ff21"
    ctx.fillRect(w*.29,0,w*.16,h)
    ctx.fillRect(w*.49,0,w*.024,h)
    ctx.fillRect(w*.97,0,w*.08,h)
  }).rotation.y = Math.PI/2
  box(screen,bumper,.16,.15,2.66,.04,-.79,0,.052)
  for (const z of [-.65,.65]) {
    box(screen,rubber,.054,.06,1.09,.113,-.58,z,.015).rotation.x = -.11
    box(screen,trim,.056,.38,.05,.12,-.716,z-.14,.018).rotation.x = .72
  }
  box(van,bumper,.57,.73,3.02,4.18,1.066,0,.115)
  box(van,trim,.1,.46,1.67,4.426,1.72,0,.045)
  for (const y of [1.57,1.69,1.81]) box(van,steel,.063,.046,1.59,4.48,y,0,.019)
  box(van,trim,.06,.35,1.4,4.47,1.051,0,.025)
  box(van,"#ffbf25",.05,.194,.88,4.51,1.07,0,.013)
  box(van,chrome,.06,.038,2.72,4.463,1.32,0,.01)
  cylinder(van,chrome,.106,.085,4.482,1.73,0,"x")
  cylinder(van,bumper,.075,.088,4.485,1.73,0,"x")
  box(van,trim,.32,.07,.25,2.26,4.26,0,.025)
  const horn = new T.CylinderGeometry(.228,.074,.45,32,1,true)
  const hornPaint = new T.MeshPhongMaterial({color:"#f5eee0", side:T.DoubleSide})
  part(van,horn,hornPaint,2.31,4.43,0).rotation.z = -Math.PI/2
  cylinder(van,steel,.079,.22,2.026,4.43,0,"x")
  cylinder(van,trim,.071,.05,2.22,4.43,0,"x")

  // The cab doors pivot at the front edge. The cabin remains visible through each cutout.
  const cabDoor = new T.Shape()
  cabDoor.moveTo(1.46,1.56).lineTo(1.46,3.99).lineTo(2.92,3.99)
  cabDoor.quadraticCurveTo(3.08,3.99,3.21,3.79).lineTo(3.96,2.63)
  cabDoor.lineTo(3.96,.91).lineTo(3.37,.91)
  cabDoor.quadraticCurveTo(3.21,1.56,2.54,1.56).lineTo(1.46,1.56)
  const windowCut = new T.Path()
  windowCut.moveTo(1.69,2.99).lineTo(1.69,3.824).lineTo(2.89,3.824)
  windowCut.quadraticCurveTo(3.015,3.82,3.13,3.65).lineTo(3.74,2.72)
  windowCut.lineTo(1.88,2.92).quadraticCurveTo(1.69,2.93,1.69,2.99)
  cabDoor.holes.push(windowCut)
  box(van,trim,.45,.53,2.7,3.52,2.39,0,.085)
  const steering = group(van,3.09,2.54,.71)
  steering.rotation.z = -.52
  part(steering,new T.TorusGeometry(.29,.027,8,32),rubber,0,0,0).rotation.y = Math.PI/2
  cylinder(steering,trim,.054,.61,.255,0,0,"x")
  box(steering,trim,.05,.05,.57,0,0,0,.02)

  for (const side of [1,-1]) {
    const flank = group(van)
    if (side < 0) flank.rotation.y = Math.PI
    wheel(flank,-2.65*side)
    wheel(flank,2.47*side)
    box(flank,bumper,.305,.44,.23,-2.65*side,.92,1.055,.04)
    box(flank,steel,.993,.068,.136,-2.65*side,.965,1.125,.03)
    box(flank,trim,.103,.64,.51,-3.47*side,.71,1.27,.02)
    box(flank,trim,.094,.53,.47,1.62*side,.67,1.26,.025)
    box(flank,bumper,1.61,.086,.54,-2.65*side,1.425,1.26,.026)
    cylinder(flank,steel,.134,1.28,.45*side,.924,1.04,"x")
    box(flank,"#444850",.39,.96,.93,1.918*side,2.27,.707,.12).rotation.z = side*.13
    box(flank,"#40454e",1.05,.24,.98,2.325*side,1.81,.707,.093)
    box(flank,trim,.25,.32,.58,1.862*side,2.85,.707,.072)
    box(flank,yellow,.147,1.84,.123,3.644*side,3.346,1.405,.048).rotation.z = side*.595
    box(flank,yellow,.215,3.022,.16,1.343*side,2.516,1.38,.05)
    const arch = new T.TorusGeometry(.784,.073,10,36,Math.PI)
    part(flank,arch,yellow,2.47*side,.675,1.397)
    part(flank,new T.TorusGeometry(.733,.045,8,36,Math.PI),trim,2.47*side,.675,1.37)
    box(flank,trim,.11,.25,.38,-4.476*side,1.345,1.06,.023)
    box(flank,"#cb2717",.085,.153,.258,-4.506*side,1.348,1.036,.02)
    box(flank,"#ffab23",.085,.15,.13,-4.505*side,1.348,1.23,.012)
    // Lamp housing wraps around the front corner.
    box(flank,steel,.427,.676,.626,4.222*side,1.779,1.106,.082)
    box(flank,"#eef6f9",.118,.463,.54,4.403*side,1.742,1.1,.047)
    cylinder(flank,steel,.174,.05,4.459*side,1.751,1.125,"x")
    cylinder(flank,"#e5f4ff",.138,.055,4.462*side,1.751,1.125,"x")
    box(flank,"#ff9123",.144,.112,.44,4.392*side,2.028,1.137,.027)
    cylinder(flank,chrome,.098,.051,4.459*side,1.032,1.01,"x")
    const pivot = group(van,3.977,0,side*1.435)
    const door = group(pivot,-3.977,0,0)
    panel(door,cabDoor,.087,yellow,0,.024)
    const pane = new T.Shape(windowCut.getPoints(14))
    part(door,new T.ShapeGeometry(pane),sideGlass,0,0,0)
    const edge = new T.BufferGeometry().setFromPoints(windowCut.getPoints(14))
    const seal = new T.LineLoop(edge,new T.LineBasicMaterial({color:trim}))
    seal.position.z = side*.069
    door.add(seal)
    box(door,yellow,2.37,.045,.052,2.73,2.535,side*.055,.021).rotation.z = -.108
    box(door,yellow,1.069,.092,.117,1.992,1.56,side*.05,.042)
    box(door,trim,.117,.311,.079,1.569,2.365,side*.082,.037)
    cylinder(door,steel,.041,.04,1.715,2.26,side*.079)
    box(door,bumper,.214,.071,.35,3.539,2.764,side*.146,.022)
    box(door,trim,.16,.457,.294,3.556,2.963,side*.333,.075)
    box(door,steel,.056,.373,.222,3.488,2.963,side*.333,.024)
    if (lettering) label(door,"नगर निगम भोपाल",2.739,2.07,side*.082,1.89,.37,"#2b2c2e").rotation.y = side < 0 ? Math.PI : 0
    hinge(pivot,"Cab",side,"y",0,side*1.05)
  }

  // Each hopper is open at the top, with a fixed ridge between two independent lids.
  const crossSection = polygon([[-1.09,1.68],[-1.55,2.08],[-1.55,3.24],
    [-.09,4.01],[.09,4.01],[1.55,3.24],[1.55,2.08],[1.09,1.68]])
  for (const [bay,x,paint,caption] of [
    ["Dry",-3.005,"#1371bd","सूखा कचरा"],
    ["Wet",-.303,"#179546","गीला कचरा"]
  ]) {
    const hopper = group(van,x)
    box(hopper,paint,2.65,.17,2.28,0,1.739,0,.036)
    box(hopper,paint,2.646,.112,.22,0,3.994,0,.025)
    const inner = new T.MeshPhongMaterial({color:paint,shininess:2})
    inner.color.multiplyScalar(.24)
    box(hopper,inner,2.48,.06,2.53,0,2.074,0)
    // Realistic segregated interior contents visible when hatches or rear gate open.
    if (bay === "Wet") {
      box(hopper, "#2b582e", 2.34, .78, 2.42, 0, 2.52, 0, .06)
      box(hopper, "#3c763d", 2.02, .42, 1.98, -.04, 2.94, .04, .09)
      // Organic kitchen scraps: vegetable leaves, banana peels, citrus rinds & tea compost
      for (const [cx, cy, cz, rx, ry, rz, col] of [
        [-.62, 3.16, .48, .48, .22, .38, "#4ade80"],
        [.56, 3.14, -.36, .44, .22, .40, "#16a34a"],
        [.06, 3.22, .34, .54, .18, .28, "#facc15"],
        [-.34, 3.18, -.46, .40, .22, .34, "#f97316"],
        [.66, 3.12, .52, .38, .20, .34, "#84cc16"],
        [-.74, 3.10, -.16, .42, .20, .36, "#78350f"],
        [.18, 3.18, -.48, .36, .20, .32, "#ef4444"],
        [-.12, 3.24, .72, .46, .18, .28, "#eab308"]
      ]) {
        const piece = box(hopper, col, rx, ry, rz, cx, cy, cz, .06)
        piece.rotation.set(cx * .25, cz * .8, cy * .08)
      }
    } else {
      // Clean dry recyclables: flattened cardboard cartons, newspaper stacks, PET bottles & tins
      box(hopper, "#a87642", 2.28, .64, 2.36, 0, 2.45, 0, .04)
      box(hopper, "#c9975f", 1.12, .48, 1.02, -.52, 2.92, -.44, .035)
      box(hopper, "#d8ac74", .92, .36, .84, -.46, 3.24, -.38, .03).rotation.y = .14
      box(hopper, "#c28c52", .96, .42, .94, .50, 2.94, .48, .035).rotation.y = -.16
      // Newspaper / clean paper bundle
      box(hopper, "#f1eadf", .84, .34, .74, .52, 2.92, -.46, .025)
      box(hopper, "#e0d6c6", .78, .18, .68, .50, 3.14, -.44, .02).rotation.y = .09
      // Clean blue PET plastic bottles & aluminium cans peeking over the stack
      for (const [bx, by, bz, col, rot] of [
        [-.52, 3.06, .58, "#60a5fa", .32],
        [-.18, 3.14, .72, "#38bdf8", -.42],
        [.14, 3.16, .18, "#93c5fd", .65],
        [.68, 3.22, .28, "#cbd5e1", .22],
        [-.14, 3.22, -.08, "#e2e8f0", -.38]
      ]) {
        const bottle = cylinder(hopper, col, .125, .52, bx, by, bz, "x")
        bottle.rotation.y = rot
      }
    }
    for (const side of [1,-1]) {
      const wall = group(hopper,1.286*side)
      wall.rotation.y = Math.PI/2
      if (bay === "Dry" && side === -1) {
        panel(wall,polygon([[-1.55,3.24],[-.09,4.01],[.09,4.01],[1.55,3.24]]),.086,paint,0)
      } else {
        panel(wall,crossSection,.086,paint,0)
        panel(wall,crossSection,.04,inner,-side*.075)
      }
      const flank = group(hopper)
      if (side === -1) flank.rotation.y = Math.PI
      const body = group(flank)
      box(body,paint,2.57,1.17,.092,0,2.641,1.484,.015)
      box(body,inner,2.493,1.11,.064,0,2.64,1.412)
      box(body,paint,2.63,.645,.08,0,1.885,1.317,.018).rotation.x = .864
      box(body,paint,2.682,.102,.153,0,3.217,1.554,.018)
      box(body,paint,2.667,.076,.104,0,2.101,1.54,.014)
      for (const edge of [-1,1]) {
        box(body,paint,.09,1.17,.135,1.281*edge,2.65,1.539,.015)
        box(body,"#ffe36b",.076,.272,.021,1.28*edge,2.285,1.611)
      }
      if (lettering) label(body,caption,0,2.72,1.544,2.09,.53,"#fffde6")
      tag(body,bay,side)
      const lid = group(flank,0,4.023,.096)
      box(lid,paint,2.5,.077,1.636,0,0,.82,.028)
      box(lid,paint,2.532,.086,.091,0,0,1.635,.013)
      for (const edge of [-1,1]) {
        cylinder(lid,steel,.049,.333,.917*edge,0,0,"x")
        box(lid,paint,.052,.051,1.52,edge*1.165,-.04,.8,.01)
        box(lid,trim,.032,.113,.039,edge*.186,.078,1.44,.011)
      }
      cylinder(lid,trim,.023,.404,0,.138,1.44,"x")
      hinge(lid,bay,side,"x",.487,-.68)
    }
  }

  // The dry hopper has a top-hinged gate in place of its outer end wall.
  const gate = group(van,-4.334,3.195,0)
  box(gate,"#125e9d",.11,1.19,3.03,0,-.54,0,.03)
  box(gate,"#176bad",.1,.445,2.36,.088,-1.284,0,.025).rotation.z = .41
  for (const side of [-1,1]) {
    cylinder(gate,steel,.071,.498,0,0,side*1.035)
    box(gate,"#0a497f",.078,1.11,.094,-.065,-.544,side*1.39,.02)
    box(gate,"#ffda5a",.04,.096,.851,-.062,-.895,side*.786)
  }
  if (lettering) label(gate,"नगर निगम भोपाल",-.061,-.473,0,2.42,.385,"white").rotation.y = -Math.PI/2
  hinge(gate,"Rear",0,"z",0,-1.17)
  return {van, hinges, wheels}
}

async function setupVehicle(page) {
  const section = page.querySelector("#collection-van")
  const stage = section.querySelector(".van-stage")
  const canvas = stage.querySelector("canvas")
  const buttons = section.querySelectorAll("[data-bay-btn]")
  const detail = section.querySelector("#van-detail")
  const viewControls = section.querySelector(".van-view")
  const instructions = section.querySelector(".van-instructions")
  const host=section.closest(".shell")
  const hi=()=>host.dataset.lang==="hi"
  const hindiNotes={
    Wet:"हरे हिस्से में बचा खाना और छिलके दें। पहले थैली हटा दें।",
    Dry:"नीले हिस्से में सूखे कागज़, गत्ते और खाली डिब्बे दें।",
    Cab:"सफ़ाईकर्मी यहाँ बैठते हैं। लाउडस्पीकर से गाड़ी आने की सूचना मिलती है।",
    Rear:"पीछे का दरवाज़ा कचरा उतारने के लिए है। कचरा देने से पहले सफ़ाईकर्मी से पूछें।"
  }
  const notes = {
    Wet: "The green hopper takes food scraps and peels. Remove plastic wrappers first.",
    Dry: "The blue hopper takes dry paper, cardboard and empty containers.",
    Cab: "The crew rides in the cab. The speaker lets residents know the van has arrived.",
    Rear: "The rear gate opens for unloading. Check with the crew before handing over waste."
  }
  const front = -.395
  const openBays = new Set()
  let yaw = front, target = front, draw
  function bayKey(bay, side = 1) {
    return bay === "Rear" ? "Rear:0" : `${bay}:${side}`
  }
  function isBayOpen(bay) {
    const prefix = bay + ":"
    for (const key of openBays) {
      if (key.startsWith(prefix)) return true
    }
    return false
  }
  function syncVanUi(focusBay = "", focusSide = "") {
    let shownBay = focusBay
    let shownSide = focusSide
    if (!shownBay && openBays.size) {
      const last = Array.from(openBays).pop()
      const [b, s] = last.split(":")
      shownBay = b
      shownSide = b === "Rear" ? "" : s
    }
    stage.dataset.bay = shownBay
    stage.dataset.side = shownBay && shownBay !== "Rear" ? String(shownSide) : ""
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(isBayOpen(button.dataset.bayBtn)))
    }
    if (shownBay && notes[shownBay]) {
      const extra = openBays.size > 1 ? ` (${openBays.size} hatches open · tap any open hatch to close it.)` : ""
      detail.textContent = hi()?hindiNotes[shownBay]:notes[shownBay] + extra
    } else {
      detail.textContent = hi()?"सैनिटरी और विशेष देखभाल वाला कचरा दोनों हिस्सों से अलग रखें।":"Keep sanitary waste and special care items separate from both hoppers."
    }
    draw?.()
  }
  host.addEventListener("bc-lang-change",()=>syncVanUi(),{signal:host.listeners.signal})
  function toggleBay(bay, side = 1, turn = true, fromButton = false) {
    if (!bay) {
      openBays.clear()
      if (turn) target = yaw + Math.atan2(Math.sin(front - yaw), Math.cos(front - yaw))
      syncVanUi("", "")
      return
    }
    let openedNow = false
    if (fromButton && isBayOpen(bay)) {
      const prefix = bay + ":"
      for (const key of Array.from(openBays)) {
        if (key.startsWith(prefix)) openBays.delete(key)
      }
    } else {
      const key = bayKey(bay, side)
      if (openBays.has(key)) {
        openBays.delete(key)
      } else {
        openBays.add(key)
        openedNow = true
      }
    }
    if (turn && openedNow) {
      const angle = bay === "Rear" ? 1.09 : bay === "Cab" ? .23 : front
      target = yaw + Math.atan2(Math.sin(angle - yaw), Math.cos(angle - yaw))
    }
    syncVanUi(openedNow ? bay : "", openedNow && bay !== "Rear" ? String(side) : "")
  }
  buttons.forEach(button => { button.onclick = () => toggleBay(button.dataset.bayBtn, 1, true, true) })
  section.querySelector("#van-reset").onclick = () => toggleBay("", 1, true, false)
  for (const button of section.querySelectorAll("[data-turn]")) {
    button.onclick = () => {
      target += Number(button.dataset.turn) * Math.PI/4
      draw?.()
    }
  }
  // Canvas labels are baked into the model, so resolve the Devanagari font before drawing.
  const signal = page.closest(".shell").listeners.signal
  const vanPctNode = stage.querySelector(".van-pct")
  let vanPct = 12
  const vanLoaderTimer = setInterval(() => {
    if (signal.aborted || stage.classList.contains("webgl-ready") || stage.classList.contains("model-unavailable")) {
      clearInterval(vanLoaderTimer)
      return
    }
    if (vanPct < 94) {
      vanPct = Math.min(94, vanPct + 7)
      if (vanPctNode) vanPctNode.textContent = hi()?`गाड़ी लोड हो रही है · ${vanPct}%`:`Loading 3D van · ${vanPct}%`
    }
  }, 90)
  signal.addEventListener("abort", () => clearInterval(vanLoaderTimer), { once: true })
  try {
    const face = new FontFace("VanMukta", "url(/app/static/fonts/mukta-devanagari-700.woff2)", {weight:"700"})
    await face.load()
    if (signal.aborted) return
    document.fonts.add(face)
    signal.addEventListener("abort", () => document.fonts.delete(face), {once:true})
  } catch {
    // The system Devanagari face remains available when local font loading is blocked.
  }
  if (signal.aborted) return
  modelScene(canvas, 12.5, 6.67, context => {
    const {T, camera} = context
    const {van,hinges} = buildBhopalVan(context)
    van.scale.setScalar(1)
    draw = context.draw
    const ray = new T.Raycaster()
    const pointer = new T.Vector2()
    turnModel(canvas, delta => {
      yaw += delta
      target = yaw
      draw()
    }, event => {
      const r = canvas.getBoundingClientRect()
      if (!r.width || !r.height) return
      pointer.set(2*(event.clientX-r.left)/r.width-1,1-2*(event.clientY-r.top)/r.height)
      ray.setFromCamera(pointer,camera)
      const hit = ray.intersectObject(van,true)[0]?.object.userData
      if (hit?.bay) toggleBay(hit.bay, hit.side, false, false)
    })
    return blend => {
      yaw += (target-yaw)*blend
      van.rotation.y = yaw
      let moving = Math.abs(yaw-target) > .001
      for (const {root,axis,closed,open,bay,side} of hinges) {
        const isOpen = openBays.has(bayKey(bay, side))
        moving = approach(root.rotation,axis,isOpen ? open : closed,blend) || moving
      }
      return moving
    }
  }).then(ready => {
    if (ready) return
    canvas.hidden = viewControls.hidden = true
    instructions.textContent = hi()?"गाड़ी का कोई हिस्सा चुनकर उसके बारे में जानें।":"3D is unavailable. Choose a part of the van to learn about it."
  })
}
