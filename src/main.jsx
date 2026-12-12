import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { gsap } from 'gsap'
import { sections, disciplines, work, stages } from './data'
import { Header, Home, About, Footer, Gallery, ProjectStage } from './Experience'
import { Pic, Invite, Arrow } from './UI'
import { useMotion, travel } from './motion'
import './style.css'
import './experience.css'
import './sequence.css'

const motionPref = window.matchMedia('(prefers-reduced-motion: reduce)')
const pageNames = Object.fromEntries([
  ...sections.map((s) => [s.path, s.name]),
  ...work.map((w) => ['/work/' + w.slug, w.title]),
  ...disciplines.map((d) => ['/expertise/' + d.slug, d.name]),
  ['/contact', 'Get in Touch'],
  ['/', 'Home'],
])
function Expertise() {
  const [sel, choose] = useState(disciplines[0])
  return (
    <section className="page directory">
      <h1 data-rise className="section-name">
        Our Expertise
      </h1>
      <div className="directory-body">
        <div className="directory-links">
          {disciplines.map((d) => (
            <a
              key={d.slug}
              href={'/expertise/' + d.slug}
              className={d === sel ? 'active' : ''}
              onPointerEnter={() => choose(d)}
              onFocus={() => choose(d)}
              data-rise
            >
              {d.name}
              <Arrow side="up" size={42} />
            </a>
          ))}
        </div>
        <a
          href={'/expertise/' + sel.slug}
          className="discipline-art"
          data-rise
          aria-label={'Explore ' + sel.name}
        >
          <div key={sel.slug} className="art-reveal">
            <div className="picture">
              <Pic id={sel.image} />
            </div>
            <p>{sel.line}</p>
          </div>
        </a>
      </div>
    </section>
  )
}

