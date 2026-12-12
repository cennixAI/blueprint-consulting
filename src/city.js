import * as T from 'three'

// A repeatable, imaginary street grid. Each instance carries its dimensions
// in its transform, so windows can keep the same scale across the district.
const facadeVertex = `
varying vec3 P, N;
varying vec2 size;
varying float seed;
varying vec2 tex;
void main(){
  vec4 w=instanceMatrix*vec4(position,1.);
  P=w.xyz;
  N=normal;
  vec3 dims=vec3(instanceMatrix[0].x,instanceMatrix[1].y,instanceMatrix[2].z);
  size=abs(normal.x)>.5?dims.zy:(abs(normal.y)>.5?dims.xz:dims.xy);
  seed=instanceColor.x;
  tex=uv;
  gl_Position=projectionMatrix*viewMatrix*w;
}`
const fog = `
varying vec3 P;
vec3 air(vec3 dir){
  float horizon=exp(-max(0.,dir.y)*4.8);
  float sun=pow(max(dot(dir,normalize(vec3(-.48,.06,-1.))),0.),7.);
  return mix(vec3(.008,.024,.12),vec3(.085,.26,.84)+vec3(.33,.32,.15)*sun,horizon*horizon);
}
vec3 haze(vec3 col){
  vec3 dir=P-cameraPosition;
  float depth=length(dir);
  float scatter=pow(1.-exp(-depth*.024),2.4);
  return mix(col,air(normalize(dir)),scatter*clamp(1.+normalize(dir).y*.89,.08,1.))+
    vec3(.0,.062,.4)*scatter;
}
float rnd(vec2 v){
 vec3 p=fract(v.xyx*vec3(.1031,.1030,.0973));
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float line(float x,float width){
 return 1.-smoothstep(width,width+max(.0001,fwidth(x)*.82),x);
}
`
// Colors below are authored in display space.
const facade = `
${fog}
varying vec3 N;
varying vec2 size;
varying float seed;
varying vec2 tex;
void main(){
  vec3 D=normalize(cameraPosition-P);
  vec2 edge=min(tex,1.-tex)*size;
  float border=min(edge.x,edge.y);
  float rim=pow(1.-abs(dot(D,N)),3.);
  float lit=clamp(dot(N,vec3(-.74,.98,-.21))*.5+.53,.13,1.);
  vec3 tint=vec3(.08,.245,.85);
  vec3 col=mix(vec3(.004,.015,.053),vec3(.034,.098,.36),lit*lit)*(.55+seed*.56);
  col+=tint*(.21*rim+.13*exp(-P.y*.7));
  float tower=step(1.5,seed);
  vec2 count=max(vec2(1.),floor(size*vec2(3.5+mod(seed*29.,2.),3.36)));
  vec2 g=tex*count;
  vec2 f=fract(g);
  vec2 id=floor(g);
  float group=rnd(floor(id*vec2(.22,1.))+seed*101.);
  float glow=rnd(id+seed*71.);
  float pattern=rnd(vec2(seed,3.21));
  float opening=1.-smoothstep(.2,.32+fwidth(g.y),abs(f.y-.54));
  opening*=1.-smoothstep(.26,.43+fwidth(g.x),abs(f.x-.5));
  float dots=smoothstep(.72,1.,glow*.52+group*.60);
  float strips=(pattern>.64?.12:0.)+step(.89,group)*.31;
  float windows=opening*(strips+dots*.92+.041);
  float hairline=line(abs(f.y-.018),.019);
  if(N.y>.5){
    float unit=step(.75,rnd(floor(g*.5)+seed*43.));
    col+=vec3(.036,.082,.17)*unit*opening;
    col+=tint*(line(abs(border-.089),.012)*.31+exp(-border*6.)*.1);
    col+=vec3(.03,.07,.17)*pattern;
  }else{
    col+=mix(vec3(.12,.47,1.),vec3(.86,.97,1.),glow*glow)*windows;
    col+=vec3(.07,.22,.64)*hairline*.34;
    col+=tint*exp(-edge.x*4.)*.18;
    if(pattern>.81)col+=vec3(.32,.65,1.)*line(edge.x,.025)*.76;
    if(pattern<.32)col+=tint*line(edge.y,.04)*.8;
    col*=.86+.14*step(.03,border);
  }
  vec3 highlight=vec3(.25,.59,1.)*line(border,.009)*(.24+pattern*.39);
  col+=highlight;
  if(tower>.5){
    col=mix(vec3(.035,.22,.77),vec3(.65,.96,1.),opening*.64+rim*.27);
    if(seed>2.5)col=vec3(.81,.97,1.);
    else if(N.y>.5)col=vec3(.14,.5,1.);
    else col+=vec3(.066,.27,.5)*hairline;
    col+=vec3(.28,.44,.86)*exp(-border*15.);
  }
  gl_FragColor=vec4(haze(col),1.);
}`
const vertex = `
varying vec3 P;
void main(){
  vec4 w=modelMatrix*vec4(position,1.);
  P=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`
