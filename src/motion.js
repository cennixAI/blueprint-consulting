import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { useLayoutEffect } from 'react'

export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
let scroll
export function travel(target, instant = false) {
  if (instant) {
    const y = typeof target === 'number' ? target : window.scrollY + target.getBoundingClientRect().top
    window.scrollTo({ top: y, left: 0, behavior: 'instant' })
    scroll?.reset()
    scroll?.resize()
    return
  }
  if (scroll) scroll.scrollTo(target, { immediate: instant, force: true })
  else if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'instant' })
  else target?.scrollIntoView({ block: 'start', behavior: 'instant' })
}
export function lock(toggle) {
  if (toggle) scroll?.stop()
  else scroll?.start()
}
export function useMotion() {
  useLayoutEffect(() => {
    function start() {
      scroll?.destroy()
      scroll = reduced.matches
        ? null
        : new Lenis({
            autoRaf: true,
            lerp: 0.11,
            smoothWheel: true,
            overscroll: false,
            allowNestedScroll: true,
            prevent: (n) => n.closest?.('textarea,dialog,.pop'),
          })
    }
    start()
    reduced.addEventListener('change', start)
    return () => {
      scroll?.destroy()
      reduced.removeEventListener('change', start)
    }
  }, [])
}
export function useTrack(ref, update, deps = []) {
  useLayoutEffect(() => {
    const node = ref.current
    let frame = 0
    function draw() {
      frame = 0
      const { top, height } = node.getBoundingClientRect()
      const vh = window.innerHeight
      update(node, Math.max(0, Math.min(1, -top / Math.max(1, height - vh))), top, vh)
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const observer = new ResizeObserver(request)
    observer.observe(node)
    reduced.addEventListener('change', request)
    draw()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      observer.disconnect()
      reduced.removeEventListener('change', request)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      cancelAnimationFrame(frame)
    }
  }, deps)
}
let context,
  level,
  on = false
function init() {
  if (!context) {
    context = new AudioContext()
    level = context.createGain()
    level.gain.value = 0
    level.connect(context.destination)
    for (const [f, amount] of [
      [82.407, 0.064],
      [123.47, 0.036],
      [164.91, 0.032],
      [247.28, 0.015],
      [329.64, 0.014],
    ]) {
      const voice = context.createOscillator(),
        gain = context.createGain(),
        lfo = context.createOscillator(),
        depth = context.createGain()
      voice.frequency.value = f
      gain.gain.value = amount * 0.6
      depth.gain.value = amount * 0.4
      lfo.frequency.value = f / 1750
      lfo.connect(depth)
      depth.connect(gain.gain)
      voice.connect(gain)
      gain.connect(level)
      lfo.start()
      voice.start()
    }
  }
  context.resume().catch(() => {})
}
export function ambience(value) {
  on = value
  if (value) init()
  if (context) level.gain.setTargetAtTime(value ? 0.8 : 0, context.currentTime, 0.08)
}
export function chime(freq = 415) {
  if (!on || !context) return
  const wave = context.createOscillator(),
    env = context.createGain()
  const t = context.currentTime
  wave.frequency.value = freq
  wave.frequency.exponentialRampToValueAtTime(freq * 0.75, t + 0.18)
  env.gain.setValueAtTime(0.001, t)
  env.gain.exponentialRampToValueAtTime(0.09, t + 0.012)
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.34)
  wave.connect(env)
  env.connect(level)
  wave.start()
  wave.stop(t + 0.35)
}
