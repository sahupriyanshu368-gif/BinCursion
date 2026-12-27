// A single WebGL surface per scene. The host supplies native controls and a still fallback.
const binPaint = { Wet: "#119855", Dry: "#1769da", Sanitary: "#da302a", "Special care": "#33363e" }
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
  // Sweep rounded rectangles up the outside, over the rim and down the inner wall.
  // The hollow shell shares one geometry across the four paint colours.
  function shell(parent, paint) {
    if (!shapes.has("wheelie-bin")) {
      // Each section gives height, half width, corner radius and relative light.
      const rings = [
        [.13,.544,.084,.36], [.142,.582,.09,.48], [.185,.605,.1,.74],
        [.33,.614,.1,.88], [1.26,.670,.11,1], [1.82,.704,.115,.94],
        [1.927,.71,.117,.67], [1.94,.715,.118,.58], [1.946,.75,.12,.66],
        [1.96,.764,.12,.94], [2.054,.764,.12,1], [2.08,.746,.117,1.08],
        [2.082,.69,.104,1.04], [2.063,.669,.105,.75], [1.93,.66,.107,.41],
        [1.56,.638,.104,.19], [.265,.56,.085,.07], [.22,.535,.075,.055]
      ]
      const points = [], tint = [], triangles = []
      const steps = 7
      const stride = 4 * (steps + 1)
      for (const [y,w,r,light] of rings) {
        for (let corner=0; corner<4; corner++) {
          const cx = (corner === 0 || corner === 3 ? 1 : -1) * (w-r)
          const cz = (corner < 2 ? 1 : -1) * (w-.04-r)
          for (let j=0; j<=steps; j++) {
            const angle = (corner + j/steps) * Math.PI/2
            points.push(cx + r*Math.cos(angle), y, cz + r*Math.sin(angle))
            tint.push(light, light, light)
          }
        }
      }
      for (let ring=0; ring<rings.length-1; ring++) {
        for (let i=0; i<stride; i++) {
          const a = ring*stride+i, b = ring*stride+(i+1)%stride
          triangles.push(a,a+stride,b, b,a+stride,b+stride)
        }
      }
      const end = (rings.length-1)*stride
      for (let i=1; i<stride-1; i++) {
        triangles.push(0,i,i+1, end,end+i+1,end+i)
      }
      const geo = new T.BufferGeometry()
      geo.setAttribute("position",new T.Float32BufferAttribute(points,3))
      geo.setAttribute("color",new T.Float32BufferAttribute(tint,3))
      geo.setIndex(triangles)
      geo.computeVertexNormals()
      shapes.set("wheelie-bin",geo)
    }
    const plastic = new T.MeshPhongMaterial({
      color: paint, vertexColors:true, specular:0x252525, shininess:35
    })
    return part(parent,shapes.get("wheelie-bin"),plastic,0,0,0)
  }
  return {group,part,box,cylinder,print,shadow,shell}
}

