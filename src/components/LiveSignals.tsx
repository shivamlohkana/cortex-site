import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { inView, item } from '../lib/motion'

type Signal = { label: string; value: string; unit: string; seed: number }

const SIGNALS: Signal[] = [
  { label: 'Attention', value: '78', unit: '%', seed: 1 },
  { label: 'Memory', value: '64', unit: '%', seed: 2 },
  { label: 'Latency', value: '18', unit: 'ms', seed: 3 },
  { label: 'Drift', value: '0.8', unit: 'σ', seed: 4 },
  { label: 'Confidence', value: '90', unit: '%', seed: 5 },
  { label: 'Entropy', value: '8.4', unit: 'bits', seed: 6 },
  { label: 'Recall', value: '92', unit: '%', seed: 7 },
  { label: 'Throughput', value: '1.2', unit: 'k tok/s', seed: 8 },
  { label: 'Safety', value: '99', unit: '%', seed: 9 },
  { label: 'Load', value: '54', unit: '%', seed: 10 },
]

/** Deterministic little sparkline per card. */
function spark(seed: number) {
  const pts: string[] = []
  for (let i = 0; i <= 16; i++) {
    const y = 14 + Math.sin(i * 0.9 + seed) * 6 + Math.sin(i * 2.3 + seed * 1.7) * 3
    pts.push(`${i === 0 ? 'M' : 'L'}${(i * 7.5).toFixed(1)},${y.toFixed(1)}`)
  }
  return pts.join(' ')
}

function OrbitCard({ s, i, progress, reduce }: { s: Signal; i: number; progress: MotionValue<number>; reduce: boolean }) {
  const base = (i / SIGNALS.length) * Math.PI * 2
  // Angle advances with scroll: each card takes a turn at the front of the orbit.
  const angle = useTransform(progress, (p) => base + (reduce ? 0 : p * Math.PI * 2))
  const rx = () => Math.min(560, window.innerWidth * 0.4)
  const ry = () => Math.min(260, window.innerHeight * 0.3)

  const x = useTransform(angle, (a) => Math.sin(a) * rx())
  const y = useTransform(angle, (a) => -Math.cos(a) * ry() * 0.55 + Math.sin(a * 2) * 16)
  const depth = useTransform(angle, (a) => (Math.cos(a) + 1) / 2) // 1 = front
  const scale = useTransform(depth, (d) => (window.innerWidth < 768 ? 0.55 + d * 0.3 : 0.72 + d * 0.38))
  const opacity = useTransform(depth, (d) => 0.12 + d * d * 0.88)
  const zIndex = useTransform(depth, (d) => Math.round(d * 100))

  return (
    <motion.div style={{ x, y, scale, opacity, zIndex }} className="absolute left-1/2 top-[42%] size-0">
    <article className="w-[160px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-bone/25 bg-ember-800/70 p-4 shadow-[0_24px_40px_rgb(28_4_2/0.35)]">
      <p className="type-eyebrow flex items-center gap-2 text-bone/70">
        <span className="size-2 rounded-full bg-ember-300" aria-hidden />
        {s.label}
      </p>
      <p className="type-display mt-2 text-[32px] font-semibold tabular-nums">
        {s.value}
        <span className="ml-2 text-[13px] font-medium tracking-normal text-bone/60">{s.unit}</span>
      </p>
      <svg viewBox="0 0 120 28" className="mt-2 h-6 w-full" aria-hidden>
        <path d={spark(s.seed)} fill="none" stroke="#fff4ec" strokeOpacity="0.7" strokeWidth="1.25" />
      </svg>
    </article>
    </motion.div>
  )
}

export default function LiveSignals() {
  const ref = useRef<HTMLElement>(null)
  const reduce = !!useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  return (
    <section id="signals" ref={ref} className="relative z-10 h-[300vh]" aria-labelledby="signals-title">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute inset-0">
          {SIGNALS.map((s, i) => (
            <OrbitCard key={s.label} s={s} i={i} progress={scrollYProgress} reduce={reduce} />
          ))}
        </div>

        <motion.div {...inView(0, 0.1)} className="absolute inset-x-0 bottom-24 z-[200] mx-auto max-w-[560px] px-6 text-center">
          <motion.p variants={item} className="type-eyebrow flex items-center justify-center gap-2 text-bone/75">
            <span className="size-2 animate-pulse rounded-full bg-ember-500" aria-hidden />
            Live signals
          </motion.p>
          <motion.h2
            id="signals-title"
            variants={item}
            className="type-display mt-4 text-[clamp(32px,4.5vw,56px)] font-extrabold uppercase"
          >
            Everything the model is saying, at once
          </motion.h2>
          <motion.p variants={item} className="mt-4 text-[15px] leading-[1.45] text-bone/75">
            Ten streams orbiting a single mind. Keep scrolling to bring each one to the front.
          </motion.p>
        </motion.div>
      </div>
    </section>
  )
}
