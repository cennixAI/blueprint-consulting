import { Overture, Manifesto, Portfolio, Skyline } from './Sequence'
import React, { useRef, useState, useLayoutEffect, useEffect } from 'react'
import { gsap } from 'gsap'
import { sections, work, companies, disciplines } from './data'
import { Pic, Brand, Arrow } from './UI'
import { travel, lock, ambience, chime, reduced, useTrack } from './motion'

const pages = [{ name: 'Home', path: '/' }, ...sections, { name: 'Get in Touch', path: '/contact' }]
const clamp = (x) => Math.max(0, Math.min(1, x))

function Roll({ children }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  )
}

export function Header({ menu, setMenu, path }) {
  const header = useRef(),
    trigger = useRef(),
    meter = useRef()
  const [audio, sound] = useState(false)
  const project = path.startsWith('/work/')
  useLayoutEffect(() => {
    const node = header.current
    const zones = [...document.querySelectorAll('[data-ink]')]
    const curtain = document.querySelector('.overture')
    let timer
    function update() {
      let dark = zones.some((z) => {
        const box = z.getBoundingClientRect()
        return box.top < 64 && box.bottom > 64
      })
      if (curtain && !reduced.matches) {
        const { top, bottom, height } = curtain.getBoundingClientRect()
        dark ||= -top > (height - innerHeight) * 0.67 && bottom > 64
      }
      node.classList.toggle('paper-nav', !dark && curtain?.getBoundingClientRect().bottom < 64)
      node.classList.toggle('dark-nav', dark)
      meter.current.style.setProperty(
        '--pos',
        clamp(window.scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)),
      )
      node.classList.toggle('past', scrollY > 82)
      node.classList.add('moving')
      clearTimeout(timer)
      timer = setTimeout(() => node.classList.remove('moving'), 800)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [path])
  useLayoutEffect(() => {
    if (!menu) return
    const desktop = matchMedia('(min-width:781px)')
    const closeOnResize = () => {
      if (desktop.matches && path !== '/') setMenu(false)
    }
    desktop.addEventListener('change', closeOnResize)
    lock(true)
    document.body.style.overflow = 'hidden'
    trigger.current.focus()
    const key = (e) => {
      if (e.key === 'Escape') {
        setMenu(false)
        trigger.current.focus()
      }
      if (e.key === 'Tab') {
        const items = [...header.current.querySelectorAll('a,button')].filter(
          (n) => n.offsetWidth > 0 && !n.classList.contains('veil'),
        )
        if (document.activeElement === items.at(-1) && !e.shiftKey) {
          e.preventDefault()
          items[0].focus()
        } else if (document.activeElement === items[0] && e.shiftKey) {
          e.preventDefault()
          items.at(-1).focus()
        }
      }
    }
    const ctx = gsap.context(() => {
      if (!reduced.matches)
        gsap.from('.pop a', {
          y: 21,
          opacity: 0,
          scale: 0.965,
          transformOrigin: '100% 0%',
          stagger: 0.064,
          duration: 0.36,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        })
    }, header)
    window.addEventListener('keydown', key)
    return () => {
      lock(false)
      desktop.removeEventListener('change', closeOnResize)
      document.body.style.overflow = ''
      window.removeEventListener('keydown', key)
      ctx.revert()
    }
  }, [menu])
  useEffect(() => {
    function quiet(e) {
      if (audio) ambience(!e.detail && !document.hidden)
    }
    window.addEventListener('cinema', quiet)
    document.addEventListener('visibilitychange', quiet)
    return () => {
      window.removeEventListener('cinema', quiet)
      document.removeEventListener('visibilitychange', quiet)
    }
  }, [audio])
  function toggleSound() {
    ambience(!audio)
    if (!audio) chime(494)
    sound(!audio)
  }
  return (
    <header
      ref={header}
      className={
        'topnav ' +
        (path === '/' ? 'is-home ' : '') +
        (menu ? 'expanded ' : '') +
        (project ? 'is-project' : '')
      }
    >
      {menu && (
        <button tabIndex="-1" className="veil" onClick={() => setMenu(false)} aria-label="Dismiss menu" />
      )}
      <Brand />
      <nav className="primary" aria-label="Main menu">
        {sections.map((link, i) => (
          <a key={link.path} href={link.path} aria-current={path.startsWith(link.path) ? 'page' : undefined}>
            <Roll>{['Who we are', 'Expertise', 'Work', 'Approach'][i]}</Roll>
          </a>
        ))}
      </nav>
      {project && (
        <a className="return capsule" href="/work">
          <Arrow side="back" size={16} /> Back
        </a>
      )}
      <div className="controls">
        <button
          className={'sound capsule ' + (audio ? 'playing' : '')}
          aria-pressed={audio}
          aria-label={audio ? 'Mute sound' : 'Enable sound'}
          onClick={toggleSound}
        >
          <span className="equalizer" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
        </button>
        <a className="mail capsule" href="/contact">
          <Roll>Get in touch</Roll>
          <Arrow side="up" size={18} />
        </a>
        <button
          className="toggle capsule"
          ref={trigger}
          onClick={() => {
            chime(288)
            setMenu(!menu)
          }}
          aria-expanded={menu}
          aria-label={menu ? 'Close menu' : 'Menu'}
          aria-controls="navigation"
        >
          <span className="menu-label">{menu ? 'Close' : 'Menu'}</span>
          <i />
          <i />
        </button>
      </div>
      {menu && (
        <aside className="pop" id="navigation" data-lenis-prevent="">
          <nav className="menu-links" aria-label="Main menu">
            {pages.slice(0, -1).map((s) => (
              <a
                key={s.path}
                href={s.path}
                aria-current={s.path === path ? 'page' : undefined}
                onPointerEnter={() => chime(380)}
              >
                <Roll>{s.name}</Roll>
                <i />
              </a>
            ))}
          </nav>
          <a href="/contact" className="pop-contact">
            Start a conversation <Arrow side="up" />
          </a>
          <a href="/work/alphaboost" className="jump">
            <Pic id="lobby" />
            Explore AlphaBoost <Arrow />
          </a>
        </aside>
      )}
      <div className="progress" ref={meter}>
        <i />
      </div>
    </header>
  )
}

function Cinema({ close }) {
  const dialog = useRef(),
    film = useRef()
  useLayoutEffect(() => {
    const el = dialog.current
    el.showModal()
    lock(true)
    document.body.style.overflow = 'hidden'
    window.dispatchEvent(new CustomEvent('cinema', { detail: true }))
    film.current.play().catch(() => {})
    return () => {
      el.close()
      lock(false)
      document.body.style.overflow = ''
      window.dispatchEvent(new CustomEvent('cinema', { detail: false }))
    }
  }, [])
  return (
    <dialog
      className="player"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      aria-label="Blueprint Consulting reel"
    >
      <button autoFocus className="capsule" onClick={close}>
        Close ×
      </button>
      <video
        controls
        playsInline
        ref={film}
        aria-label="Illustrations of Strategy, Finance, Technology, Brand and Operations with instrumental music"
        src="/media/blueprint.mp4"
        onEnded={close}
      />
    </dialog>
  )
}

const clinicCopy = [
  'What would it take to open a second AlphaBoost clinic? Start with the patients a new location could reach and the staff they would need.',
  'Choose the visits a membership includes. The time each visit takes and the cost of care both shape the price.',
  'When a member books a visit, the patient portal should show what their plan covers and what to prepare before check-in.',
  'Carry the same language from the booking screen to the front desk and the package a patient takes home.',
  'Walk through a visit with the team. Who checks the booking, prepares the room and updates inventory after checkout?',
]
const pinnedClinic = () =>
  !reduced.matches &&
  matchMedia(
    '(min-width:781px) and (min-height:681px), (min-width:370px) and (max-width:780px) and (min-height:780px)',
  ).matches
function Clinic({ frozen }) {
  const wrap = useRef(),
    host = useRef(),
    plates = useRef()
  const [index, select] = useState(0)
  const [mode, setMode] = useState('auto')
  const [ready, loaded] = useState(false)
  const d = disciplines[index]
  const plan = ready && (mode === 'plan' || (mode === 'auto' && index === 0))
  useTrack(wrap, (el, p, y, h) => {
    const pin = pinnedClinic()
    if (pin) select(Math.min(4, Math.floor(5 * p)))
    const drift = pin ? p * 5 - Math.min(4, Math.floor(5 * p)) : 0.5
    el.style.setProperty('--drift', drift)
    el.style.setProperty('--entry', reduced.matches ? 1 : clamp(1 - y / h))
    plates.current?.scroll(pin ? p : 0)
  })
  function choose(i) {
    const node = wrap.current
    if (pinnedClinic()) {
      travel(
        window.scrollY +
          node.getBoundingClientRect().top +
          ((node.offsetHeight - innerHeight) * (i + 0.5)) / 5,
      )
    } else select(i)
  }
  useEffect(() => {
    const node = host.current
    let stopped = false
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || reduced.matches) return
        io.disconnect()
        import('./plates')
          .then(({ mountPlates }) => {
            if (stopped) return
            plates.current = mountPlates(node, (i) => {
              setMode('plan')
              choose(i)
            })
            loaded(true)
          })
          .catch(() => {
            if (!stopped) loaded(false)
          })
      },
      { rootMargin: '85% 0px' },
    )
    io.observe(node)
    return () => {
      stopped = true
      io.disconnect()
      plates.current?.dispose()
      plates.current = null
    }
  }, [])
  useEffect(() => {
    plates.current?.pause(frozen || !plan || reduced.matches)
    if (plan) plates.current?.select(index)
  }, [frozen, index, plan])
  function turn(e) {
    const delta = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1, Enter: 1, ' ': 1 }[e.key]
    if (!delta) return
    e.preventDefault()
    setMode('plan')
    choose((index + delta + 5) % 5)
  }
  const url = '/work/alphaboost?view=' + d.slug
  return (
    <section className="clinic" ref={wrap} tabIndex={-1} aria-label="Five AlphaBoost decisions">
      <div className="clinic-sticky">
        <div className="clinic-copy">
          <h2 data-reveal="">
            One clinic.
            <br />
            Five decisions.
          </h2>
          <p className="decision">
            <span key={d.slug}>{clinicCopy[index]}</span>
          </p>
          <div className="clinic-choices" data-reveal="" role="group" aria-label="Clinic decisions">
            {disciplines.map((item, i) => (
              <button key={item.slug} onClick={() => choose(i)} aria-pressed={i === index}>
                {item.name}
                <Arrow />
              </button>
            ))}
          </div>
        </div>
        <div className={'study-media ' + (plan ? 'show-plan' : '')}>
          <div className="preview-frame">
            <a
              className="concept"
              aria-label={'Open ' + d.name + ' study'}
              tabIndex={plan ? -1 : 0}
              aria-hidden={plan}
              href={url}
            >
              {disciplines.map((item, i) => (
                <div
                  aria-hidden={index !== i}
                  key={item.image}
                  className={'clinic-art ' + (index === i ? 'show' : '')}
                >
                  {(item.image !== 'patient' || index === i) && <Pic id={item.image} />}
                </div>
              ))}
            </a>
            <div
              className="glass"
              ref={host}
              role="button"
              tabIndex={plan ? 0 : -1}
              aria-hidden={!plan}
              aria-label={
                'Interactive floor plan. ' +
                d.name +
                ' selected. Drag to rotate or use arrow keys to choose a layer.'
              }
              onKeyDown={turn}
            />
            {ready && (
              <button className="switch-view" onClick={() => setMode(plan ? 'image' : 'plan')}>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden="true"
                >
                  <path d="M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5" />
                </svg>
                {plan ? 'See concept' : '3D model'}
              </button>
            )}
          </div>
          <a className="study-preview" href={url}>
            <div key={d.slug} className="question" aria-live="polite">
              {d.question}
              <Arrow side="up" size={30} />
            </div>
            <span>AlphaBoost · Illustrative concept</span>
          </a>
        </div>
      </div>
    </section>
  )
}

