import * as T from 'three'

const TAU = Math.PI * 2,
  smooth = (a, b, t) => T.MathUtils.smoothstep(t, a, b)
const V = T.Vector3

// Parallel rounded leaves. The broad corners and the fine chamfer on the
// shorter edge use independent radii, both with continuous vertex normals.
function leaf() {
  const pos = [],
    norm = [],
    tris = []
  const m = 10,
    k = 3,
    n = (m + 1) * 4
  const r = 0.142,
    bevel = 0.012,
    thickness = 0.029
  for (let j = 0; j < 2 * k + 2; j++) {
    const phi = ((j <= k ? j - k : j - k - 1) * Math.PI) / (k * 2)
    const z = (j <= k ? -1 : 1) * (thickness - bevel) + Math.sin(phi) * bevel
    const radius = r - bevel + bevel * Math.cos(phi)
    for (let i = 0; i < 4; i++) {
      const sx = i === 0 || i === 3 ? 1 : -1,
        sy = i < 2 ? 1 : -1
      for (let l = 0; l <= m; l++) {
        const a = (i + l / m) * Math.PI * 0.5,
          x = Math.cos(a),
          y = Math.sin(a)
        pos.push(sx * (0.815 - r) + radius * x, sy * (0.565 - r) + radius * y, z)
        norm.push(x * Math.cos(phi), y * Math.cos(phi), Math.sin(phi))
      }
    }
  }
  const cap = (2 * k + 1) * n
  for (let i = 0; i < n; i++) {
    const a = i,
      b = (i + 1) % n
    for (let j = 0; j < 2 * k + 1; j++) {
      const f = a + j * n,
        g = b + j * n
      tris.push(f, g, f + n, g, g + n, f + n)
    }
    if (i > 0 && i < n - 1) tris.push(0, b, a, cap, cap + a, cap + b)
  }
  const geo = new T.BufferGeometry()
  geo.setIndex(tris)
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(norm, 3))
  return geo
}

const vertexShader = `
 varying vec3 P,V,N,Q;
 varying float key;
 void main(){
   vec4 pos=modelMatrix*instanceMatrix*vec4(position,1.);
   P=pos.xyz;V=cameraPosition-P;
   Q=position;
   N=normalize(mat3(modelMatrix*instanceMatrix)*normal);
   key=instanceColor.r;
   gl_Position=projectionMatrix*viewMatrix*pos;
 }`
