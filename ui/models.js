// A single WebGL surface per scene. The host supplies native controls and a still fallback.
const binPaint = { Wet: "#119855", Dry: "#1769da", Sanitary: "#da302a", "Special care": "#33363e" }
const motionOff = matchMedia("(prefers-reduced-motion: reduce)")

function turnModel(element, rotate, tap) {
  let start = null
  element.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return
    start = { x: event.clientX, moved: false }
    element.setPointerCapture(event.pointerId)
  }
  element.onpointermove = event => {
    if (!start || start.released || !event.isPrimary) return
    const dx = event.clientX - start.x
    if (!start.moved && Math.abs(dx) < 5) return
    start.moved = true
    start.x = event.clientX
    rotate(dx * .013)
  }
  element.onpointercancel = () => { start = null }
  element.onclick = event => {
    if (!event.detail || !start?.moved) tap(event)
    start = null
  }
  element.onlostpointercapture = () => {
    if (start) start.released = true
  }
  element.onkeydown = event => {
    if (element.tagName === "CANVAS" && ["Enter"," "].includes(event.key)) {
      event.preventDefault()
      tap(event)
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault()
      rotate(event.key === "ArrowLeft" ? -.36 : .36)
    }
  }
}

// Plastic mouldings, metalwork and contact shadows shared by the bins and truck.
function workshop(T) {
  const shapes = new Map()
  const finishes = new Map()
  const group = (parent, x = 0, y = 0, z = 0) => {
    const obj = new T.Group()
    parent.add(obj)
    obj.position.set(x, y, z)
    return obj
  }
  function part(parent, geometry, paint, x, y, z) {
    if (!finishes.has(paint)) {
      finishes.set(paint, paint.isMaterial ? paint : new T.MeshPhongMaterial({
        color: paint, specular: 0x333333, shininess: 46
      }))
    }
    const mesh = new T.Mesh(geometry, finishes.get(paint))
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  function box(parent, paint, w, h, d, x, y, z, radius = 0, taper = 0) {
    const key = [w,h,d,radius,taper].join()
    if (!shapes.has(key)) {
      // Compress the middle segments, leaving a smooth quarter-round bevel at each edge.
      const n = radius ? 7 : 1
      const geo = new T.BoxGeometry(2,2,2,n,n,n)
      const {position, normal} = geo.attributes
      if (radius) {
        const r = Math.min(radius, w/2, h/2, d/2)
        const v = new T.Vector3()
        const core = new T.Vector3(w/2-r,h/2-r,d/2-r)
        for (let i = 0; i < position.count; i++) {
          v.fromBufferAttribute(position, i)
          const sx = Math.sign(v.x), sy = Math.sign(v.y), sz = Math.sign(v.z)
          v.sub(new T.Vector3(sx,sy,sz).divideScalar(n)).normalize()
          normal.setXYZ(i, v.x,v.y,v.z)
          const py = core.y*sy + r*v.y
          const scale = 1 - taper*(.5-py/h)
          position.setXYZ(i, (core.x*sx+r*v.x)*scale, py, (core.z*sz+r*v.z)*scale)
        }
      } else geo.scale(w/2,h/2,d/2)
      shapes.set(key, geo)
    }
    return part(parent, shapes.get(key), paint, x,y,z)
  }
  function cylinder(parent, paint, radius, length, x,y,z, axis = "z") {
    const key = "c" + [radius,length].join()
    if (!shapes.has(key)) shapes.set(key, new T.CylinderGeometry(radius,radius,length,40))
    const obj = part(parent, shapes.get(key), paint, x,y,z)
    if (axis === "z") obj.rotation.x = Math.PI/2
    if (axis === "x") obj.rotation.z = Math.PI/2
    return obj
  }
  function print(parent, w,h,x,y,z, draw) {
    const canvas = document.createElement("canvas")
    canvas.width = 512
    canvas.height = Math.round(512*h/w)
    draw(canvas.getContext("2d"), 512, canvas.height)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    const ink = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
    return part(parent, new T.PlaneGeometry(w,h), ink, x,y,z)
  }
  function shadow(parent, width, depth, x = 0, z = 0) {
    const shade = print(parent, width, depth, x,0,z, (ctx,w,h) => {
      ctx.scale(w,h)
      const g = ctx.createRadialGradient(.5,.5,0,.5,.5,.5)
      g.addColorStop(0,"#21180f9c")
      g.addColorStop(.5,"#21180f48")
      g.addColorStop(1,"#21180f00")
      ctx.fillStyle = g
      ctx.fillRect(0,0,1,1)
    })
    shade.rotation.x = -Math.PI/2
  }
  return {group,part,box,cylinder,print,shadow}
}

function buildBin(tools, parent, stream) {
  const {group,box,cylinder,print,shadow} = tools
  const paint = binPaint[stream]
  const rubber = "#202127"
  const root = group(parent)
  const body = group(root)
  shadow(root,2.23,2.25,0,-.04)
  shadow(root,1.9,1.7)
  // Recess the inside below the rim so it remains visible when turned.
  box(body,paint,1.35,1.42,1.28,0,.84,0,.08,.126)
  box(body,"#151b21",1.33,.04,1.26,0,1.55,0,.02)
  for (const side of [-1,1]) {
    box(body,paint,1.42,.56,.077,0,1.79,side*.613,.034,.047).rotation.x = .06*side
    box(body,paint,.08,.56,1.23,side*.65,1.79,0,.035).rotation.z = -.065*side
    box(body,paint,1.52,.13,.12,0,2.02,side*.66,.04)
    box(body,paint,.12,.13,1.37,side*.70,2.02,0,.04)
  }
  // The printed emblem follows the slope of the front panel.
  print(body,.65,.65,0,1.18,.634, ctx => {
    ctx.fillStyle = "#fff"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.font = '460px "Segoe UI Symbol", "Noto Sans Symbols 2", sans-serif'
    ctx.fillText("♻︎",256,255)
  }).rotation.x = .059
  box(body,paint,1.24,.16,1.18,0,.17,0,.06)
  box(body,rubber,.54,.09,.22,0,.15,.63,.03)
  for (let i=-2; i<=2; i++) box(body,"#505156",.025,.018,.14,i*.085,.2,.65)
  cylinder(body,rubber,.06,1.4,0,.22,-.5,"x")
  cylinder(body,paint,.06,1.6,0,2.12,-.69,"x")
  for (const s of [-1,1]) {
    cylinder(body,rubber,.23,.15,s*.68,.23,-.5,"x")
    cylinder(body,"#494b51",.14,.16,s*.68,.23,-.5,"x")
    cylinder(body,rubber,.076,.17,s*.68,.23,-.5,"x")
    box(body,paint,.14,.3,.18,s*.54,2,-.65,.034)
    box(body,paint,.05,.35,.085,s*.694,1.82,.37,.02).rotation.z = -.06*s
  }
  const lid = group(body,0,2.12,-.69)
  box(lid,paint,1.59,.13,1.51,0,.039,.69,.062)
  box(lid,paint,1.39,.07,1.31,0,.099,.69,.035)
  box(lid,paint,.63,.08,.16,0,.024,1.436,.028)
  for (const s of [-1,1]) {
    box(lid,paint,.085,.09,1,s*.48,.116,.66,.04)
    cylinder(lid,paint,.095,.24,s*.32,0,0,"x")
  }
  return { root, body, lid }
}

async function modelScene(canvas, width, height, build) {
  const signal = canvas.closest(".shell").listeners.signal
  let renderer
  try {
    const T = await import("https://esm.sh/three@0.170.0")
    if (signal.aborted || !canvas.isConnected) return
    renderer = new T.WebGLRenderer({ canvas, antialias:true, alpha:true })
    renderer.setPixelRatio(Math.min(Math.max(1.5, devicePixelRatio), 2))
    const scene = new T.Scene()
    const camera = new T.OrthographicCamera(-1,1,1,-1,.1,100)
    camera.position.set(0,6,24)
    camera.lookAt(0,0,0)
    scene.add(new T.HemisphereLight(0xfffcf6,0x9c93a3,1.52))
    for (const [x,y,z,power] of [[-5,8,5,2.18],[5,3,-5,2.3],[2,1,6,.52]]) {
      const light = new T.DirectionalLight(0xffffff,power)
      light.position.set(x,y,z)
      scene.add(light)
    }
    let frame = 0, last = 0, visible = true
    const draw = () => {
      if (!frame && visible && !signal.aborted) frame = requestAnimationFrame(render)
    }
    const tick = build({ T, scene, camera, draw, tools:workshop(T) })
    function render(now) {
      frame = 0
      if (!visible || signal.aborted) return
      const dt = Math.min(60, now - last)
      last = now
      const blend = motionOff.matches ? 1 : 1 - Math.exp(-dt / 78)
      if (tick(blend)) draw()
      renderer.render(scene,camera)
      canvas.parentElement.classList.add("webgl-ready")
    }
    const size = new ResizeObserver(() => {
      const w = canvas.clientWidth, h = canvas.clientHeight
      if (!w || !h) return
      const scale = Math.max(width/w, height/h) / 2
      Object.assign(camera, {left:-w*scale,right:w*scale,top:h*scale,bottom:-h*scale})
      camera.updateProjectionMatrix()
      renderer.setSize(w,h,false)
      draw()
    })
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      draw()
    })
    size.observe(canvas)
    observer.observe(canvas)
    canvas.addEventListener("webglcontextlost", () => canvas.parentElement.classList.remove("webgl-ready"))
    canvas.addEventListener("webglcontextrestored", draw)
    signal.addEventListener("abort", () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      observer.disconnect()
      scene.traverse(mesh => {
        mesh.geometry?.dispose()
        mesh.material?.map?.dispose()
        mesh.material?.dispose()
      })
      renderer.dispose()
    }, {once:true})
    return draw
  } catch (error) {
    renderer?.dispose()
    canvas.parentElement.classList.add("model-unavailable")
    console.warn("3D preview unavailable", error)
  }
}

function approach(object, key, target, blend) {
  const delta = target - object[key]
  const moving = Math.abs(delta) > .001 && blend < 1
  object[key] = moving ? object[key] + delta * blend : target
  return moving
}
