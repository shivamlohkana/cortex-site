import { useEffect, useRef, useState } from 'react'
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import NeuralCanvas from './NeuralCanvas'
import { EASE } from '../lib/motion'

const FRAME_COUNT = 21
const frameUrl = (i: number) => `${import.meta.env.BASE_URL}turn/${String(i + 1).padStart(2, '0')}.webp`

type Props = {
  /** Normalised pointer position, -1..1 */
  px: MotionValue<number>
  py: MotionValue<number>
  /** True while the pointer has moved recently; otherwise the turn drifts on its own */
  activeRef: React.RefObject<boolean>
}

/** Draw an image into the canvas with object-fit: cover and a focal point. */
function drawCover(ctx: CanvasRenderingContext2D, img: ImageBitmap, w: number, h: number, fx: number, fy: number) {
  const s = Math.max(w / img.width, h / img.height)
  const dw = img.width * s
  const dh = img.height * s
  ctx.drawImage(img, (w - dw) * fx, (h - dh) * fy, dw, dh)
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/**
 * Fixed, full-page figure that sits behind every section.
 * The 21 frames of the head turning are pre-decoded bitmaps drawn to a canvas
 * (crossfading between neighbours), so scrubbing is instant.
 * Turn source: idle drift / pointer in the hero, scroll position below it.
 */
export default function TurnStage({ px, py, activeRef }: Props) {
  const reduce = useReducedMotion()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  const sx = useSpring(px, { stiffness: 60, damping: 20, mass: 0.6 })
  const sy = useSpring(py, { stiffness: 60, damping: 20, mass: 0.6 })
  const rotateY = useTransform(sx, [-1, 1], [-4, 4])
  const rotateX = useTransform(sy, [-1, 1], [3, -3])
  const tx = useTransform(sx, [-1, 1], [16, -16])

  // Below the hero: dim the figure, fade the hero-only scrim, quiet the mesh.
  const { scrollY } = useScroll()
  const vh = () => (typeof window === 'undefined' ? 800 : window.innerHeight)
  const heroScrim = useTransform(scrollY, (v) => 1 - clamp01(v / (vh() * 0.8)))
  const dim = useTransform(scrollY, (v) => clamp01(v / (vh() * 0.8)) * 0.4)
  const meshOpacity = useTransform(scrollY, (v) => 1 - clamp01(v / vh()) * 0.6)

  useEffect(() => {
    if (reduce) return
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d', { alpha: false })!
    let frames: ImageBitmap[] = []
    let raf = 0
    let cancelled = false
    let current = 0.5
    let phase = 0
    let last = performance.now()
    let drawn = -1
    let w = 0
    let h = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.imageSmoothingQuality = 'high'
      drawn = -1
    }

    const render = (pos: number) => {
      const f = pos * (FRAME_COUNT - 1)
      const i = Math.floor(f)
      const frac = f - i
      const fx = w < 768 ? 0.64 : 0.5
      ctx.globalAlpha = 1
      drawCover(ctx, frames[i], w, h, fx, 0.2)
      if (frac > 0.01 && frames[i + 1]) {
        ctx.globalAlpha = frac
        drawCover(ctx, frames[i + 1], w, h, fx, 0.2)
      }
    }

    const tick = (now: number) => {
      const dt = Math.min(64, now - last) / 1000
      last = now

      // Hero behaviour: pointer left -> right turns the head front -> profile, else idle drift.
      let heroTarget: number
      if (activeRef.current) {
        heroTarget = (px.get() + 1) / 2
        phase = Math.asin(Math.max(-1, Math.min(1, current * 2 - 1)))
      } else {
        phase += dt * 0.45
        heroTarget = 0.5 + 0.5 * Math.sin(phase)
      }
      // Below the hero: scroll turns the head back and forth, pointer nudges it.
      const p = window.scrollY / window.innerHeight
      const scrollTarget = 0.5 - 0.5 * Math.cos(p * Math.PI * 0.75) + (activeRef.current ? px.get() * 0.12 : 0)
      const k = clamp01(p * 1.5)
      const target = clamp01(heroTarget * (1 - k) + scrollTarget * k)

      current += (target - current) * 0.08
      const q = Math.round(current * 400) / 400
      if (q !== drawn) {
        render(q)
        drawn = q
      }
      raf = requestAnimationFrame(tick)
    }

    Promise.all(
      Array.from({ length: FRAME_COUNT }, (_, i) =>
        fetch(frameUrl(i))
          .then((r) => r.blob())
          .then((b) => createImageBitmap(b)),
      ),
    ).then((bitmaps) => {
      if (cancelled) return bitmaps.forEach((b) => b.close())
      frames = bitmaps
      resize()
      setReady(true)
      raf = requestAnimationFrame(tick)
    })

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      frames.forEach((b) => b.close())
    }
  }, [reduce, px, activeRef])

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" style={{ perspective: 1400 }} aria-hidden>
      <motion.div
        className="absolute -inset-10 will-change-transform"
        style={reduce ? undefined : { rotateX, rotateY, x: tx }}
        initial={reduce ? false : { opacity: 0, scale: 1.08 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.8, ease: EASE }}
      >
        <img
          src={`${import.meta.env.BASE_URL}turn-poster.jpg`}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-[64%_20%] md:object-[50%_20%]"
        />
        {!reduce && (
          <canvas
            ref={canvasRef}
            className="absolute inset-0 h-full w-full transition-opacity duration-500"
            style={{ opacity: ready ? 1 : 0 }}
          />
        )}
        <motion.div className="absolute inset-0" style={{ opacity: meshOpacity }}>
          <NeuralCanvas px={sx} py={sy} />
        </motion.div>
      </motion.div>

      {/* Scrims keep type legible over the figure. Warm tones only. */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_30%,transparent_40%,rgb(28_4_2/0.7)_100%)]" />
      <motion.div
        className="absolute inset-y-0 left-0 w-3/5 bg-gradient-to-r from-ember-950/80 via-ember-950/35 to-transparent"
        style={{ opacity: heroScrim }}
      />
      <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ember-950/85 to-transparent" />
      <motion.div className="absolute inset-0 bg-ember-950" style={{ opacity: dim }} />
      <div className="grain absolute inset-0" />
    </div>
  )
}
