import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome' })
const base = process.env.SITE_URL || 'http://127.0.0.1:5329'
try {
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
  ]) {
    const touch = width < 600
    const p = await browser.newPage({
      viewport: { width, height },
      isMobile: touch,
      hasTouch: touch,
      deviceScaleFactor: touch ? 1 : 0.6,
    })
    const errors = [],
      media = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('request', (r) => {
      if (r.url().includes('.mp4')) media.push(r.url())
    })
    const snap = async (name) =>
      p.screenshot({ path: 'qa/shots/' + width + '-' + name + '.jpg', quality: 91 })
    const session = await p.context().newCDPSession(p)
    async function swipe() {
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: 188, y: 620 }],
      })
      for (let i = 1; i <= 12; i++) {
        await session.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x: 189, y: 620 - 31 * i }],
        })
        await p.waitForTimeout(29)
      }
      await p.waitForTimeout(170)
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    await p.goto(base)
    await p.locator('.playground.ready').waitFor()
    await p.waitForTimeout(900)
    assert.equal(media.length, 0, 'no video download before interaction')
    if (touch) await swipe()
    else {
      await p.mouse.move(width / 2, height * 0.34)
      await p.waitForTimeout(400)
      await snap('pointer')
      await p.mouse.wheel(0, 490)
    }
    await p.waitForFunction(() => scrollY > 230)
    await p.waitForFunction(() => document.querySelector('.film-screen video').currentTime > 0)
    assert.equal(
      media.every((u) => u.includes('teaser.mp4')),
      true,
    )
    await p.waitForTimeout(600)
    await snap('firstscroll')
    const state = async () =>
      p.evaluate(() => ({
        y: scrollY,
        status: document.documentElement.className,
        city: document.querySelector('.city-art').className,
      }))
    console.log('Before waiting', await state())
    const settle = async () => {
      await p.waitForFunction(() => !document.documentElement.classList.contains('lenis-scrolling'))
      await p.waitForTimeout(130)
    }
    await settle()
    console.log('After waiting', await state())
    if (touch)
      await p
        .locator('.skyline')
        .evaluate((el) =>
          scrollTo(0, el.getBoundingClientRect().top + scrollY + (el.offsetHeight - innerHeight) * 0.41),
        )
    else {
      const remaining = await p
        .locator('.skyline')
        .evaluate((el) => el.getBoundingClientRect().top + (el.offsetHeight - innerHeight) * 0.41)
      await p.mouse.wheel(0, Math.round(remaining * 0.6))
      await p.waitForTimeout(500)
      await settle()
    }
    console.log('Flight', await state())
    await p.locator('.city-art.ready').waitFor()
    await p.waitForTimeout(220)
    assert(await p.locator('.film-screen video').evaluate((v) => v.paused))
    const y = await p.evaluate(() => scrollY)
    if (touch) await swipe()
    else await p.mouse.wheel(0, 400)
    await p.waitForFunction((y) => scrollY > y + 220, y)
    await p.waitForTimeout(750)
    await settle()
    await snap('flight')
    await p
      .locator('.skyline')
      .evaluate((el) => scrollTo(0, el.getBoundingClientRect().bottom + scrollY - innerHeight))
    await p.waitForTimeout(500)
    await snap('landing')
    await p.locator('.closing').evaluate((el) => el.scrollIntoView())
    await p.waitForTimeout(1120)
    await snap('end')
    await p.locator('.to-top').click()
    await p.waitForFunction(() => scrollY === 0)
    await p.waitForTimeout(800)
    await snap('top')
    assert.deepEqual(errors, [])
    console.log(width, touch ? 'Touch gestures' : 'Wheel scroll', 'and media loads verified')
    await p.close()
  }
} finally {
  await browser.close()
}