const street = `
${fog}
uniform float progress;
void main(){
  vec2 q=abs(mod(P.xz+3.,6.)-3.);
  float b=min(q.x,q.y);
  float r=length(P.xz);
  float crosswalk=step(.38,b)*step(b,.69)*step(max(q.x,q.y),.85);
  float dashes=step(.5,fract((P.x+P.z)*1.5));
  float lines=line(b,.009)*.34*dashes+line(abs(b-.52),.018)*.89+line(abs(b-.47),.012)*.53;
  float light=exp(-abs(b-.49)*7.);
  float blocks=step(.78,b);
  vec3 c=vec3(.009,.022,.075)+vec3(.02,.052,.16)*(blocks+.37*crosswalk);
  c+=vec3(.117,.38,1.)*(light*.53+lines);
  c+=vec3(.59,.88,1.)*line(abs(q.x-.55),.024)*.85*exp(-max(0.,abs(P.x)-.7));
  float path=P.x+P.z;
  float streak=abs(fract(path/13.+progress*2.3)-.5);
  c+=vec3(.72,.93,1.)*line(abs(b-.255),.024)*exp(-streak*13.);
  c+=vec3(.02,.13,.55)*exp(-abs(b-.255)*7.)*exp(-streak*9.);
  c*=smoothstep(4.,6.,r);
  c+=vec3(.09,.32,1.)*exp(-.74*abs(r-2.4));
  c+=vec3(.42,.83,1.)*(line(abs(r-3.45),.018)+line(abs(r-3.39),.008)+.52*line(abs(r-4.24),.01));
  gl_FragColor=vec4(haze(c),1.);
}`

