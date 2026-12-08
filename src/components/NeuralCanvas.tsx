import { useEffect, useRef } from 'react'
import { useReducedMotion, type MotionValue } from 'framer-motion'

/** A node on a unit sphere: azimuth (theta) and elevation (phi). */
type Node = { theta: number; phi: number; r: number; flash: number }
type Edge = { a: number; b: number }
type Pulse = { e: number; t: number; speed: number; dir: 1 | -1 }
type Projected = { x: number; y: number; depth: number }

const rand = (a: number, b: number) => a + Math.random() * (b - a)

/** Orbit speed in radians per second (one revolution ≈ 70s). */
const OMEGA = 0.09

/**
 * "Orbit" archetype: a sparse neural shell rotating around the figure's head.
 * Thin lines, small travelling pulses, nodes that ping when a pulse lands.
 * Nodes on the far side of the orbit dim so the mesh reads as wrapping the head.
 * The pointer adds extra turn on top of the idle orbit.
 */
export default function NeuralCanvas({ px, py }: { px: MotionValue<number>; py: MotionValue<number> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    let w = 0
    let h = 0
    let nodes: Node[] = []
    let edges: Edge[] = []
    let pulses: Pulse[] = []
    let raf = 0
    let spin = 0
    let last = performance.now()

    const project = (n: Node): Projected => {
      const cx = w * 0.5
      const cy = h * 0.32
      const rx = Math.min(w * 0.24, 400)
      const ry = Math.min(h * 0.3, 320)
      const theta = n.theta + spin + px.get() * 0.5
      const tilt = py.get() * 0.15
      const phi = n.phi + tilt
      const cosP = Math.cos(phi)
      return {
        x: cx + rx * n.r * cosP * Math.sin(theta),
        y: cy + ry * n.r * Math.sin(phi),
        depth: (cosP * Math.cos(theta) + 1) / 2, // 0 = far side, 1 = facing viewer
      }
    }

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = w < 768 ? 40 : 64
      nodes = Array.from({ length: count }, () => ({
        theta: rand(0, Math.PI * 2),
        phi: Math.asin(rand(-0.85, 0.85)),
        r: rand(0.9, 1.15),
        flash: 0,
      }))

      // Connect each node to its nearest neighbours on the sphere (3D distance).
      const p3 = nodes.map((n) => [Math.cos(n.phi) * Math.sin(n.theta), Math.sin(n.phi), Math.cos(n.phi) * Math.cos(n.theta)])
      edges = []
      nodes.forEach((_, i) => {
        p3.map((q, j) => ({ j, d: Math.hypot(q[0] - p3[i][0], q[1] - p3[i][1], q[2] - p3[i][2]) }))
          .filter((o) => o.j > i && o.d < 0.62)
          .sort((a, b) => a.d - b.d)
          .slice(0, 3)
          .forEach((o) => edges.push({ a: i, b: o.j }))
      })
      pulses = []
    }

    const spawn = () => {
      if (!edges.length) return
      pulses.push({
        e: Math.floor(Math.random() * edges.length),
        t: 0,
        speed: rand(0.006, 0.016),
        dir: Math.random() > 0.5 ? 1 : -1,
      })
    }

    const draw = (animate: boolean) => {
      const now = performance.now()
      if (animate) spin += (Math.min(64, now - last) / 1000) * OMEGA
      last = now

      ctx.clearRect(0, 0, w, h)
      const P = nodes.map(project)

      ctx.lineWidth = 1
      for (const e of edges) {
        const a = P[e.a]
        const b = P[e.b]
        const d = (a.depth + b.depth) / 2
        ctx.strokeStyle = `rgba(255, 214, 196, ${0.02 + d * 0.12})`
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }

      if (animate) {
        if (pulses.length < 18 && Math.random() < 0.18) spawn()
        pulses = pulses.filter((p) => {
          p.t += p.speed
          if (p.t >= 1) {
            const e = edges[p.e]
            nodes[p.dir === 1 ? e.b : e.a].flash = 1
            return false
          }
          return true
        })
      }

      for (const p of pulses) {
        const e = edges[p.e]
        const A = P[p.dir === 1 ? e.a : e.b]
        const B = P[p.dir === 1 ? e.b : e.a]
        const d = (A.depth + B.depth) / 2
        const t0 = Math.max(0, p.t - 0.18)
        const x0 = A.x + (B.x - A.x) * t0
        const y0 = A.y + (B.y - A.y) * t0
        const x1 = A.x + (B.x - A.x) * p.t
        const y1 = A.y + (B.y - A.y) * p.t
        const grad = ctx.createLinearGradient(x0, y0, x1, y1)
        grad.addColorStop(0, 'rgba(255, 190, 150, 0)')
        grad.addColorStop(1, `rgba(255, 236, 222, ${0.25 + d * 0.7})`)
        ctx.strokeStyle = grad
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(x0, y0)
        ctx.lineTo(x1, y1)
        ctx.stroke()
      }

      ctx.lineWidth = 1
      nodes.forEach((n, i) => {
        const { x, y, depth } = P[i]
        ctx.fillStyle = `rgba(255, 240, 230, ${0.12 + depth * 0.5 + n.flash * 0.4})`
        ctx.beginPath()
        ctx.arc(x, y, 0.8 + depth * 1.2 + n.flash * 1.5, 0, Math.PI * 2)
        ctx.fill()
        if (n.flash > 0.05) {
          ctx.strokeStyle = `rgba(255, 220, 200, ${n.flash * 0.5 * (0.3 + depth * 0.7)})`
          ctx.beginPath()
          ctx.arc(x, y, 4 + (1 - n.flash) * 16, 0, Math.PI * 2)
          ctx.stroke()
        }
        if (animate) n.flash *= 0.94
      })
    }

    const loop = () => {
      draw(true)
      raf = requestAnimationFrame(loop)
    }

    build()
    const ro = new ResizeObserver(() => {
      build()
      if (reduce) draw(false)
    })
    ro.observe(canvas)
    if (reduce) draw(false)
    else raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [px, py, reduce])

  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" />
}