export function Gallery({ all = false }) {
  const [index, setIndex] = useState(0)
  const current = work[index]
  return (
    <section className={'gallery ' + (all ? 'all-work' : 'featured')}>
      <div className="work-heading">
        {all ? <h1 data-rise>Our work</h1> : <h2 data-reveal="">Selected work</h2>}
        <p data-reveal="">
          Explore client work, products in development and a concept for a digital workspace. All imagery is
          illustrative.
        </p>
      </div>
      <div className="index-layout">
        <a
          href={'/work/' + current.slug}
          aria-label={'View ' + current.title}
          className="index-photo"
          data-reveal=""
        >
          <div className="index-image" key={current.image}>
            <Pic id={current.image} />
          </div>
        </a>
        <div className="work-grid">
          {work.map((item, i) => (
            <a
              key={item.slug}
              data-reveal=""
              className={'work-link ' + (!i ? 'feature ' : '') + (i === index ? 'current' : '')}
              href={'/work/' + item.slug}
              onPointerEnter={() => {
                setIndex(i)
                chime(320 + i * 70)
              }}
              onFocus={() => setIndex(i)}
            >
              <div className="mobile-preview">
                <Pic id={item.image} loading="lazy" />
              </div>
              <div>
                <h3>{item.title}</h3>
                <span>{item.status}</span>
              </div>
              <Arrow side="up" size={34} />
            </a>
          ))}
        </div>
      </div>
      {!all && (
        <a className="pill-link" href="/approach">
          How we work <Arrow />
        </a>
      )}
    </section>
  )
}
export function Home({ menu }) {
  const [film, show] = useState(false)
  const trigger = useRef()
  function play(e) {
    trigger.current = e.currentTarget
    show(true)
  }
  function close() {
    show(false)
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }))
  }
  return (
    <div className="studio">
      <Overture menu={menu} film={film} play={play} />
      <Manifesto />
      <Skyline />
      <Clinic frozen={menu || film} />
      <Portfolio />
      {film && <Cinema close={close} />}
    </div>
  )
}
export function Footer({ path }) {
  const footer = useRef()
  useTrack(
    footer,
    (el, _p, y, h) => {
      if (path !== '/') return
      const remaining = reduced.matches ? 0 : 1 - clamp((h - y) / Math.min(h, el.offsetHeight))
      el.style.setProperty('--remaining', remaining)
    },
    [path],
  )
  return (
    <footer className="closing" data-ink="" ref={footer}>
      <div className="collaborate">
        <h2 data-reveal="">
          What do you want
          <br />
          to accomplish?
        </h2>
        <a data-reveal="" className="capsule" href="/contact">
          Start a conversation <Arrow side="up" />
        </a>
      </div>
      <div className="footer-inner">
        <div>
          <a href="/" className="footer-name">
            Blueprint Consulting
          </a>
          <p>Business Consulting &amp; Execution</p>
        </div>
        <nav aria-label="Footer">
          {sections.map((s) => (
            <a key={s.path} href={s.path}>
              <Roll>{s.name}</Roll>
            </a>
          ))}
        </nav>
        <button className="to-top" aria-label="Back to top" onClick={() => travel(0)}>
          <Arrow />
        </button>
      </div>
    </footer>
  )
}

