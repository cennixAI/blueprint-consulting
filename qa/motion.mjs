import { chromium } from 'playwright-core'
const b = await chromium.launch({ channel: 'chrome', headless: true })
const base = process.env.SITE_URL || 'http://127.0.0.1:5329'
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [1280, 720],
    [768, 1024],
    [320, 640],
    [844, 390],
  ]) {
    const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: width < 600 ? 0.82 : 0.52 })
    p.on('pageerror', (e) => console.log(e.message))
    p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 600)))
    await p.goto(base)
    await p.waitForSelector('.playground.ready', { timeout: 12000 })
    await p.evaluate(() => document.fonts.ready)
    const snap = async (label, delay = 390) => {
      await p.waitForTimeout(delay)
      await p.screenshot({ path: 'qa/shots/' + width + label + '.jpg', quality: 92 })
    }
    const locate = async (sel, t = 0) =>
      p
        .locator(sel)
        .first()
        .evaluate(
          (el, t) =>
            scrollTo(
              0,
              scrollY + el.getBoundingClientRect().top + t * Math.max(0, el.offsetHeight - innerHeight),
            ),
          t,
        )
    if (!process.env.CITY) await snap('new', 1250)
    console.log(
      width,
      await p
        .locator('.headline.current>span')
        .first()
        .evaluate((e) => Math.round(e.getBoundingClientRect().left)),
    )
    if (width === 1440 || width === 390) {
      if (!process.env.CITY) {
        for (const t of [0.17, 0.36, 0.49, 0.61, 0.78, 0.94]) {
          if (width === 390 && ![0.49, 0.94].includes(t)) continue
          await locate('.overture', t)
          await snap('stage' + Math.round(t * 100))
        }
        await locate('.manifesto')
        await snap('idea', 1000)
      }
      if (await p.locator('.skyline').count()) {
        for (const t of [0, 0.25, 0.48, 0.68, 0.88, 1]) {
          if (width === 390 && ![0, 0.48, 1].includes(t)) continue
          await locate('.skyline', t)
          await snap('city' + Math.round(t * 100), t === 0 ? 1200 : 450)
        }
      }
      await locate('.clinic')
      await snap('layers', 1050)
      await locate('.portfolio')
      await snap('work-grid', 1050)
    }
    await p.close()
    if (process.env.CITY && width === 390) break
  }
} finally {
  await b.close()
}
