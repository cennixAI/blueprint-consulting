import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
mkdirSync('qa/shots', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const base = process.env.SITE_URL || 'http://127.0.0.1:5329'
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [1024, 768],
    [768, 1024],
    [1280, 720],
    [320, 640],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: width < 600 ? 1 : 0.58,
    })
    p.on('pageerror', (e) => console.log(e))
    p.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text().slice(0, 240))
    })
    const go = async (path) => {
      await p.goto(base + path)
      await p.waitForSelector('main h1')
      await p.evaluate(() => document.fonts.ready)
    }
    const shot = async (name, wait = 1100) => {
      await p.waitForTimeout(wait)
      await p.screenshot({ path: 'qa/shots/' + width + name + '.jpg', quality: 92 })
    }
    const jump = async (sel, t = 0) =>
      p
        .locator(sel)
        .first()
        .evaluate((node, t) => scrollTo(0, scrollY + node.getBoundingClientRect().top + t), t)
    await go('/')
    await p.waitForSelector('.playground.ready', { timeout: 11000 })
    await shot('hero', 1400)
    console.log('Checked ' + width)
    if (width === 1440 || width === 390) {
      if (await p.locator('.toggle').isVisible()) {
        await p.locator('.toggle').click()
        await shot('nav', 650)
        await p.keyboard.press('Escape')
      }
      for (const [sel, label, y] of [
        ['.clinic', 'choices'],
        ['.portfolio', 'index'],
        ['.closing', 'footer', 110],
      ]) {
        await jump(sel, y)
        await shot(label)
      }
      await go('/about')
      await shot('company')
      await go('/work/alphaboost')
      await shot('case')
    }
    await p.close()
  }
} finally {
  await browser.close()
}
