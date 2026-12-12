import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const p = await browser.newPage({ viewport: { width: 980, height: 940 }, deviceScaleFactor: 1.2 })
  p.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 1300))
  })
  p.on('pageerror', (e) => console.log(e.message))
  await p.route('**/model-preview', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<style>canvas{display:block;width:100%;height:100%}</style><body style="margin:0"><div style="height:100%" id="target"></div></body>',
    }),
  )
  await p.goto('http://127.0.0.1:5329/model-preview')
  await p.evaluate(async () => {
    const { mountPlates } = await import('/src/plates.js')
    window.model = mountPlates(document.getElementById('target'), () => {})
  })
  await p.waitForTimeout(1700)
  await p.screenshot({ path: 'qa/shots/blueprint.png' })
  await p.evaluate(() => window.model.select(2))
  await p.waitForTimeout(1100)
  await p.screenshot({ path: 'qa/shots/blueprint2.png' })
} finally {
  await browser.close()
}
