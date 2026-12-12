import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { once } from 'node:events'
const w = 1440,
  h = 810,
  secs = 24,
  fps = 30,
  sr = 44100
// A short original score. The chord changes align with each product study.
const samples = Buffer.alloc(sr * secs * 2)
for (let n = 0; n < sr * secs; n++) {
  const t = n / sr,
    beat = t % 0.5,
    x = t % 4,
    j = Math.floor(t / 4),
    pi = Math.PI * 2
  const root = [110, 82.407, 130.81, 98, 110, 82.407][j],
    pitch = [1, 1.5, 1.25, 2, 2.5, 1.5, 3, 2][Math.floor(x * 2)]
  const key = Math.sin(pi * beat * root * pitch * 2) * Math.exp(-beat * 8) * 0.105
  const drum = 0.24 * Math.sin(pi * (beat * 48 + 1.4 * (1 - Math.exp(-beat * 45)))) * Math.exp(-beat * 17)
  const pad =
    [1, 1.5, 2.5, 3.75].reduce((s, a, i) => s + Math.sin(pi * (root * a + i * 0.26) * x) * 0.054, 0) *
    Math.pow(Math.sin((x * Math.PI) / 4), 0.55)
  const bass = Math.sin((x * pi * root) / 2) * 0.115 * Math.exp(-(x % 1) * 2)
  const a = (pad + drum + bass + key) * Math.min(1, beat * 500, (0.5 - beat) * 150, t * 3, (secs - t) * 1.5)
  samples.writeInt16LE(Math.round(a * 32766), n * 2)
}
writeFileSync('/private/tmp/blueprint-score.raw', samples)
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const p = await browser.newPage()
await p.route('**/render-reel', (r) =>
  r.fulfill({ contentType: 'text/html', body: '<html><body></body></html>' }),
)
await p.goto('http://127.0.0.1:5329/render-reel')
try {
  await p.evaluate(
    async ({ w, h }) => {
      const T = await import('/node_modules/three/build/three.module.js')
      const art = await Promise.all(
        ['model', 'membership', 'token', 'packaging', 'lobby', 'arc'].map((n) => {
          let i = new Image()
          i.src = '/images/' + n + '.webp'
          return i.decode().then(() => i)
        }),
      )
      const ctx = document.createElement('canvas').getContext('2d')
      ctx.canvas.width = w
      ctx.canvas.height = h
      const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
      renderer.setSize(w, h)
      const camera = new T.PerspectiveCamera(38, w / h, 0.05, 140)
      camera.position.z = 9
      const stage = new T.Scene(),
        g = new T.Group()
      stage.add(g)
      const sun = new T.DirectionalLight(0xffffff, 3.3)
      sun.position.set(4, 7, 3)
      const rim = new T.DirectionalLight(0x88aaff, 5)
      rim.position.set(-3, 3, -3)
      stage.add(sun, rim, new T.HemisphereLight(0xeef4ff, 0x2d3476, 1.65))
      const paints = [0x002cff, 0xededf2, 0x0f1023, 0x7aafff, 0x0031bb].map(
        (color) => new T.MeshPhongMaterial({ color, shininess: 55, specular: 0x9999a9 }),
      )
      const shapes = [
        new T.BoxGeometry(0.16, 2.9, 1.65),
        new T.CylinderGeometry(1.26, 1.26, 0.094, 60),
        new T.SphereGeometry(0.095, 12, 10),
        new T.BoxGeometry(1.72, 3, 0.028),
        new T.TorusGeometry(2, 0.082, 16, 96),
        new T.BoxGeometry(0.25, 0.25, 0.25),
      ]
      let chapter = -1
      const counts = [54, 34, 1560, 92, 36, 1200],
        names = ['Strategy', 'Finance', 'Technology', 'Brand', 'Operations', 'Blueprint Consulting']
      window.draw = (t) => {
        const j = Math.floor(t / 4),
          x = t % 4,
          a = x / 4
        if (chapter !== j) {
          chapter = j
          g.clear()
          for (let i = 0; i < counts[j]; i++)
            g.add(
              new T.Mesh(
                shapes[j],
                paints[[0, i % 3 ? 1 : 0, i % 4, i % 6 ? 1 : 3, i % 2 ? 0 : 1, i % 5][j]],
              ),
            )
          stage.background = new T.Color([0xe4e5f3, 0x080a16, 0x0b0f2a, 0x102aaa, 0x060c2c, 0xe0e7f7][j])
        }
        if (x < 2.48) {
          let z = a * 5
          g.rotation.set(0.2, -0.1, z * 0.22)
          camera.position.z = 9.3 - 4 * a
          for (let i = 0; i < counts[j]; i++) {
            const m = g.children[i],
              u = i / counts[j],
              r = 6.283185 * u
            if (j === 0) {
              m.position.set((u - 0.5) * 13, Math.cos(r + z) * 0.6, 0)
              m.rotation.set(r * 0.82 + z, 0.3, 0.02)
            } else if (j === 1) {
              m.position.set(Math.sin(r + z) * 0.68, (u - 0.5) * 6, Math.cos(r + z) * 0.78)
              g.rotation.set(0.37, 1.2 * z, 0.74)
            } else if (j === 2) {
              const X = ((i % 52) - 26) * 0.242,
                Z = (Math.floor(i / 52) - 15) * 0.29
              m.position.set(X, Math.sin(X * 1.85 + z * 2) * 0.91 + Math.cos(Z * 2 + z) * 0.55, Z)
              g.rotation.set(0.6, 0.3, z * 0.22)
            } else if (j === 3) {
              m.position.set(2.6 * Math.cos(r), 2.6 * Math.sin(r), Math.sin(3 * r - z) * 0.9)
              m.rotation.set(0.68, 0.48 * Math.sin(3 * r + z) + 0.4, r + z * 0.2)
            } else if (j === 4) {
              m.position.set(Math.cos(r + z) * 1.2, Math.sin(r + z) * 1.2, 2 - 12 * u)
              m.rotation.set(0.35 * Math.cos(r + z), 0.48 * Math.sin(r + z), r)
              camera.position.z = 6 - 6 * a
            } else {
              m.position.set(
                ((i % 40) - 20) * 0.32,
                (Math.floor(i / 40) - 15) * 0.32,
                Math.sin(4 * z - i * 0.31) * 0.69,
              )
              m.rotation.set(i * 0.06 + z, i * 0.06 + z, 0)
            }
          }
          renderer.render(stage, camera)
          ctx.drawImage(renderer.domElement, 0, 0)
        } else {
          const img = art[j],
            h2 = (w * img.height) / img.width
          ctx.drawImage(img, 0, (h - h2) / 2, w, h2)
          ctx.fillStyle = 'rgba(0,0,16,.28)'
          ctx.fillRect(0, 0, w, h)
        }
        if (x >= 2.48 || x < 0.7) {
          ctx.fillStyle = 'white'
          ctx.font = (j === 5 ? '112' : '154') + 'px Helvetica, Arial'
          ctx.letterSpacing = '-6px'
          ctx.textAlign = 'center'
          if (x >= 2.48) {
            ctx.globalAlpha = Math.min(1, (x - 2.48) * 7)
            ctx.fillText(names[j], w / 2, h * 0.555 + 40 * (1 - ctx.globalAlpha))
          }
          ctx.globalAlpha = 1
        }
        return ctx.canvas.toDataURL('image/jpeg', 0.923).split(',')[1]
      }
    },
    { w, h },
  )
  const child = spawn(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-r',
      String(fps),
      '-c:v',
      'mjpeg',
      '-i',
      'pipe:0',
      '-f',
      's16le',
      '-ar',
      '44100',
      '-ac',
      '1',
      '-i',
      '/private/tmp/blueprint-score.raw',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-threads',
      '3',
      '-preset',
      'veryfast',
      '-crf',
      '21',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-movflags',
      '+faststart',
      '/private/tmp/blueprint-reel.mp4',
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  for (let f = 0; f < fps * secs; f++) {
    const frame = await p.evaluate((t) => window.draw(t), f / fps)
    if (!child.stdin.write(Buffer.from(frame, 'base64'))) await once(child.stdin, 'drain')
    if (f % 120 === 0) console.log('frame', f)
  }
  child.stdin.end()
  console.log('render', await once(child, 'close'))
} finally {
  await browser.close()
}