function Back({ href, children }) {
  return (
    <a href={href} className="back" data-rise>
      <Arrow side="back" size={19} />
      {children}
    </a>
  )
}
function Detail({ d }) {
  const related = work.filter((w) => w.slug === 'alphaboost' || d.related.includes(w.slug))
  return (
    <section className="page detail">
      <Back href="/expertise">Our Expertise</Back>
      <h1 data-rise>{d.name}</h1>
      <div className="two-col detail-body" data-rise>
        <figure>
          <div className="picture">
            <Pic id={d.image} interactive />
          </div>
          <figcaption>AlphaBoost · Illustrative concept</figcaption>
        </figure>
        <div>
          <p className="lead">{d.line}</p>
          <ul className="capabilities">
            {d.capabilities.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <Invite href={'/work/alphaboost?view=' + d.slug} label={d.title + ' at AlphaBoost'} />
        </div>
      </div>
      <div className="related">
        <h2>Related work</h2>
        {related.map((item) => (
          <a key={item.slug} href={'/work/' + item.slug}>
            {item.title} <Arrow side="up" />
          </a>
        ))}
      </div>
    </section>
  )
}
function AlphaBoost() {
  const initial = new URLSearchParams(location.search).get('view')
  const [index, setIndex] = useState(
    Math.max(
      0,
      disciplines.findIndex((d) => d.slug === initial),
    ),
  )
  const d = disciplines[index]
  const box = useRef()
  function select(i) {
    setIndex(i)
    history.replaceState(history.state, '', '/work/alphaboost?view=' + disciplines[i].slug)
    const nav = box.current.querySelector('.lenses')
    const child = nav.children[i]
    if (nav.scrollWidth > nav.clientWidth)
      nav.scrollTo({
        left: child.offsetLeft + child.offsetWidth / 2 - nav.clientWidth / 2,
        behavior: motionPref.matches ? 'instant' : 'smooth',
      })
  }
  useLayoutEffect(() => {
    if (motionPref.matches) return
    const ctx = gsap.context(() => {
      gsap.from('.lens-visual>*', { scale: 1.075, opacity: 0.55, duration: 0.8, ease: 'power3.out' })
      gsap.from('.lens-words>*', { opacity: 0, y: 20, stagger: 0.06, duration: 0.52, ease: 'power3.out' })
    }, box)
    return () => ctx.revert()
  }, [index])
  return (
    <section className="page case" ref={box}>
      <div className="case-top">
        <h2 data-rise>AlphaBoost</h2>
        <p data-rise>
          One clinic, five perspectives. Explore what a second location could mean for patients and staff.
        </p>
      </div>
      <nav className="lenses" aria-label="Clinic perspectives">
        {disciplines.map((l, i) => (
          <button key={l.slug} aria-pressed={i === index} onClick={() => select(i)}>
            {l.name}
          </button>
        ))}
      </nav>
      <div className="lens-layout">
        <figure>
          <div className="picture lens-visual" key={d.image}>
            <Pic id={d.image} interactive />
          </div>
          <figcaption>Illustrative concept · {d.title}</figcaption>
        </figure>
        <div className="lens-info">
          <div className="lens-words" key={d.slug} aria-live="polite">
            <h2>{d.question}</h2>
            <p>{d.lens}</p>
          </div>
          <div className="lens-actions">
            {index > 0 && (
              <button className="round" aria-label="Previous perspective" onClick={() => select(index - 1)}>
                <Arrow side="back" />
              </button>
            )}
            {index < 4 ? (
              <button className="invite" onClick={() => select(index + 1)}>
                {disciplines[index + 1].name}{' '}
                <span className="round">
                  <Arrow />
                </span>
              </button>
            ) : (
              <Invite href="/approach" label="How We Work" />
            )}
          </div>
        </div>
      </div>
      <div className="case-facts">
        <p>{work[0].role}</p>
        <p>{work[0].state}</p>
      </div>
    </section>
  )
}

function Approach() {
  const [current, change] = useState(0)
  const track = useRef()
  useEffect(() => {
    const nodes = [...track.current.querySelectorAll('article')]
    const update = () => {
      const i = nodes.findLastIndex((node) => node.getBoundingClientRect().top < innerHeight * 0.56)
      change(Math.max(0, i))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return (
    <section className="page approach">
      <h1 data-rise>How We Work</h1>
      <div className="intro" data-rise>
        <p>“We want to open a second clinic.”</p>
        <p>
          Follow an illustrative expansion, from the first question about location to the first week of
          visits.
        </p>
      </div>
      <div className="journey" ref={track}>
        <div className="pinned">
          <div className="picture art-reveal" key={current}>
            <Pic id={stages[current][3]} />
          </div>
          <div className="step-nav">
            {stages.map(([name], i) => (
              <button
                key={name}
                aria-pressed={current === i}
                onClick={() =>
                  track.current.querySelectorAll('article')[i].scrollIntoView({
                    block: 'center',
                    behavior: motionPref.matches ? 'instant' : 'smooth',
                  })
                }
              >
                {name}
              </button>
            ))}
          </div>
        </div>
        <div>
          {stages.map(([name, title, body, image]) => (
            <article key={name}>
              <div className="picture inline-art">
                <Pic id={image} />
              </div>
              <span>{name}</span>
              <h2>{title}</h2>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </div>
      <Invite href="/work/alphaboost" label="Explore AlphaBoost" />
    </section>
  )
}

function Contact() {
  const [fields, change] = useState({ goal: '', name: '', email: '' })
  const [review, setReview] = useState(false)
  const [copied, setCopied] = useState('')
  const box = useRef(null)
  const message = [
    'Hello Blueprint Consulting,',
    fields.goal.trim(),
    [fields.name.trim(), fields.email.trim()].filter(Boolean).join('\n'),
  ]
    .filter(Boolean)
    .join('\n\n')
  const field = (key) => ({
    name: key,
    value: fields[key],
    onChange: (e) => {
      e.target.setCustomValidity('')
      change({ ...fields, [key]: e.target.value })
    },
  })
  function submit(e) {
    e.preventDefault()
    if (!fields.goal.trim()) {
      const goal = e.currentTarget.elements.goal
      goal.setCustomValidity('Add a short description of your goal.')
      goal.reportValidity()
      return
    }
    setReview(true)
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(message)
      setCopied('Draft copied')
    } catch {
      box.current.select()
      setCopied('Text selected. Use Copy to save your draft.')
    }
  }
  useEffect(() => {
    if (review) box.current?.focus()
  }, [review])
  return (
    <section className="contact inverse" data-ink="">
      <Pic id="arc" alt="" />
      <div className="contact-grid">
        <h1 data-rise>
          What do you want <br />
          to accomplish?
        </h1>
        <div className="contact-body" data-rise>
          {review ? (
            <div className="review">
              <label htmlFor="draft">Your draft</label>
              <textarea ref={box} id="draft" readOnly value={message} />
              <div>
                <button
                  onClick={() => {
                    setReview(false)
                    setCopied('')
                  }}
                >
                  Edit draft
                </button>
                <button onClick={copy} className="invite">
                  Copy draft{' '}
                  <span className="round">
                    <Arrow side="up" />
                  </span>
                </button>
              </div>
              <p role="status">{copied || 'Draft only. Nothing has been sent.'}</p>
            </div>
          ) : (
            <form onSubmit={submit}>
              <label>
                Tell us in your own words
                <textarea
                  {...field('goal')}
                  placeholder="We want to open a second clinic…"
                  maxLength={4000}
                  required
                />
              </label>
              <label>
                Your name{' '}
                <input {...field('name')} autoComplete="name" placeholder="Optional" maxLength={160} />
              </label>
              <label>
                Email{' '}
                <input
                  {...field('email')}
                  type="email"
                  autoComplete="email"
                  placeholder="Optional"
                  maxLength={254}
                />
              </label>
              <button className="invite" type="submit">
                Review draft{' '}
                <span className="round">
                  <Arrow />
                </span>
              </button>
              <p>Draft only. You can review and copy your message here.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

function Router({ path, menu }) {
  if (path === '/') return <Home menu={menu} />
  if (path === '/about') return <About />
  if (path === '/contact') return <Contact />
  if (path === '/approach') return <Approach />
  if (path === '/expertise') return <Expertise />
  if (path === '/work') return <Gallery all />
  if (path === '/work/alphaboost')
    return (
      <ProjectStage item={work[0]}>
        <AlphaBoost />
      </ProjectStage>
    )
  const project = work.find((w) => '/work/' + w.slug === path)
  const discipline = disciplines.find((d) => '/expertise/' + d.slug === path)
  if (project) return <ProjectStage item={project} />
  if (discipline) return <Detail d={discipline} />
  return (
    <section className="page">
      <h1>Page not found</h1>
      <Invite href="/" label="Return home" />
    </section>
  )
}
history.scrollRestoration = 'manual'
function App() {
  useMotion()
  const [url, setUrl] = useState(location.href)
  const [menu, setMenu] = useState(false)
  const root = useRef()
  const path = new URL(url).pathname.replace(/\/+$/, '') || '/'
  const dark = path === '/contact'
  useEffect(() => {
    function go() {
      setMenu(false)
      setUrl(location.href)
      travel(0, true)
      root.current.focus({ preventScroll: true })
    }
    function click(e) {
      const a = e.target.closest('a')
      if (
        !a ||
        a.origin !== location.origin ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.defaultPrevented ||
        e.button !== 0
      )
        return
      e.preventDefault()
      const changed = a.href !== location.href
      if (changed) history.pushState(null, '', a.href)
      if (changed && !motionPref.matches && document.startViewTransition) {
        document.startViewTransition(() => flushSync(go))
      } else go()
    }
    document.addEventListener('click', click)
    window.addEventListener('popstate', go)
    return () => {
      document.removeEventListener('click', click)
      window.removeEventListener('popstate', go)
    }
  }, [])
  useLayoutEffect(() => {
    travel(0, true)
    document.title =
      path === '/'
        ? 'Blueprint Consulting — Business Consulting & Execution'
        : (pageNames[path] || 'Page not found') + ' — Blueprint Consulting'
    document.querySelector('meta[name=theme-color]').content = dark ? '#020305' : '#f2f3f8'
    if (motionPref.matches) return
    const ctx = gsap.context(() => {
      gsap.from('[data-rise]', {
        y: 28,
        opacity: 0,
        duration: 0.78,
        stagger: 0.048,
        ease: 'power4.out',
        clearProps: 'opacity,transform',
      })
    }, root)
    const watch = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target
            gsap.fromTo(
              el,
              { y: 48, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.88, ease: 'power3.out', clearProps: 'opacity,transform' },
            )
            watch.unobserve(el)
          }
        }),
      { rootMargin: '0px 0px 24px' },
    )
    root.current.querySelectorAll('[data-reveal]').forEach((el) => watch.observe(el))
    return () => {
      watch.disconnect()
      ctx.revert()
    }
  }, [url])
  return (
    <>
      <Header path={path} dark={dark} menu={menu} setMenu={setMenu} />
      <main ref={root} tabIndex={-1} inert={menu}>
        <Router key={url} path={path} menu={menu} />
        {!dark && <Footer key={path} path={path} />}
      </main>
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
