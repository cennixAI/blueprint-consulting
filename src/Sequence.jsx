import React, { useRef, useState, useEffect, useLayoutEffect } from 'react'
import { Arrow, Pic } from './UI'
import { chime, travel, reduced, useTrack } from './motion'
import { work } from './data'

const clamp = (x) => Math.max(0, Math.min(1, x))
const ease = (a, b, x) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const set = (el, k, v) => el.style.setProperty('--' + k, v)
const Play = () => (
  <svg viewBox="0 0 32 32" aria-hidden="true" width="26" height="26" fill="currentColor">
    <path d="M8 5a2 2 0 0 1 3-1.7l18 11a2 2 0 0 1 0 3.4l-18 11A2 2 0 0 1 8 27z" />
  </svg>
)

const headlines = [
  ['We design', 'brands'],
  ['We build', 'software'],
  ['We launch', 'products'],
]
const headlineText = headlines.map(([verb, subject]) => verb + ' ' + subject + '.').join(' ')

function Headline({ paused }) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    if (paused || reduced.matches) return
    const timer = setInterval(() => {
      if (!document.hidden && window.scrollY < 5) setStep((n) => n + 1)
    }, 3600)
    return () => clearInterval(timer)
  }, [paused])
  const active = step % headlines.length
  return (
    <h1 className="big-title" aria-label={headlineText} data-rise>
      {headlines.map(([verb, subject], i) => {
        const current = i === active
        const leaving = i === (step - 1) % headlines.length
        return (
          <span
            key={subject}
            aria-hidden="true"
            className={'headline ' + (current ? (step ? 'current enter' : 'current') : leaving ? 'exit' : '')}
          >
            <span>
              <span>{verb}</span>
            </span>{' '}
            <span>
              <span>
                {subject}
                <span className="stop">.</span>
              </span>
            </span>
          </span>
        )
      })}
    </h1>
  )
}

