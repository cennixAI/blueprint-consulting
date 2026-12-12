import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { work, disciplines, sections } from '../src/data.js'
const base = process.env.SITE_URL || 'http://127.0.0.1:5329'
const errors = [],
  visited = new Set(),
  requests = []
let checks = 0
const check = (condition, desc) => {
  checks++
  if (!condition) errors.push(desc)
}
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const routes = [
  '/',
  '/contact',
  ...sections.map((s) => s.path),
  ...disciplines.map((d) => '/expertise/' + d.slug),
  ...work.map((p) => '/work/' + p.slug),
]
mkdirSync('qa/shots', { recursive: true })
async function tab(width, height, mode = 'reduce') {
  console.log('Testing', width, mode)
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: width < 700,
    reducedMotion: mode,
  })
  page.setDefaultTimeout(12500)
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 160))
  })
  page.on('pageerror', (e) => {
    console.error(e.message)
    errors.push(e.message)
  })
  page.on('request', (r) => {
    if (r.method() !== 'GET' || !r.url().startsWith(base)) requests.push(r.url())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  return page
}
async function snap(page, name) {
  await page.screenshot({
    path: 'qa/shots/' + name + '.jpg',
    type: 'jpeg',
    quality: 80,
    animations: 'disabled',
  })
}
async function ready(p) {
  await p.locator('main h1').first().waitFor()
  await p.evaluate(async () => {
    await document.fonts.ready
    for (const el of document.images) el.loading = 'eager'
  })
  await p.waitForFunction(() => [...document.images].every((i) => i.complete))
}
try {
  for (const [w, h] of [
    [1440, 900],
    [390, 844],
    [768, 1024],
    [320, 640],
    [1024, 768],
    [1366, 768],
  ]) {
    const p = await tab(w, h)
    for (const path of routes) {
      await p.goto(base + path, { waitUntil: 'domcontentloaded' })
      await ready(p)
      visited.add(path)
      const info = await p.evaluate(() => {
        const $ = (s) => document.querySelector(s)
        const all = (s) => [...document.querySelectorAll(s)]
        const cross = (a, b) => {
          a = $(a)?.getBoundingClientRect()
          b = $(b)?.getBoundingClientRect()
          return a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
        }
        return {
          width: document.documentElement.scrollWidth,
          broken: all('img').filter((el) => !el.naturalWidth).length,
          links: all('a').map((a) => a.pathname),
          heading: $('main h1').innerText,
          overlap:
            cross('.big-title', '.brand') ||
            cross('.big-title', '.controls') ||
            cross('.primary', '.controls') ||
            cross('.primary', '.brand') ||
            cross('.big-title', '.credits') ||
            cross('.watch', '.scroll-cue') ||
            cross('.credits p', '.watch') ||
            cross('.project-cols div + div span', '.project-cols div + div p') ||
            cross('.return', '.controls'),
          wraps: all('h1,h2,h3')
            .filter(
              (e) =>
                e.clientHeight >
                parseFloat(getComputedStyle(e).lineHeight) * (e.closest('.manifesto') ? 3.15 : 2.24),
            )
            .map((e) => e.textContent),
        }
      })
      const id = w + path
      check(info.width <= w + 1, id + ' overflows ' + info.width)
      check(!info.broken, id + ' broken image')
      check(
        info.links.every((s) => routes.includes(s)),
        id + ' bad link',
      )
      check(!info.overlap, id + ' hero collision')
      check(!info.heading.includes('not found'), id + ' route')
      check(!info.wraps.length, id + ' long heading')
      if (info.wraps.length) console.log(id + ' long headings ' + info.wraps.join(' / '))
      if ([1440, 390].includes(w) || path === '/')
        await snap(p, w + (path === '/' ? '-home' : path.replaceAll('/', '-')))
    }
    if ([1440, 390].includes(w)) {
      await p.goto(base + '/')
      if (await p.locator('.toggle').isVisible()) {
        await p.locator('.toggle').click()
        await snap(p, w + '-menu')
        check(await p.locator('.menu-links').isVisible(), 'menu not visible')
        await p.keyboard.press('Escape')
        check(!(await p.locator('.menu-links').isVisible()), 'menu Escape failed')
        await p.locator('.toggle').click()
        await p.locator('.menu-links a[href="/expertise"]').click()
      } else check(false, 'menu must be available at all home widths')
      await p.locator('.directory').waitFor()
      await ready(p)
      for (const [i, d] of disciplines.entries()) {
        const link = p.locator('.directory-links a').nth(i)
        await link.focus()
        check((await p.locator('.discipline-art p').innerText()) === d.line, 'focus ' + d.name)
      }
      await p.locator('a[href="/expertise/technology"]').first().click()
      await p.locator('.detail-body .invite').click()
      check(
        (await p.locator('.lenses [aria-pressed=true]').innerText()) === 'Technology',
        'technology drilldown',
      )
      await p.waitForFunction(
        () => Math.abs(document.querySelector('.study-details').getBoundingClientRect().top) < 4,
      )
      await p.waitForTimeout(360)
      await snap(p, w + '-flow')
      await p.locator('.device button').click()
      check((await p.locator('.device-title').innerText()) === 'Plan a visit', 'patient plan')
      await p.locator('.device button').click()
      check((await p.locator('.device-title').innerText()) === 'Visit checklist', 'patient checklist')
      await p.locator('.lenses button').first().click()
      for (const d of disciplines) {
        check((await p.locator('.lens-words h2').innerText()) === d.question, 'wrong lens ' + d.slug)
        await p.locator('.lens-actions .invite').click()
      }
      await p.locator('.journey').waitFor()
      check((await p.locator('.journey article').count()) === 5, 'wrong step count')
      if (w > 780) {
        await p.locator('.step-nav button').last().click()
        await p.waitForTimeout(100)
        check((await p.locator('.pinned img').getAttribute('src')) === '/images/planning.webp', 'step nav')
      }
      if (w < 781) {
        await p.locator('.toggle').click()
        await p.locator('.pop-contact').click()
      } else await p.locator('.mail').click()
      await p.locator('form button').click()
      check(await p.locator('form').isVisible(), 'empty form')
      await p.locator('[name=goal]').fill('Test an expansion.')
      await p.locator('[name=name]').fill('Sample')
      await p.locator('[name=email]').fill('bad')
      await p.locator('form button').click()
      check(await p.locator('form').isVisible(), 'invalid email')
      await p.locator('[name=email]').fill('test@example.com')
      await p.locator('form button').click()
      check((await p.locator('#draft').inputValue()).includes('Test an expansion.'), 'draft content')
      await p.locator('.review button').first().click()
      check((await p.locator('[name=goal]').inputValue()) === 'Test an expansion.', 'draft edit')
      await p.locator('form button').click()
      await p.locator('.review .invite').click()
      await p.waitForTimeout(100)
      check((await p.locator('[role=status]').innerText()).includes('copied'), 'copy draft')
      await p.locator('.brand').click()
      await p.goBack()
      check(await p.locator('form').isVisible(), 'back navigation')
    }
    await p.close()
    console.log('Completed ' + w + 'px')
  }

  for (const [w, h] of [
    [1440, 900],
    [390, 844],
  ]) {
    const p = await tab(w, h, 'no-preference')
    const jump = async (sel, percent = 0) => {
      await p
        .locator(sel)
        .first()
        .evaluate(
          (el, frac) =>
            window.scrollTo(
              0,
              window.scrollY + el.getBoundingClientRect().top + frac * (el.offsetHeight - innerHeight),
            ),
          percent,
        )
      await p.waitForTimeout(440)
    }
    await p.goto(base + '/')
    await p.locator('.playground.ready').waitFor()
    const capture = () => p.locator('.playground canvas').screenshot()
    const a = await capture()
    await p.waitForTimeout(420)
    check(!(await capture()).equals(a), 'animation static')
    const area = await p.locator('.playground canvas').boundingBox()
    const x = area.x + area.width * 0.5,
      y = area.y + area.height * 0.5
    await p.mouse.move(x, y)
    await p.mouse.down()
    await p.mouse.move(x + area.width * 0.14, y + 12, { steps: 7 })
    await p.mouse.up()
    await p.locator('.motion').click()
    await p.waitForTimeout(360)
    const b = await capture()
    await p.waitForTimeout(350)
    check((await capture()).equals(b), 'pause failed')
    await p.locator('.motion').click()
    await p.locator('.playground').press('Enter')
    await snap(p, w + '-motion')
    if (w > 780) {
      await p.locator('.sound').click()
      check((await p.locator('.sound').getAttribute('aria-pressed')) === 'true', 'sound button')
      await p.locator('.sound').click()
    }
    console.log('Testing film and city sequence at ' + w)
    await p.locator('.reel').click()
    await p.locator('dialog[open]').waitFor()
    await p.waitForFunction(() => document.querySelector('dialog video')?.currentTime > 0)
    check(await p.locator('dialog video').evaluate((v) => Math.abs(v.duration - 24) < 0.2), 'reel length')
    await p.keyboard.press('Escape')
    await p.locator('dialog').waitFor({ state: 'detached' })
    check(await p.evaluate(() => document.body.style.overflow === ''), 'locked after cinema')
    await p.locator('.scroll-cue').click()
    const settled = () =>
      p.waitForFunction(() => !document.documentElement.classList.contains('lenis-scrolling'))
    await p.locator('.overture.through').waitFor()
    await settled()
    check(
      await p.locator('.film-screen').evaluate((el) => !el.inert && el.offsetWidth === innerWidth),
      'film screen',
    )
    await p.locator('.film-screen').click()
    await p.locator('dialog[open]').waitFor()
    await p.locator('dialog button').click()
    await p.locator('dialog').waitFor({ state: 'detached' })
    const phase = async (sel, k) =>
      Number(await p.locator(sel).evaluate((el, key) => getComputedStyle(el).getPropertyValue('--' + key), k))
    await jump('.overture', 0.46)
    const halfway = await phase('.overture', 'frame')
    check(halfway > 0.2 && halfway < 0.7, 'film frame should shrink on reverse scroll')
    await jump('.overture', 0)
    check((await phase('.overture', 'leave')) === 0, 'reset title')
    check(await p.locator('.front').evaluate((el) => !el.inert), '3D controls reactivated')
    await jump('.manifesto')
    check((await phase('.manifesto', 'draw')) > 0.3, 'line drawing')
    await jump('.skyline')
    await p.locator('.city-art.ready canvas').waitFor()
    const city = () => p.locator('.city-art canvas').screenshot()
    const top = await city()
    await jump('.skyline', 0.52)
    const halfwayCity = await city()
    check(!halfwayCity.equals(top), 'street camera')
    await jump('.skyline', 0.995)
    check((await phase('.skyline', 'unveil')) > 0.98, 'city CTA')
    check(!(await city()).equals(halfwayCity), 'final camera')
    await jump('.skyline', 0.52)
    check((await city()).equals(halfwayCity), 'reversible camera')
    await p.locator('.study-jump').click()
    await p.waitForFunction(() => Math.abs(document.querySelector('.clinic').getBoundingClientRect().top) < 4)
    await settled()
    await p.locator('.study-media.show-plan .glass canvas').waitFor()
    await p.locator('.glass').press('ArrowRight')
    const waitForChoice = async (name) =>
      p.waitForFunction(
        (name) => document.querySelector('.clinic-choices [aria-pressed=true]').textContent === name,
        name,
      )
    await waitForChoice('Finance')
    await settled()
    check(
      (await p.locator('.study-preview').getAttribute('href')).endsWith('finance'),
      'key selected finance',
    )
    const box = await p.locator('.glass').boundingBox()
    await p.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.235)
    await waitForChoice('Strategy')
    await settled()
    check(
      (await p.locator('.glass').getAttribute('aria-label')).includes('Strategy'),
      '3D ray hit on floor plan',
    )
    await p.locator('.switch-view').click()
    check((await p.locator('.switch-view').innerText()).includes('3D model'), 'image view')
    await jump('.clinic', 0.72)
    await waitForChoice('Brand')
    check((await p.locator('.clinic-choices [aria-pressed=true]').innerText()) === 'Brand', 'scroll to brand')
    await p.locator('.clinic-choices button').nth(2).click()
    await p.waitForFunction(
      () => document.querySelector('.clinic-choices [aria-pressed=true]').textContent === 'Technology',
    )
    check(
      (await p.locator('.study-preview').getAttribute('href')).endsWith('?view=technology'),
      'patient perspective link',
    )
    await p.waitForTimeout(650)
    await p.locator('.clinic-choices button').last().click()
    await p.waitForFunction(
      () => document.querySelector('.clinic-choices [aria-pressed=true]').textContent === 'Operations',
    )
    check(
      (await p.locator('.clinic-art.show img').getAttribute('src')) === '/images/lobby.webp',
      'clinic to lobby',
    )
    await p.waitForTimeout(650)
    await jump('.portfolio')
    check((await p.locator('.mosaic .tile').count()) === 4, 'selected work')
    check(
      (await p.locator('.mosaic .tile').nth(1).getAttribute('href')) === '/work/wave-island',
      'second project link',
    )
    const goTo = async (path) => {
      const toggle = await p.locator('.toggle').isVisible()
      if (toggle) await p.locator('.toggle').click()
      const nav = toggle ? '.menu-links' : '.primary'
      await p.locator(nav + ' a[href="' + path + '"]').click()
    }
    await goTo('/about')
    await p.locator('.about-intro').waitFor()
    check(p.url() === base + '/about', 'about navigation')
    await p.locator('button[aria-label="Next business"]').click()
    check((await p.locator('.team-copy h3').innerText()) === 'Blueprint Technologies', 'business slider')
    await goTo('/work')
    await p.locator('.gallery').waitFor()
    const entry = p.locator('.work-link').nth(2)
    await entry.focus()
    if (w > 780)
      check(
        (await p.locator('.index-photo').getAttribute('href')) === '/work/wave-island',
        'keyboard project preview',
      )
    console.log('Testing cases at ' + w)
    await p.locator('.feature').click()
    await p.locator('.project-run').waitFor()
    await p.waitForTimeout(850)
    if (w > 780) {
      const left = () =>
        p
          .locator('.plate')
          .first()
          .evaluate((n) => n.getBoundingClientRect().left)
      const x = await left()
      await p.locator('.more-study').click()
      await p.waitForFunction(() => scrollY > 400)
      check((await left()) < x - 200, 'horizontal gallery')
    } else {
      check(
        await p
          .locator('.plate')
          .first()
          .evaluate((n) => n.getBoundingClientRect().right < innerWidth),
        'mobile stacked gallery',
      )
    }
    await p.locator('.return').click()
    await p.locator('.all-work .work-heading').waitFor()
    await p.locator('.work-link').nth(1).click()
    await p.locator('.study-roast-ehr').waitFor()
    await p.waitForTimeout(730)
    await p.waitForFunction(() => window.scrollY < 2)
    await p.locator('.project-preface .pill-link').click()
    await p.waitForFunction(() => document.querySelector('.study-details').getBoundingClientRect().top < 110)
    check(await p.locator('.project-data .interactive').isVisible(), 'Roast EHR patient interaction')
    await p.close()
    console.log('Tested live motion at ' + w + 'px')
  }
  check(!requests.length, 'unexpected submissions ' + requests.slice(0, 5))
  console.log(JSON.stringify({ routes: visited.size, checks, errors }, null, 2))
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