const fragmentShader = `
 varying vec3 P,V,N,Q;
 varying float key;
 uniform float phase;
 float band(float x,float a,float b){return 1.-smoothstep(a,b,abs(x));}
 float box(vec2 p,vec2 h,float radius){
   vec2 d=abs(p)-h+radius;
   return min(max(d.x,d.y),0.)+length(max(d,0.))-radius;
 }
 void main(){
   vec3 n=normalize(N),v=normalize(V);
   vec3 r=reflect(-v,n);
   float rim=pow(1.-abs(dot(v,n)),3.);
   float end=abs(Q.z)/.029;
   float side=1.-smoothstep(.84,1.,end);
   float depth=smoothstep(-1.7,1.7,P.z);
   float d=abs(box(Q.xy,vec2(.815,.565),.142));
   float bevel=1.-smoothstep(.001,.02,d);
   float trans=1.-smoothstep(.02,.28,d);
   float ao=.32+.68*exp(-d*6.);
   float lambert=dot(n,normalize(vec3(-.43,.84,.75)))*.5+.5;
   float sine=sin(key*6.283*3.+phase+P.y*.56)*.5+.5;
   float polar=.65+.35*sin(P.x*1.04+P.z*.31+phase);
   vec3 lapis=vec3(.008,.026,.36);
   vec3 deep=vec3(.016,.103,.933);
   vec3 azure=vec3(.024,.294,.99);
   vec3 col=mix(lapis,deep,clamp((.22+.86*lambert)*ao+.21*sine,0.,1.));
   col=mix(col,azure,.38*polar*lambert+side*.21);
   col*=.33+.72*depth;
   col*=.66+.34*ao;
   col+=vec3(.005,.072,.18)*sine*ao;
   // The studio lights are reflected along the length of the rolled edges.
   float strip=band(r.y-.37*r.x-.48+.065*P.z,.034,.235);
   float keyLight=band(r.y+.42*r.x-.68,.06,.48);
   float bounce=band(r.z-.3*r.y+.32,.018,.21);
   float line=band(dot(r,normalize(vec3(.8,-.2,.15)))+.17,.01,.092);
   float l=strip*.39+keyLight*.42+line*.58+bounce*.3;
   float gloss=pow(.47+.53*sine,3.);
   col+=vec3(.28,.5,.93)*l*ao*(.28+.73*rim+.55*side);
   col=mix(col,vec3(.36,.84,1.),.30*trans*rim);
   col+=vec3(.053,.129,.31)*gloss*bevel;
   col+=vec3(.17,.31,.53)*smoothstep(.20,.96,lambert)*bevel*depth;
   col+=vec3(.58,.74,.96)*pow(max(0.,l),2.)*bevel;
   col*=1.-.39*band(end-.42,.02,.18)*bevel;
   col+=vec3(.58,.73,1.)*band(end-.72,.03,.18)*bevel*(.06+.55*l);
   col+=vec3(.013,.062,.093)*band(d-.047,.003,.016);
   col=mix(col,vec3(.006,.014,.15),.66*(1.-ao)*(1.-depth));
   gl_FragColor=vec4(col,1.);
 }`