export function mountCity(host) {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(57, 1, 0.035, 230)
  const uniforms = { progress: { value: 0 } }
  const sky = new T.Mesh(
    new T.SphereGeometry(179, 32, 18),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: vertex,
      fragmentShader: `${fog}
 void main(){gl_FragColor=vec4(air(normalize(P-cameraPosition)),1.);}`,
    }),
  )
  const ground = new T.Mesh(
    new T.PlaneGeometry(300, 300),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader: street,
    }),
  )
  ground.rotation.x = -Math.PI / 2
  scene.add(sky, ground)
  const matrix = new T.Matrix4(),
    tint = new T.Color()
  const blocks = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.ShaderMaterial({ vertexShader: facadeVertex, fragmentShader: facade }),
    4500,
  )
  let count = 0,
    seed = 98142
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function block(x, y, z, w, h, d, k) {
    matrix.makeScale(w, h, d).setPosition(x, y + h / 2, z)
    blocks.setMatrixAt(count, matrix)
    blocks.setColorAt(count, tint.setRGB(k, 0, 0))
    count++
  }
  for (let i = -16; i < 16; i++) {
    for (let j = -19; j < 15; j++) {
      const x = i * 6 + 3,
        z = j * 6 + 3
      if (Math.abs(x) < 4 && Math.abs(z) < 4) continue
      const plot = rand(),
        w = 2.2 + rand() * 1.98,
        d = 2.34 + rand() * 1.84
      const density = Math.max(0.12, Math.min(1, Math.hypot(x, z) / 28))
      const h = 0.64 + Math.pow(rand(), 2.32) * 14.5 * density + rand() * 2
      block(x, 0, z, 4.38, 0.082, 4.38, 0.5)
      block(x, 0.08, z, w, h, d, plot)
      block(x - w * 0.11, h + 0.08, z, w * 0.48, 0.14 + h * 0.074, d * 0.5, plot * 0.9)
      if (h > 5) block(x, h + h * 0.074 + 0.21, z, 0.045, h * 0.12, 0.045, 0.4)
    }
  }
  // Five luminous floors at the end of the avenue.
  block(0, 0, 0, 4.14, 0.135, 3.32, 3)
  for (let i = 0; i < 5; i++) {
    const x = Math.sin(i * 1.16) * 0.22,
      w = 3.26 - i * 0.2,
      d = 2.56 - i * 0.12
    block(x, 0.13 + i * 0.43, 0, w, 0.414, d, 2)
    block(x, 0.522 + i * 0.43, 0, w + 0.32, 0.044, d + 0.26, 3)
  }
  block(-0.22, 2.285, 0, 2.37, 0.061, 2.02, 2)
  block(-0.22, 2.35, 0, 0.35, 0.035, 1.26, 3)
  block(-0.22, 2.35, 0, 1.26, 0.035, 0.35, 3)
  blocks.count = count
  scene.add(blocks)
  const beam = new T.Mesh(
    new T.PlaneGeometry(10, 22),
    new T.ShaderMaterial({
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 vUv;
    void main(){
      float x=abs(vUv.x-.5);
      float beam=exp(-x*182.)*.7+exp(-x*25.)*.17+exp(-x*8.)*.09;
      float flux=exp(-length(vec2(x,vUv.y*2.1))*4.6);
      gl_FragColor=vec4(vec3(.18,.58,1.)*(beam*pow(1.-vUv.y,2.)+.78*flux),1.);
    }`,
    }),
  )
  beam.position.y = 13.35
  scene.add(beam)

  const route = (points) =>
    new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
      false,
      'catmullrom',
      0.47,
    )
  const path = route([
    [-14, 43, 61],
    [-7.8, 31, 54],
    [0.35, 15, 45],
    [0.14, 5, 34],
    [-0.36, 2, 23],
    [0.08, 1.04, 13],
    [0.53, 1.75, 6.7],
    [3.14, 4.32, 4.62],
  ])
  const gaze = route([
    [3, 0, 33],
    [1, 0, 27],
    [0, 0.4, 22],
    [0, 1.94, 14],
    [0, 2.6, 6],
    [0, 1.98, 0],
    [0, 1.36, 0],
    [0, 1.11, 0],
  ])
  const target = new T.Vector3()
  let last = -1
  function render(s, force = false) {
    if (s === last && !force) return
    last = s
    uniforms.progress.value = s
    path.getPoint(s, camera.position)
    // Pull the final view back on portrait screens to frame the whole roof.
    const widen =
      T.MathUtils.clamp((0.75 - camera.aspect) * 1.18, 0, 0.55) * T.MathUtils.smoothstep(s, 0.66, 1)
    camera.position.x *= 1 + widen
    camera.position.z *= 1 + widen
    camera.position.y += widen * 3
    gaze.getPoint(s, target)
    camera.lookAt(target)
    camera.rotateZ(0.31 * Math.cos(s * 8.2) * (1 - T.MathUtils.smoothstep(s, 0.47, 0.94)))
    camera.fov = (camera.aspect < 0.89 ? 73 : 56) + Math.sin(s * Math.PI) * 17
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[9] = -0.085 * T.MathUtils.smoothstep(s, 0.75, 0.95)
    sky.position.copy(camera.position)
    beam.rotation.y = Math.atan2(camera.position.x, camera.position.z)
    renderer.render(scene, camera)
  }
  function size() {
    const w = host.clientWidth,
      h = host.clientHeight
    if (!w || !h) return
    camera.aspect = w / h
    renderer.setPixelRatio(Math.min(devicePixelRatio * 1.12, 1.8, 1830 / Math.max(w, h)))
    renderer.setSize(w, h, false)
    render(Math.max(0, last), true)
  }
  host.append(renderer.domElement)
  const observer = new ResizeObserver(size)
  observer.observe(host)
  size()
  return {
    render,
    dispose() {
      observer.disconnect()
      for (const m of [ground, blocks, sky, beam]) {
        m.geometry.dispose()
        m.material.dispose()
      }
      blocks.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
