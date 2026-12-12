import { chromium } from 'playwright-core'
const b = await chromium.launch({ channel: 'chrome' })
try {
  const p = await b.newPage({ viewport: { width: 1260, height: 830 } })
  p.on('pageerror', (e) => console.log(e.message))
  p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 550)))
  await p.route('**/iris-test', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<body style="margin:0;background:#f2f3f8"><div id="target" style="height:100%"></div><style>canvas{width:100%;height:100%}</style></body>',
    }),
  )
  await p.goto('http://127.0.0.1:5329/iris-test')
  await p.evaluate(async () => {
    window.m = (await import('/src/iris.js')).mountIris(document.getElementById('target'))
  })
  await p.waitForTimeout(600)
  await p.screenshot({ path: 'qa/shots/loop.png', omitBackground: false })
  await p.waitForTimeout(2400)
  await p.screenshot({ path: 'qa/shots/loop2.png' })
  await p.evaluate(() => window.m.scroll(0.58))
  await p.waitForTimeout(400)
  await p.screenshot({ path: 'qa/shots/loop3.png' })
} finally {
  await b.close()
}