// Scroll moves the lens along the same axis as the opening at the centre.
// Dragging changes the torsion of the leaves independently of that movement.
export function mountIris(el) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
  const canvas = renderer.domElement
  const camera = new T.PerspectiveCamera(35, 1, 0.05, 90)
  const scene = new T.Scene()
  const count = 154,
    geo = leaf(),
    mat = new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { phase: { value: 0 } } })
  const form = new T.InstancedMesh(geo, mat, count)
  for (let i = 0; i < count; i++) form.setColorAt(i, new T.Color(i / count, 0, 0))
  form.frustumCulled = false
  scene.add(form)
  let t = 0,
    s = 0,
    drag = 0,
    x = 0,
    y = 0,
    mx = 0,
    my = 0,
    holding = false,
    paused = false,
    visible = true,
    disposed = false,
    frame = 0,
    last = 0,
    velocity = 0,
    prev = 0
  const pos = new V(),
    normal = new V(),
    binormal = new V(),
    tangent = new V(),
    matrix = new T.Matrix4(),
    scale = new V()
  function paint(dt) {
    if (!paused) {
      t += dt
      velocity *= Math.exp(-dt * 3)
      if (!holding) drag += velocity * dt
    }
    x = T.MathUtils.lerp(x, mx, 1 - Math.exp(-dt * 5))
    y = T.MathUtils.lerp(y, my, 1 - Math.exp(-dt * 5))
    const loop = smooth(0, 0.63, s),
      travel = smooth(0.18, 0.96, s)
    const offset = t * 0.16 + drag + loop * 1.56
    const shift = Math.sin(t * 0.53) * 0.18 + drag * 0.36
    const widen = 1 + travel * 0.21
    mat.uniforms.phase.value = offset * 0.9
    for (let i = 0; i < count; i++) {
      const a = (i * TAU) / count
      const b = 2 * a + shift
      const sw = Math.sin(a),
        cw = Math.cos(a)
      const depth = 0.94 - 0.55 * travel
      pos.set(
        2.28 * cw,
        1.25 * sw + 0.33 * cw + 0.2 * Math.sin(3 * a + shift + 0.34),
        depth * Math.sin(b - 0.65),
      )
      tangent
        .set(
          -2.28 * sw,
          1.25 * cw - 0.33 * sw + 0.6 * Math.cos(3 * a + shift + 0.34),
          depth * 2 * Math.cos(b - 0.65),
        )
        .normalize()
      normal.set(tangent.y, -tangent.x, 0).normalize()
      normal.applyAxisAngle(tangent, 1.5 * a + offset + 0.43 * Math.sin(2 * a + shift) + 0.54)
      binormal.crossVectors(tangent, normal)
      const pulse = 1 + 0.106 * Math.sin(2 * a + offset + 0.42) + 0.084 * Math.cos(3 * a - offset * 0.33)
      scale.set(pulse, pulse, 1)
      matrix.makeBasis(normal, binormal, tangent).scale(scale).setPosition(pos.multiplyScalar(widen))
      form.setMatrixAt(i, matrix)
    }
    form.instanceMatrix.needsUpdate = true
    form.rotation.set(
      (-0.09 + y * 0.25 + 0.09 * Math.sin(0.58 * t)) * (1 - loop),
      (0.15 + x * 0.31 + 0.22 * Math.cos(0.47 * t)) * (1 - loop),
      -0.04 + 0.059 * Math.sin(0.5 * t) + loop * 0.39 + travel * 1.51,
    )
    camera.position.z = 10.5
    const portrait = el.clientWidth <= 780 && !(el.clientHeight <= 550 && camera.aspect >= 1)
    const fit = portrait
      ? Math.min(0.99, 0.56 / camera.aspect)
      : Math.min(el.clientHeight <= 550 ? 0.51 : 0.615, 0.435 * camera.aspect + 0.085)
    const strength = fit + loop * 0.4 + travel * travel * 10.62
    camera.zoom = strength
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[9] = (portrait ? 0.05 : 0.193) * (1 - loop)
    renderer.render(scene, camera)
  }
  function tick(now) {
    frame = 0
    if (disposed || paused || !visible || document.hidden || s >= 0.78) return
    if (now - last >= 1000 / 61) {
      paint(Math.min(0.06, (now - last) * 0.001))
      last = now
    }
    frame = requestAnimationFrame(tick)
  }
  function wake() {
    if (!frame && !disposed) frame = requestAnimationFrame(tick)
  }
  function size() {
    const w = el.clientWidth,
      h = el.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio * 1.1, 2, 2060 / Math.max(w, h)))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const viewHeight = Math.max(4.96, 7.41 / camera.aspect)
    camera.fov = (2 * Math.atan(viewHeight / 21) * 180) / Math.PI
    paint(0)
  }
  function move(e) {
    if (paused) return
    if (holding) {
      const delta = (e.clientX - prev) / Math.max(el.clientWidth, 320)
      drag += delta * 4.3
      prev = e.clientX
      velocity = T.MathUtils.clamp(delta * 126, -5, 5)
    }
    if (e.pointerType !== 'touch') {
      mx = (e.clientX / innerWidth) * 2 - 1
      my = (e.clientY / innerHeight) * 2 - 1
    }
  }
  function down(e) {
    if (paused || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    holding = true
    prev = e.clientX
    velocity = 0
  }
  function up() {
    if (holding && Math.abs(velocity) < 0.15) velocity = 2.7
    holding = false
  }
  const observer = new ResizeObserver(size)
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    wake()
  })
  el.append(canvas)
  size()
  io.observe(el)
  observer.observe(el)
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)
  window.addEventListener('pointermove', move, { passive: true })
  document.addEventListener('visibilitychange', wake)
  wake()
  return {
    scroll(progress) {
      s = progress
      if (paused && visible) paint(0)
      else if (progress < 0.78) wake()
    },
    twist() {
      if (!paused) velocity = 5
    },
    pause(p) {
      paused = p
      if (!paused) wake()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', wake)
      geo.dispose()
      mat.dispose()
      form.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}
