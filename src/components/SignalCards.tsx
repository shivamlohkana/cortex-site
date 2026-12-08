import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { item, stagger } from '../lib/motion'

/** A value that drifts within a range, like a live readout. */
function useReadout(base: number, spread: number, ms: number) {
  const reduce = useReducedMotion()
  const [v, setV] = useState(base)
  useEffect(() => {
    if (reduce) return
    const id = setInterval(() => {
      setV(Math.round(base + (Math.random() * 2 - 1) * spread))
    }, ms)
    return () => clearInterval(id)
  }, [base, spread, ms, reduce])
  return v
}

const AMPS = [0.55, 0.8, 1]

/** Smooth wave path for the signal-state chart. */
function wavePath(amp: number, phase: number, w = 280, h = 80) {
  const pts: string[] = []
  for (let i = 0; i <= 56; i++) {
    const x = (i / 56) * w
    const env = Math.exp(-Math.pow((x - w / 2) / (w / 4.2), 2))
    const y = h - 8 - env * (h - 24) * amp - Math.sin(i / 3 + phase) * 2 * env
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
  }
  return pts.join(' ')
}

function SignalState() {
  const reduce = useReducedMotion()
  const pathsRef = useRef<(SVGPathElement | null)[]>([])
  // Write the path data straight to the DOM (~30fps) instead of re-rendering React every frame.
  useEffect(() => {
    if (reduce) return
    let raf = 0
    let lastT = 0
    const loop = (t: number) => {
      if (t - lastT > 33) {
        lastT = t
        AMPS.forEach((a, i) => pathsRef.current[i]?.setAttribute('d', wavePath(a, t / 700 + i * 0.8)))
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [reduce])

  return (
    <motion.article variants={item} className="glass rounded-3xl p-4">
      <header className="flex items-center gap-2">
        <span className="grid size-6 place-items-center rounded-lg border border-bone/20">
          <span className="size-2 rounded-full bg-bone" />
        </span>
        <h3 className="text-[17px] font-medium">Signal State</h3>
        <span className="type-eyebrow ml-auto text-bone/60">Live</span>
      </header>
      <div className="relative mt-4 overflow-hidden rounded-2xl border border-bone/10 bg-ember-950/20 p-2">
        <svg viewBox="0 0 280 80" className="h-20 w-full" aria-hidden>
          {AMPS.map((a, i) => (
            <path
              key={a}
              ref={(el) => {
                pathsRef.current[i] = el
              }}
              d={wavePath(a, i * 0.8)}
              fill="none"
              stroke="rgb(255 244 236)"
              strokeOpacity={0.25 + i * 0.25}
              strokeWidth={i === 2 ? 1.5 : 1}
            />
          ))}
        </svg>
        <span className="absolute left-1/2 top-2 -translate-x-1/2 rounded-full border border-bone/25 bg-bone/15 flex h-6 items-center px-2 text-[11px] font-medium">
          Coherent
        </span>
      </div>
    </motion.article>
  )
}

function InferenceLoad() {
  const layer = useReadout(82, 4, 1400)
  const synced = useReadout(90, 2, 2100)
  const reduce = useReducedMotion()
  const bars = [0.4, 0.7, 0.55, 0.9, 0.65, 0.8, 0.5, 0.95]

  return (
    <motion.article variants={item} className="glass rounded-3xl p-4">
      <header className="flex items-start gap-4">
        <h3 className="text-[17px] font-medium leading-tight">
          Inference Load
          <br />
          Analysis
        </h3>
        <svg viewBox="0 0 16 16" className="ml-auto size-4 text-bone/80" aria-hidden>
          <path d="M4 12 12 4M6 4h6v6" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </header>
      <p className="mt-2 text-[13px] leading-snug text-bone/75">
        Watch where the model spends its effort, layer by layer, as each request moves through.
      </p>
      <div className="mt-4 grid grid-cols-[auto_1fr] items-end gap-4 rounded-2xl border border-bone/10 bg-ember-950/20 p-4">
        <div>
          <p className="type-eyebrow text-bone/60">Layer 07</p>
          <p className="type-display mt-2 text-[28px] font-semibold tabular-nums">{layer}%</p>
        </div>
        <div className="flex h-16 items-end justify-end gap-2" aria-hidden>
          {bars.map((b, i) => (
            <motion.span
              key={i}
              className="w-1.5 origin-bottom rounded-full bg-bone/70"
              style={{ height: '100%' }}
              initial={{ scaleY: 0 }}
              animate={
                reduce
                  ? { scaleY: b }
                  : { scaleY: [b, Math.max(0.15, b - 0.35), b] }
              }
              transition={
                reduce
                  ? { duration: 0 }
                  : { duration: 1.6 + (i % 4) * 0.3, repeat: Infinity, ease: 'easeInOut', delay: i * 0.08 }
              }
            />
          ))}
        </div>
        <p className="col-span-2 flex items-baseline justify-between border-t border-bone/10 pt-2 text-[13px] text-bone/75">
          Synced telemetry
          <span className="type-display text-[22px] font-semibold text-bone tabular-nums">{synced}%</span>
        </p>
      </div>
    </motion.article>
  )
}

export default function SignalCards() {
  return (
    <motion.aside
      className="flex w-[320px] flex-col gap-4"
      variants={stagger(0.5, 0.12)}
      initial="hidden"
      animate="show"
      aria-label="Live model diagnostics"
    >
      <SignalState />
      <InferenceLoad />
    </motion.aside>
  )
}