export function About() {
  const [chosen, choose] = useState(0)
  const drag = useRef()
  const cycle = (d) => choose((i) => (i + d + companies.length) % companies.length)
  return (
    <div className="story-about">
      <section className="about-intro">
        <h1 data-rise>Who we are</h1>
        <p>
          We work alongside founders and leadership teams who need help deciding what to do and building what
          comes next.
        </p>
        <div
          className="swipe"
          onPointerDown={(e) => {
            drag.current = e.clientX
          }}
          onPointerUp={(e) => {
            if (Math.abs(e.clientX - drag.current) > 48) cycle(e.clientX < drag.current ? 1 : -1)
          }}
        >
          <div className="team-frame">
            <Pic id={['planning', 'token', 'strata', 'membership', 'model'][chosen]} key={chosen} />
          </div>
          <div className="team-copy">
            <span>The businesses behind Blueprint</span>
            <h3>{companies[chosen][0]}</h3>
            <p aria-live="polite">{companies[chosen][1]}</p>
            <div>
              <button onClick={() => cycle(-1)} aria-label="Previous business">
                <Arrow side="back" />
              </button>
              <button onClick={() => cycle(1)} aria-label="Next business">
                <Arrow />
              </button>
            </div>
          </div>
        </div>
      </section>
      <section className="portal">
        <h2>Our expertise</h2>
        <div className="rail">
          {disciplines.map((d) => (
            <a href={'/expertise/' + d.slug} key={d.slug}>
              <Roll>{d.name}</Roll>
              <Arrow side="up" size={52} />
              <Pic id={d.image === 'patient' ? 'token' : d.image} />
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}

const spreads = {
  alphaboost: ['lobby', 'model', 'membership', 'packaging'],
  'roast-ehr': ['patient', 'lobby', 'model'],
  'wave-island': ['wave', 'token', 'planning'],
  token: ['token', 'membership', 'arc'],
  strata: ['strata', 'planning', 'arc'],
}
export function ProjectStage({ item, children }) {
  const box = useRef(),
    track = useRef(),
    details = useRef()
  const [distance, setDistance] = useState(0)
  const mobile = () => window.innerWidth < 781 || window.innerHeight < 545 || reduced.matches
  useLayoutEffect(() => {
    function size() {
      setDistance(mobile() ? 0 : Math.max(0, track.current.scrollWidth - innerWidth))
    }
    const io = new ResizeObserver(size)
    io.observe(track.current)
    size()
    window.addEventListener('resize', size)
    return () => {
      io.disconnect()
      window.removeEventListener('resize', size)
    }
  }, [])
  useTrack(
    box,
    (el, p, y, h) => {
      track.current.style.transform = 'translate3d(' + -distance * p + 'px,0,0)'
      const alpha = distance ? clamp(1 - p * 3) : 1
      el.style.setProperty('--visible', alpha)
      el.style.setProperty('--current', p)
    },
    [distance],
  )
  function advance() {
    if (!distance) return travel(details.current)
    const pos = window.scrollY + box.current.getBoundingClientRect().top
    if (scrollY >= pos + distance - 25) return travel(details.current)
    travel(Math.min(pos + distance, Math.max(scrollY, pos) + 0.63 * innerWidth))
  }
  useEffect(() => {
    if (!new URLSearchParams(location.search).has('view')) return
    const timer = requestAnimationFrame(() => travel(details.current, true))
    return () => cancelAnimationFrame(timer)
  }, [])
  const [first, ...media] = spreads[item.slug]
  const tags = work.indexOf(item)
  return (
    <div className={'study study-' + item.slug}>
      <section data-ink="" className="project-run" ref={box} style={{ '--travel': distance + 'px' }}>
        <div className="horizontal">
          <div ref={track} className="belt">
            <div className="project-preface">
              <h1 data-rise>{item.title}</h1>
              <div className="project-cols">
                <div>
                  <p>{item.objective}</p>
                  <p>{item.role}</p>
                </div>
                <div>
                  <span>Services</span>
                  <p>
                    {
                      [
                        'Strategy, finance, technology, brand and operations',
                        'Technology and operations',
                        'Technology and finance',
                        'Finance and technology',
                        'Product strategy and technology',
                      ][tags]
                    }
                  </p>
                  <span>Status</span>
                  <p>{item.status}</p>
                </div>
              </div>
              <button className="pill-link" onClick={() => travel(details.current)}>
                {tags ? 'Project details' : 'Explore five perspectives'}
              </button>
            </div>
            <div className="plate">
              <Pic id={first} />
            </div>
            {media.map((id, i) => (
              <React.Fragment key={id}>
                {i === 1 && <p className="scope">{item.scope}</p>}
                <div className="plate">
                  <Pic id={id} loading="lazy" />
                </div>
              </React.Fragment>
            ))}
          </div>
          <button className="more-study" onClick={advance}>
            Scroll to explore <Arrow size={18} />
          </button>
        </div>
      </section>
      <div className="study-details" ref={details}>
        {children || (
          <section className="page project-data">
            <h2>{item.title}</h2>
            <div>
              <p className="lead">{item.scope}</p>
              <p>{item.state}</p>
              <p className="note">Illustrative concept</p>
            </div>
            {item.image === 'patient' && (
              <div className="picture">
                <Pic id="patient" interactive />
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}
