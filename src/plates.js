import * as T from 'three'

// One illustrative plan, drawn at print resolution for the upper sheet.
// The other sheets carry the grid, service routes and construction lines.
function drawing(index) {
  const canvas = document.createElement('canvas'),
    c = canvas.getContext('2d')
  canvas.width = canvas.height = index === 0 ? 2048 : 1024
  c.scale(canvas.width / 1000, canvas.height / 1000)
  c.fillStyle = 'black'
  c.fillRect(0, 0, 1000, 1000)
  c.strokeStyle = c.fillStyle = 'white'
  function line(points, width = 1.3, a = 1) {
    c.globalAlpha = a
    c.lineWidth = width
    c.beginPath()
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    c.stroke()
  }
  function rect(x, y, w, h, width = 1.6, a = 1) {
    c.globalAlpha = a
    c.lineWidth = width
    c.strokeRect(x, y, w, h)
  }
  function circle(x, y, r, w = 1.8, a = 1) {
    c.globalAlpha = a
    c.lineWidth = w
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.stroke()
  }
  function door(x, y, rot) {
    c.save()
    c.translate(x, y)
    c.rotate((rot * Math.PI) / 2)
    line([0, 0, 0, -55], 2)
    c.beginPath()
    c.arc(0, 0, 55, -Math.PI / 2, 0)
    c.lineWidth = 1.6
    c.stroke()
    c.restore()
  }
  function room(x, y) {
    rect(x + 24, y + 23, 160, 28, 1.8)
    rect(x + 37, y + 27, 34, 20)
    rect(x + 87, y + 81, 60, 119, 2.3)
    rect(x + 92, y + 87, 50, 22)
    line([x + 87, y + 156, x + 147, y + 156], 1.6)
    circle(x + 48, y + 121, 14)
    rect(x + 171, y + 154, 26, 54)
    circle(x + 185, y + 167, 7)
  }
  if (index === 0 || index === 4) {
    for (let i = 25; i < 1000; i += 25) {
      const a = i % 100 === 0 ? 0.41 : 0.17
      line([i, 15, i, 985], 1, a)
      line([15, i, 985, i], 1, a)
    }
    rect(47, 47, 906, 906, 1.4, 0.61)
    for (let i = 50; i < 970; i += 10) {
      line([i, 47, i, i % 50 === 0 ? 60 : 54], 1.4, 0.7)
      line([47, i, i % 50 === 0 ? 60 : 54, i], 1.4, 0.7)
    }
  }
  if (index === 0) {
    const xs = [135, 355, 575, 795, 865],
      ys = [133, 389, 498, 659, 858]
    for (const x of xs) {
      line([x, 71, x, 935], 1.25, 0.6)
      line([x - 6, 90, x + 6, 78], 2)
      line([x - 6, 912, x + 6, 900], 2)
    }
    for (const y of ys) {
      line([68, y, 933, y], 1.25, 0.6)
      line([83, y + 6, 95, y - 6], 2)
      line([905, y + 6, 917, y - 6], 2)
    }
    rect(89, 84, 822, 822, 1.3, 0.87)
    line([506, 858, 135, 858, 135, 133, 865, 133, 865, 659, 795, 659, 795, 858, 630, 858], 8)
    for (const x of xs.slice(0, 3)) {
      room(x, 133)
      line([x + 220, 133, x + 220, 389, x + 91, 389], 6)
      line([x, 389, x + 34, 389], 6)
      door(x + 34, 389, 0)
    }
    for (let x = 157; x < 325; x += 17) line([x, 536, x, 624], 2)
    rect(154, 534, 161, 93, 3)
    line([135, 498, 355, 498, 355, 659, 135, 659], 6)
    line([865, 498, 654, 498, 654, 534], 6)
    line([654, 593, 654, 659, 795, 659], 6)
    door(654, 593, 1)
    rect(705, 537, 107, 63, 2)
    for (let x = 723; x < 820; x += 34) {
      circle(x, 522, 11)
      circle(x, 617, 11)
    }
    line([420, 541, 541, 541, 577, 579, 577, 677, 548, 677, 548, 589, 527, 568, 420, 568, 420, 541], 3.5)
    circle(500, 601, 17)
    for (let y = 681; y < 840; y += 52) {
      rect(161, y, 80, 47, 2)
      rect(170, y + 5, 59, 37)
    }
    for (let x = 264; x < 412; x += 50) rect(x, 780, 43, 51, 2)
    circle(318, 725, 29)
    circle(329, 733, 8)
    rect(691, 701, 78, 124, 2)
    rect(696, 708, 66, 56)
    rect(696, 765, 66, 54)
    door(507, 858, 0)
    door(626, 858, -1)
    for (let x = 813; x < 860; x += 11) line([x, 151, x, 370], 1.8)
    for (let i = 0; i < 10; i++) line([167 + i * 14, 883, 170 + i * 14, 891], 3, 0.8)
  } else if (index === 1) {
    for (let i = 55; i < 950; i += 22) for (let j = 55; j < 950; j += 22) c.fillRect(i, j, 2.5, 2.5)
    rect(73, 73, 854, 854, 3)
  } else if (index === 2) {
    for (let i = 0; i < 6; i++) {
      c.save()
      c.translate(500, 500)
      c.rotate((i * Math.PI) / 3)
      for (let x = -48; x <= 41; x += 16) {
        line([x, -52, x, -236, x + 90, -326, x + 90, -370], 2, 0.84)
        circle(x + 90, -379, 7)
      }
      c.restore()
    }
    circle(500, 500, 171, 2)
    circle(500, 500, 190, 2)
  } else if (index === 3) {
    for (let i = 0; i < 22; i++) circle(500, 500, 120 + 11 * i, 2, 0.9)
    rect(68, 68, 864, 864, 2)
  }
  const map = new T.CanvasTexture(canvas)
  map.anisotropy = 4
  return map
}

