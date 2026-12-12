import { chromium } from 'playwright-core'
const b = await chromium.launch({ channel: 'chrome' })
try {
  const p = await b.newPage({ viewport: { width: 1600, height: 970 } })
  p.on('pageerror', (e) => console.log(e.message))
  p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 550)))
  await p.route('**/city-test', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<body style="margin:0;background:#f2f3f8"><div id="target" style="height:100%"></div><style>canvas{width:100%;height:100%}</style></body>',
    }),
  )
  await p.goto('http://127.0.0.1:5329/city-test')
  await p.evaluate(async () => {
    window.m = (await import('/src/city.js')).mountCity(document.getElementById('target'))
  })
  await p.waitForTimeout(600)
  await p.screenshot({ path: 'qa/shots/city.png', omitBackground: false })
  await p.waitForTimeout(300)
  await p.screenshot({ path: 'qa/shots/city2.png' })
  await p.evaluate(() => window.m.render(0.94))
  await p.waitForTimeout(400)
  await p.screenshot({ path: 'qa/shots/city3.png' })
} finally {
  await b.close()
}
