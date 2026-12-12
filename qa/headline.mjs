import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome' })
const base = process.env.SITE_URL || 'http://127.0.0.1:5329'
try {
  const problems = []
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 640],
    [768, 1024],
    [1024, 768],
    [1366, 768],
    [844, 390],
  ]) {
    const live = [1440, 390].includes(width)
    const p = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: width < 600 ? 0.81 : 0.52,
      reducedMotion: live ? 'no-preference' : 'reduce',
    })
    p.on('pageerror', (e) => problems.push(e.message))
    await p.goto(base)
    await p.locator('.big-title').waitFor()
    await p.evaluate(() => document.fonts.ready)
    if (live) await p.locator('.playground.ready').waitFor()
    const snap = async (n) => p.screenshot({ path: 'qa/shots/' + width + '-word' + n + '.jpg', quality: 94 })
    const measure = () =>
      p.evaluate(() =>
        [...document.querySelectorAll('.headline')].map((row) => {
          const [a, b] = [...row.children].map((s) => s.getBoundingClientRect())
          return Math.round(Math.min(a.left, b.left, innerWidth - a.right, innerWidth - b.right))
        }),
      )
    const margin = await measure()
    console.log(width, margin)
    if (margin.some((n) => n < width * 0.025)) problems.push(width + ' headline margin ' + margin.join(','))
    const title = p.getByRole('heading', {
      level: 1,
      name: 'We design brands. We build software. We launch products.',
    })
    assert.equal(await title.count(), 1)
    await p.waitForTimeout(live ? 990 : 100)
    await snap(0)
    if (live) {
      for (const i of [1, 2]) {
        await p.waitForFunction(
          (i) => document.querySelectorAll('.headline')[i].classList.contains('current'),
          i,
        )
        await p.waitForTimeout(960)
        await snap(i)
      }
      await p.locator('.motion').click()
      await p.waitForTimeout(3800)
      assert((await p.locator('.headline.current').innerText()).includes('products'))
      await p.locator('.motion').click()
      await p.waitForFunction(() =>
        document.querySelector('.headline.current').textContent.includes('brands'),
      )
      await p.waitForTimeout(960)
      await snap(3)
      await p.locator('.scroll-cue').click()
      await p.locator('.overture.through').waitFor()
      assert(
        await p
          .locator('.headline.current>span')
          .first()
          .evaluate((el) => getComputedStyle(el).opacity === '0'),
      )
      await snap('reel')
    }
    await p.close()
  }
  assert.deepEqual(problems, [])
} finally {
  await browser.close()
}