// A bevel along all twelve boundaries. The vertical corners have a wider
// radius than the polished top and bottom lips, like a cut acrylic sample.
function plate() {
  const vertices = [],
    normals = [],
    faces = []
  const hx = 1.84,
    hz = 1.56,
    r = 0.11,
    edge = 0.028,
    half = 0.069,
    n = 18,
    k = 10
  for (let i = 0; i <= k + 1; i++) {
    const t = i <= k / 2 ? (i / k - 0.5) * Math.PI : ((i - k / 2 - 1) / k) * Math.PI
    const y = (i <= k / 2 ? -1 : 1) * (half - edge) + Math.sin(t) * edge
    for (let j = 0; j < 4; j++) {
      const sx = j === 0 || j === 3 ? 1 : -1,
        sz = j < 2 ? 1 : -1
      for (let l = 0; l <= n; l++) {
        const phi = ((j + l / n) * Math.PI) / 2,
          dx = Math.cos(phi),
          dz = Math.sin(phi)
        const rad = r - edge + edge * Math.cos(t)
        vertices.push((hx - r) * sx + dx * rad, y, (hz - r) * sz + dz * rad)
        normals.push(dx * Math.cos(t), Math.sin(t), dz * Math.cos(t))
      }
    }
  }
  const span = (n + 1) * 4,
    top = (k + 1) * span
  for (let j = 0; j < span; j++) {
    const a = j,
      b = (j + 1) % span
    for (let i = 0; i <= k; i++) {
      const q = a + i * span,
        p = b + i * span
      faces.push(q, q + span, p, p, q + span, p + span)
    }
    if (j > 0 && j < span - 1) faces.push(0, a, b, top, top + b, top + a)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  geo.setIndex(faces)
  return geo
}

const vertex = `
varying vec3 P,N,V;
void main(){
  P=position;
  N=normal;
  V=normalize((vec4(cameraPosition-(modelMatrix*vec4(P,1.)).xyz,0.)*modelMatrix).xyz);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
}`

const fragment = `
varying vec3 P,N,V;
uniform vec2 resolution;
uniform sampler2D backplate,printMap;
uniform float depth,number,selection,spin;
float ramp(float a,float b,float x){return smoothstep(a,b,x);}
float pulse(float x,float w,float falloff){return 1.-ramp(w,w+falloff,abs(x));}
float rect(vec2 q,vec2 halfSize,float r){
 vec2 u=abs(q)-halfSize+r;
 return length(max(u,0.))+min(max(u.x,u.y),0.)-r;
}
vec3 stripLights(vec3 dir){
  float x=dir.x,y=dir.y,z=dir.z;
  float s=pulse(x+.20*y+.23,.042,.062)*ramp(.0,.3,y)+
          pulse(y-.42,.045,.11)*ramp(-.28,.14,z)*.69+
          pulse(z-.31,.046,.04)*ramp(.04,.26,y)*.75+
          pulse(y+.19,.035,.04)*ramp(.05,.48,x)*.87;
  return mix(vec3(.03,.09,.24),vec3(.65,.84,1.),ramp(-.48,.78,dir.y))+
         vec3(s*1.3)+vec3(.24,.42,.94)*pow(max(0.,dir.x),15.);
}
void main(){
  vec3 n=normalize(N),v=normalize(V);
  vec2 uv=gl_FragCoord.xy/resolution;
  float top=ramp(.02,1.,n.y);
  float fres=pow(1.-max(.0,dot(v,n)),4.);
  vec3 refr=refract(-v,n,.667);
  vec3 light=stripLights(reflect(-v,n));
  vec2 ripple=vec2(dot(refr,vec3(cos(spin),0.,sin(spin))),refr.y);
  vec2 bend=vec2(ripple.x*.011,-.012)+vec2(n.x+n.z,-.27)*(.026-.024*top);
  vec3 underneath=vec3(texture2D(backplate,uv+bend*.93).r,texture2D(backplate,uv+bend).g,texture2D(backplate,uv+bend*1.06).b);
  float edge=-rect(P.xz,vec2(1.84,1.56),.11);
  float inside=-rect(P.xz+refr.xz*(.134/max(.15,-refr.y)),vec2(1.84,1.56),.11);
  float d=depth;
  float s=ramp(-1.9,1.67,P.x+.7*P.z);
  float streak=pulse(P.x*.71-P.z*.66-.21+spin*.77,.02,1.44);
  float wave=pulse(P.x+.46*P.z+1.34,.03,.89);
  vec3 cobalt=mix(vec3(.042,.30,.986),vec3(.004,.049,.704),s);
  cobalt+=streak*vec3(.008,.069,.115)+wave*vec3(.08,.127,.11);
  vec3 tint=mix(vec3(.82,.911,1.),vec3(.003,.05,.79),d);
  vec3 base=mix(underneath*tint,cobalt,.081+.54*d);
  base*=1.-.26*ramp(.01,.86,P.z*-1.+1.12)*step(.5,number)*ramp(.24,.77,edge);
  base+=vec3(.045,.05,.07)*streak*(1.-d*.62);
  float bevel=1.-ramp(.022,.034,edge);
  float bright=(.026+.075*(1.-d))*top+.32*fres+.55*bevel;
  vec3 rgb=mix(base,light,bright*.56);
  rgb=mix(rgb,vec3(.03,.22,.91)+.36*light,.63*(1.-ramp(-.04,.018,inside)));
  // Internal reflections and blue absorption along the edges of the glass.
  float tangent=abs(n.x)>.5?P.z:P.x;
  float u=P.y/.069;
  float sheen=.32+.36*sin(2.8*tangent+number+spin)+.15*cos(8.*tangent);
  vec3 side=mix(vec3(.035,.126,.56),vec3(.028,.19,.97),sheen);
  side*=.52+.51*sheen;
  side+=vec3(.035,.25,.66)*ramp(-.86,-.01,u);
  side+=vec3(.035,.10,.3)*ramp(.4,.56,abs(n.x));
  side=mix(side,underneath*vec3(.47,.76,1.),.51*(1.-d));
  side+=vec3(.48,.74,1.)*pow(max(.0,cos(tangent*4.34+number*.42+spin*5.)),22.)*.48;
  side+=pulse(u+.39,.02,.22)*vec3(.09,.15,.21);
  side+=light*(.04+.94*ramp(.51,.97,abs(u)))+fres*.48;
  side+=.67*pulse(u-.47,.016,.107)*(.41+.44*sheen);
  side+=.38*pulse(u+.79,.015,.08);
  side*=1.-.37*pulse(u+.19,.02,.069);
  rgb=mix(side,rgb,top);
  vec2 q=P.xz/vec2(3.68,-3.12)+.5;
  float design=texture2D(printMap,q).r*top;
  float mirror=texture2D(printMap,q+vec2(.01,-.024)).r*top;
  rgb=mix(rgb,vec3(.66,.89,1.),mirror*.14);
  rgb=mix(rgb,vec3(.93,.99,1.),design*(number<.5?1.:.46));
  rgb+=pulse(edge-.026,.002,.006)*(.28+.5*streak);
  rgb+=vec3(.07,.15,.22)*exp(-abs(edge-.046)*35.)*top;
  rgb+=vec3(.035,.065,.09)*selection*top;
  gl_FragColor=vec4(rgb,1.);
}`

const floorShader = `
uniform float angle,tilt,scale;
uniform vec2 res;
uniform vec3 paper;
uniform float lift;
void main(){
 vec2 p=(gl_FragCoord.xy-.5*res)*scale;
 p.y=(p.y+1.424*cos(tilt)-.03)/sin(tilt);
 float a=cos(angle),b=sin(angle);
 vec2 v=mat2(a,-b,b,a)*p;
 vec2 q=abs(v)-vec2(1.77,1.49);
 float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.08;
 float wide=exp(-dot(p*.33,p*.33)*1.55);
 float base=1.-smoothstep(-.58,.6,d);
 float radiance=exp(-(d-.18)*(d-.18)*3.13);
 float shade=1.-smoothstep(.15,1.22,d);
 float fall=1.-smoothstep(.32,.49,abs(gl_FragCoord.y/res.y-.5));
 fall*=1.-smoothstep(.36,.497,abs(gl_FragCoord.x/res.x-.5));
 vec3 col=paper-vec3(.18,.117,.017)*wide-vec3(.28,.19,.038)*base;
 col-=vec3(.082,.067,.004)*shade;
 col+=vec3(.04,.089,.109)*radiance*(.41+.56*cos(v.x*3.23+v.y*1.2));
 gl_FragColor=vec4(mix(paper,col,fall),1.);
}`

// Render from the lowest plate upward. The next sheet bends the actual
// scene underneath it, including the moving edges and the printed details.
export function mountPlates(host, choose) {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  const canvas = renderer.domElement
  renderer.autoClear = false
  const res = new T.Vector2(1, 1)
  const camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 210)
  const bg = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        res: { value: res },
        tilt: { value: 0 },
        scale: { value: 0 },
        angle: { value: 0 },
        paper: { value: new T.Vector3(247 / 255, 249 / 255, 253 / 255) },
      },
      vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: floorShader,
    }),
  )
  const shape = plate()
  const levels = [0.975, 0.02, 0.75, 0.045, 0.985]
  const sheets = levels.map(
    (density, i) =>
      new T.Mesh(
        shape,
        new T.ShaderMaterial({
          vertexShader: vertex,
          fragmentShader: fragment,
          uniforms: {
            depth: { value: density },
            resolution: { value: res },
            number: { value: i },
            selection: { value: 0 },
            spin: { value: 0 },
            printMap: { value: drawing(i) },
            backplate: { value: null },
          },
        }),
      ),
  )
  let buffer,
    zoom,
    size,
    now = 0,
    last = 0,
    frame = 0,
    hidden = false,
    paused = false,
    dragging = false,
    disposed = false
  let phi = -0.61,
    theta = 0.44,
    turn = 0,
    grab = 0,
    startX = 0,
    startY = 0,
    px = 0,
    py = 0,
    scroll = 0,
    inView = true
  let current = 0,
    open = 0
  const weights = [0, 0, 0, 0, 0]
  const ray = new T.Raycaster()
  function paint(dt) {
    const ease = (start, end, speed = 6) => T.MathUtils.lerp(start, end, 1 - Math.exp(-dt * speed))
    now += paused ? 0 : dt
    const offset = now * 0.63
    const rise = 0.042 * Math.sin(offset)
    const entry = T.MathUtils.smootherstep(now, 0, 1.28)
    phi = ease(
      phi,
      -0.61 + turn + 0.127 * Math.sin(offset * 0.76) + px * 0.17 + scroll * 0.5,
      dragging ? 19 : 5,
    )
    theta = ease(theta, 0.437 + Math.sin(offset + 0.57) * 0.024 + py * 0.1 + 0.1 * scroll, 5)
    camera.position.set(0, 100 * Math.sin(theta), 100 * Math.cos(theta))
    camera.lookAt(0, 0, 0)
    camera.updateMatrixWorld()
    for (let i = 0; i < 5; i++) {
      const plate = sheets[i],
        v = plate.material.uniforms
      weights[i] = ease(weights[i], i === current ? open : 0, 7)
      const u = weights[i]
      const diff = i - current
      const out = diff === 0 ? 0 : -Math.sign(diff) * weights[current] * 0.137
      const stagger = 1 - entry
      plate.position.set(
        -u * 0.19,
        (2 - i) * (0.605 - 0.06 * stagger) +
          rise +
          out +
          0.052 * u +
          0.029 * Math.sin(offset * 1.18 + i * 1.31),
        u * 0.28,
      )
      plate.rotation.y =
        phi + (i - 2) * (0.038 + Math.sin(offset * 0.55) * 0.045) + u * 0.185 + stagger * (i - 2) * 0.115
      v.spin.value = plate.rotation.y
      v.selection.value = u
      v.depth.value = levels[i] + u * (0.98 - levels[i])
      plate.updateMatrixWorld()
    }
    const uni = bg.material.uniforms
    uni.tilt.value = theta
    uni.angle.value = sheets[4].rotation.y
    uni.scale.value = zoom
    renderer.clear()
    renderer.render(bg, camera)
    for (let i = 4; i >= 0; i--) {
      renderer.copyFramebufferToTexture(buffer)
      renderer.render(sheets[i], camera)
    }
  }
  function draw(t) {
    frame = 0
    if (hidden || !inView || disposed || (paused && !dragging)) return
    if (t - last >= 1000 / 45) {
      paint(Math.min(0.05, (t - last) * 0.001))
      last = t
    }
    frame = requestAnimationFrame(draw)
  }
  function wake() {
    if (disposed) return
    if (paused) paint(2)
    else if (!frame) frame = requestAnimationFrame(draw)
  }
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight
    if (!w || !h) return
    const factor = Math.min(devicePixelRatio * 1.14, 2, 1320 / Math.max(w, h))
    renderer.setPixelRatio(factor)
    renderer.setSize(w, h, false)
    renderer.getDrawingBufferSize(res)
    size = Math.max(5.84, (5.5 * w) / h)
    camera.right = size / 2
    camera.left = -camera.right
    camera.top = ((size / 2) * h) / w
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
    zoom = size / res.x
    buffer?.dispose()
    buffer = new T.FramebufferTexture(res.x, res.y)
    buffer.minFilter = buffer.magFilter = T.LinearFilter
    for (const plate of sheets) plate.material.uniforms.backplate.value = buffer
    paint(0)
  }
  const events = {
    pointerdown(e) {
      if (e.button !== 0) return
      grab = turn
      startX = e.clientX
      startY = e.clientY
      canvas.setPointerCapture(e.pointerId)
      dragging = true
      wake()
    },
    pointermove(e) {
      if (dragging) {
        turn = grab + (e.clientX - startX) * 0.008
        if (paused) paint(1)
      }
    },
    pointerup(e) {
      if (!dragging) return
      dragging = false
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 7) return
      const r = canvas.getBoundingClientRect()
      const point = new T.Vector2(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        1 - ((e.clientY - r.top) / r.height) * 2,
      )
      ray.setFromCamera(point, camera)
      const hit = ray.intersectObjects(sheets, false)[0]
      if (hit) choose(sheets.indexOf(hit.object))
    },
    pointercancel() {
      dragging = false
    },
  }
  const move = (e) => {
    if (paused || e.pointerType === 'touch') return
    px = (e.clientX / innerWidth) * 2 - 1
    py = 1 - (e.clientY / innerHeight) * 2
  }
  const visibility = () => {
    hidden = document.hidden
    wake()
  }
  const watcher = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    wake()
  })
  const observer = new ResizeObserver(resize)
  Object.entries(events).forEach(([type, fn]) => canvas.addEventListener(type, fn))
  document.addEventListener('visibilitychange', visibility)
  window.addEventListener('pointermove', move, { passive: true })
  host.append(canvas)
  resize()
  observer.observe(host)
  watcher.observe(host)
  wake()
  return {
    scroll(progress) {
      scroll = progress * 2.35
    },
    pause(value) {
      paused = value
      if (!value) wake()
    },
    select(index, shown = true) {
      current = index
      open = shown ? 1 : 0
      wake()
    },
    dispose() {
      disposed = true
      observer.disconnect()
      watcher.disconnect()
      cancelAnimationFrame(frame)
      Object.entries(events).forEach(([type, fn]) => canvas.removeEventListener(type, fn))
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pointermove', move)
      buffer?.dispose()
      bg.material.dispose()
      bg.geometry.dispose()
      shape.dispose()
      for (const plate of sheets) {
        plate.material.uniforms.printMap.value.dispose()
        plate.material.dispose()
      }
      renderer.dispose()
      canvas.remove()
    },
  }
}