function buildBin(tools, parent, stream) {
  const {group,box,cylinder,print,shadow} = tools
  const paint = binPaint[stream]
  const rubber = "#202127"
  const root = group(parent)
  const body = group(root)
  shadow(root,2.23,2.25,0,-.04)
  shadow(root,1.9,1.7)
  tools.shell(body,paint)
  // Reinforced back and upper hand grip.
  for (const side of [-1,1]) {
    box(body,paint,.069,1.39,.066,side*.45,1.17,-.629,.03).rotation.x = -.06
    box(body,paint,.086,.11,.219,side*.476,1.85,-.744,.033)
  }
  cylinder(body,paint,.055,1.006,0,1.85,-.826,"x")
  // The printed emblem follows the slope of the front panel.
  print(body,.69,.69,0,1.14,.628, ctx => {
    ctx.fillStyle = "#fff"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.font = '460px "Segoe UI Symbol", "Noto Sans Symbols 2", sans-serif'
    ctx.fillText("♻︎",256,255)
  }).rotation.x = .059
  box(body,paint,1.232,.119,1.15,0,.156,0,.055)
  box(body,rubber,.54,.09,.22,0,.15,.63,.03)
  for (let i=-2; i<=2; i++) box(body,"#505156",.025,.018,.14,i*.085,.2,.65)
  cylinder(body,rubber,.06,1.4,0,.22,-.5,"x")
  cylinder(body,paint,.06,1.6,0,2.12,-.69,"x")
  for (const s of [-1,1]) {
    cylinder(body,rubber,.23,.15,s*.68,.23,-.5,"x")
    cylinder(body,"#494b51",.14,.16,s*.68,.23,-.5,"x")
    cylinder(body,rubber,.094,.17,s*.68,.23,-.5,"x")
    cylinder(body,"#82878b",.046,.18,s*.68,.23,-.5,"x")
    shadow(body,.58,.68,s*.68,-.5)
    box(body,paint,.14,.3,.18,s*.54,2,-.65,.034)
    box(body,paint,.05,.35,.085,s*.694,1.82,.37,.02).rotation.z = -.06*s
  }
  const lid = group(body,0,2.12,-.69)
  box(lid,paint,1.59,.13,1.51,0,.039,.69,.062)
  box(lid,paint,1.39,.07,1.31,0,.099,.69,.035)
  box(lid,paint,.63,.08,.16,0,.024,1.436,.028)
  box(lid,paint,.51,.06,.051,0,.069,1.49,.024)
  for (const z of [.235,1.146]) box(lid,paint,1.12,.044,.035,0,-.04,z,.017)
  for (const s of [-1,1]) {
    box(lid,paint,.038,.041,.95,s*.54,-.04,.69,.017)
    box(lid,paint,.085,.09,1,s*.48,.116,.66,.04)
    cylinder(lid,paint,.095,.24,s*.32,0,0,"x")
  }
  return { root, body, lid }
}

// Keep offscreen GPU work out of the first reveal. Controls are still bound at
// mount so keyboard navigation and direct jumps can bring a scene into view.
function nearViewport(element, signal) {
  return new Promise(resolve => {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) finish()
    }, { rootMargin: "420px 0px" })
    function finish() {
      observer.disconnect()
      signal.removeEventListener("abort", finish)
      resolve()
    }
    observer.observe(element)
    signal.addEventListener("abort", finish, { once: true })
  })
}

async function modelScene(canvas, width, height, build) {
  const shell = canvas.closest(".shell")
  const signal = shell.listeners.signal
  const curtain = shell.querySelector(".bc-transition")
  if (canvas.closest(".sc-stage, .van-stage")) {
    await nearViewport(canvas, signal)
    if (signal.aborted || !canvas.isConnected) return
  }
  let renderer
  try {
    const T = await import(location.origin + bcUrl("/app/static/vendor/three-0.170.0.min.js"))
    if (signal.aborted || !canvas.isConnected) return
    renderer = new T.WebGLRenderer({ canvas, antialias:true, alpha:true })
    const maxRatio = canvas.clientWidth > 1920 ? 1 : 1.75
    renderer.setPixelRatio(Math.min(Math.max(1, devicePixelRatio || 1), maxRatio))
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
    const tick = build({ T, scene, camera, draw, renderer, tools:workshop(T) })
    function render(now) {
      frame = 0
      if (!visible || signal.aborted) return
      // Freeze the outgoing frame. A cancelled navigation or history restore
      // resumes it through the same event as an ordinary reveal.
      if (curtain && ["leave","covered"].includes(curtain.dataset.phase)) return
      const dt = Math.min(60, now - last)
      last = now
      const blend = 1 - Math.exp(-dt / 78)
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
    // The full-width hero can receive a stale non-intersecting record during
    // scroll restoration. Recheck its actual bounds on scroll and resume.
    const hero = canvas.closest(".bin-shelf")
    function refreshHero() {
      const rect = canvas.getBoundingClientRect()
      visible = rect.bottom > 0 && rect.top < innerHeight
      draw()
    }
    const observer = new IntersectionObserver(entries => {
      if (hero) return refreshHero()
      visible = entries.at(-1).isIntersecting
      draw()
    })
    if (hero) {
      document.addEventListener("scroll", refreshHero, {capture:true, passive:true, signal})
      document.addEventListener("visibilitychange", refreshHero, {signal})
      window.addEventListener("resize", refreshHero, {signal})
    }
    shell.addEventListener("bc-revealed", hero ? refreshHero : draw, {signal})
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
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        for (const material of materials) {
          material?.map?.dispose()
          material?.dispose()
        }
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
