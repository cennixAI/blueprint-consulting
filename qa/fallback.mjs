import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const base = process.env.SITE_URL || 'http://127.0.0.1:5329'
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-webgl'] })
try {
  const p = await browser.newPage({ viewport: { width: 1366, height: 810 }, deviceScaleFactor: 0.5 })
  p.setDefaultTimeout(10000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const shot = async (name) => {
    await p.waitForTimeout(1100)
    await p.screenshot({ path: 'qa/shots/' + name + '.jpg', quality: 90 })
  }
  await p.goto(base)
  await p.locator('.playground[role="img"]').waitFor()
  assert.equal(await p.locator('.motion').isVisible(), false)
  await shot('static')
  await p.locator('.skyline').evaluate((el) => el.scrollIntoView())
  await p.locator('.city-art.still').waitFor()
  await shot('static-city')
  await p.locator('.study-jump').click()
  await p.waitForFunction(() => Math.abs(document.querySelector('.clinic').getBoundingClientRect().top) < 4)
  assert.equal(await p.locator('.switch-view').isVisible(), false)
  await p.locator('.clinic-choices button').nth(1).click()
  await p.waitForFunction(
    () => document.querySelector('.clinic-choices [aria-pressed=true]').textContent === 'Finance',
  )
  await shot('finance')
  await p.locator('.study-preview').click()
  await p.locator('.lenses').waitFor()
  assert.equal(await p.locator('.lenses [aria-pressed=true]').innerText(), 'Finance')
  await p.goto(base + '/work/alphaboost?view=technology')
  await p.locator('.lens-info').waitFor()
  await p.waitForFunction(
    () => Math.abs(document.querySelector('.study-details').getBoundingClientRect().top) < 3,
  )
  await shot('tech-direct')
  assert.deepEqual(errors, [])
  console.log('WebGL-disabled fallback, links and direct AlphaBoost section verified')
} finally {
  await browser.close()
}