export function Overture({ menu, film, play }) {
  const host = useRef(),
    stage = useRef(),
    iris = useRef(),
    teaser = useRef()
  const [still, pause] = useState(reduced.matches)
  const [fallback, setFallback] = useState(false)
  const [preview, showPreview] = useState(false)
  const shouldPlay = useRef(false)
  const hint = useRef(null)
  const frozen = menu || film || still
  const position = useRef(0),
    frozenRef = useRef(frozen)
  frozenRef.current = frozen
  useEffect(() => {
    if (iris.current || (reduced.matches && still)) return
    const el = host.current
    let off = false
    import('./iris')
      .then(({ mountIris }) => {
        if (off || iris.current) return
        iris.current = mountIris(el)
        iris.current.scroll(position.current)
        iris.current.pause(frozenRef.current)
        el.classList.add('ready')
      })
      .catch(() => {
        if (!off) setFallback(true)
      })
    return () => {
      off = true
    }
  }, [still])
  useLayoutEffect(() => {
    const reset = () => pause(reduced.matches)
    reduced.addEventListener('change', reset)
    return () => {
      reduced.removeEventListener('change', reset)
      iris.current?.dispose()
      iris.current = null
    }
  }, [])
  useEffect(() => {
    iris.current?.pause(frozen)
    const video = teaser.current
    if (preview && !frozen && !reduced.matches) video.play().catch(() => {})
    else video.pause()
    return () => video.pause()
  }, [frozen, preview])
  useEffect(() => () => clearTimeout(hint.current), [])
  function indicate(e) {
    if (e.pointerType !== 'mouse' || e.buttons || frozen || !iris.current || position.current > 0.04) return
    const h = host.current
    if (h.classList.contains('tried')) return
    const x = e.clientX - h.clientWidth * 0.5,
      y = e.clientY - h.clientHeight * 0.59
    if (Math.hypot(x, y * 1.3) > h.clientHeight * 0.365) {
      h.classList.remove('hinted')
      return
    }
    h.style.setProperty('--pointer-x', e.clientX + 'px')
    h.style.setProperty('--pointer-y', e.clientY + 'px')
    h.classList.add('hinted')
    clearTimeout(hint.current)
    hint.current = setTimeout(() => h.classList.remove('hinted'), 1300)
  }
  useTrack(
    stage,
    (el, p, y, h) => {
      const s = reduced.matches ? 0 : p
      const inRange = s > 0.12 && y + el.offsetHeight > 0
      if (inRange !== shouldPlay.current) {
        shouldPlay.current = inRange
        showPreview(inRange)
      }
      if (s === position.current && el.dataset.set) return
      el.dataset.set = 'true'
      const move = ease(0, 0.39, s),
        enter = ease(0.24, 0.79, s)
      const gone = ease(0.55, 0.78, s)
      position.current = s
      iris.current?.scroll(s)
      set(el, 'leave', move)
      set(el, 'exit', ease(0.025, 0.21, s))
      set(el, 'cover', gone)
      set(el, 'frame', enter)
      set(el, 'film', ease(0.22, 0.38, s))
      set(el, 'show', ease(0.62, 0.83, s))
      set(el, 'fade', ease(0.76, 1, s))
      el.querySelector('.front').inert = s > 0.39
      el.querySelector('.film-screen').inert = s < 0.62
      el.classList.toggle('turning', s > 0.04)
      el.classList.toggle('through', s > 0.77)
    },
    [],
  )
  function next() {
    const node = stage.current
    travel(
      reduced.matches
        ? document.querySelector('.manifesto')
        : node.offsetTop + (node.offsetHeight - innerHeight) * 0.885,
    )
  }
  const interactive = !fallback && !still
  return (
    <section className="overture" ref={stage}>
      <div className="iris-pin">
        <button className="film-screen" aria-label="Watch the full 24-second Blueprint reel" onClick={play}>
          <video
            ref={teaser}
            muted
            playsInline
            loop
            disablePictureInPicture
            preload="none"
            poster="/images/reel-cover.webp"
            src="/media/teaser.mp4"
          />
          <span className="film-title">
            <span>Play</span>
            <i>
              <Play />
            </i>
            <span>reel</span>
          </span>
          <span className="film-meta">
            <span>Blueprint Consulting</span>
            <span>00:24</span>
          </span>
        </button>
        <div className="front">
          <Headline paused={frozen || fallback || preview} />
          <div
            className="playground"
            ref={host}
            role={interactive ? 'button' : 'img'}
            tabIndex={interactive ? 0 : undefined}
            aria-label={
              interactive
                ? 'Interactive sculpture. Drag to turn or press Enter to twist.'
                : 'A twisting loop of cobalt glass sheets.'
            }
            onPointerMove={indicate}
            onPointerDown={() => {
              if (interactive) host.current.classList.add('tried')
            }}
            onPointerLeave={() => host.current.classList.remove('hinted')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                iris.current?.twist()
                chime()
              }
            }}
          >
            <span className="drag-hint" aria-hidden="true">
              Drag
            </span>
            <img alt="" src="/images/sculpture.webp" fetchPriority="high" draggable="false" />
          </div>
          <div className="credits">
            <p data-rise>
              We work with founders on everything from a company’s name to the software that runs it.
            </p>
            <button className="scroll-cue" onClick={next}>
              <Arrow side="down" size={18} />
              Scroll to explore
            </button>
            <div className="watch" data-rise>
              <button className="reel" onClick={play} aria-label="Play Blueprint reel, 24 seconds">
                <span className="thumb">
                  <img src="/images/reel-cover.webp" alt="" />
                  <i>
                    <Play />
                  </i>
                </span>
                <span>
                  Play reel<small>00:24</small>
                </span>
              </button>
              {!fallback && (
                <button
                  className="motion"
                  aria-label={still ? 'Play animation' : 'Pause animation'}
                  onClick={() => pause(!still)}
                >
                  {still ? (
                    <Play />
                  ) : (
                    <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor">
                      <path d="M4 3h4v14H4zm8 0h4v14h-4z" />
                    </svg>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Manifesto() {
  const node = useRef()
  useTrack(node, (el, p, y, h) => {
    const t = reduced.matches ? 1 : clamp((h - y) / (el.offsetHeight + h))
    set(el, 'arrive', 1 - ease(0.02, 0.44, t))
    set(el, 'depart', reduced.matches ? 0 : ease(0.69, 1, t))
    set(el, 'draw', ease(0.03, 0.71, t))
  })
  return (
    <section className="manifesto" ref={node}>
      <svg
        className="flourish"
        aria-hidden="true"
        viewBox="0 0 1440 880"
        preserveAspectRatio="none"
        fill="none"
      >
        {Array.from({ length: 5 }, (_, i) => (
          <path
            key={i}
            d={
              'M -95 ' +
              (374 + 10 * i) +
              ' C 410 ' +
              (446 + 10 * i) +
              ' 490 ' +
              (744 + 19 * i) +
              ' 269 ' +
              (759 + 14 * i) +
              ' C ' +
              (62 - i * 20) +
              ' ' +
              (774 + 15 * i) +
              ' 149 ' +
              (509 + 11 * i) +
              ' 450 ' +
              (596 + 10 * i) +
              ' S 750 1090 1040 1120'
            }
            pathLength="1"
            strokeWidth="5.5"
            stroke="currentColor"
            strokeDasharray="1"
            strokeLinecap="round"
          />
        ))}
      </svg>
      <h2>
        <span>From the first</span>
        <span>decision through</span>
        <span>rollout.</span>
      </h2>
      <div className="promise" data-reveal="">
        <p>
          We work alongside founders and leadership teams to decide what to build, bring in the right
          specialists and put the plan into practice.
        </p>
        <a className="capsule" href="/approach">
          How we work <Arrow side="up" />
        </a>
      </div>
    </section>
  )
}

function ProjectTile({ item, idx }) {
  const node = useRef()
  useTrack(node, (el, p, y, h) => {
    const t = reduced.matches ? 0.5 : clamp((h - y) / (h + el.offsetHeight))
    set(el, 'shift', t - 0.5)
    set(el, 'mask', reduced.matches ? 0 : 1 - ease(0.02, 0.32, t))
  })
  return (
    <a href={'/work/' + item.slug} className="tile" ref={node} onPointerEnter={() => chime(285 + idx * 45)}>
      <div className="tile-art">
        <div className="tile-parallax">
          <Pic id={item.image} loading="lazy" />
        </div>
      </div>
      <div className="details">
        <h3>{item.title}</h3>
        <Arrow side="up" size={35} />
      </div>
      <p>{item.status}</p>
    </a>
  )
}
export function Portfolio() {
  return (
    <section className="portfolio">
      <div className="portfolio-title" data-reveal="">
        <h2>Selected work</h2>
        <a className="capsule" href="/work">
          All projects <Arrow side="up" />
        </a>
      </div>
      <div className="mosaic">
        {[work[0], work[2], work[3], work[4]].map((item, i) => (
          <ProjectTile item={item} idx={i} key={item.slug} />
        ))}
      </div>
      <p className="note">Project imagery is illustrative.</p>
    </section>
  )
}

// Render only when scroll position or viewport changes. Native scrolling still
// carries the reader out of the scene in either direction.
export function Skyline() {
  const stage = useRef(),
    host = useRef(),
    city = useRef(),
    cursor = useRef(0)
  useEffect(() => {
    const node = host.current
    let cancelled = false
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || reduced.matches) return
        io.disconnect()
        import('./city')
          .then(({ mountCity }) => {
            if (cancelled) return
            city.current = mountCity(node)
            city.current.render(cursor.current)
            node.classList.add('ready')
          })
          .catch(() => {
            if (!cancelled) node.classList.add('still')
          })
      },
      { rootMargin: '120% 0px' },
    )
    io.observe(node)
    return () => {
      cancelled = true
      io.disconnect()
      city.current?.dispose()
      city.current = null
    }
  }, [])
  useTrack(stage, (el, p, y, h) => {
    const s = reduced.matches ? 0 : p
    const entry = reduced.matches ? 1 : ease(0.01, 0.99, 1 - y / h)
    const flight = ease(0.02, 0.99, s)
    cursor.current = flight
    city.current?.render(flight)
    set(el, 'run', flight)
    set(el, 'edge', 1 - entry)
    set(el, 'focus', ease(0.015, 0.385, s))
    set(el, 'unveil', ease(0.72, 0.95, s))
    set(el, 'shade', 1 - ease(0.04, 0.33, s))
  })
  function explore() {
    const target = document.querySelector('.clinic')
    travel(target)
    target.focus({ preventScroll: true })
  }
  return (
    <section className="skyline" data-ink="" ref={stage}>
      <div className="city-pin">
        <div className="city-art" aria-hidden="true" ref={host} />
        <h2>
          <span>Where should the</span>
          <span>next clinic open?</span>
        </h2>
        <div className="flight-end">
          <span>AlphaBoost</span>
          <p>Illustrative expansion study</p>
        </div>
        <button className="study-jump" onClick={explore}>
          Explore the decisions <Arrow side="down" size={20} />
        </button>
        <div className="flight-meter" aria-hidden="true" />
      </div>
    </section>
  )
}
