import { useEffect, useRef } from 'react'
import { MotionConfig, useMotionValue } from 'framer-motion'
import TurnStage from './components/TurnStage'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import SelectedWork from './components/SelectedWork'
import Marquee from './components/Marquee'
import Statement from './components/Statement'
import LiveSignals from './components/LiveSignals'
import Footer from './components/Footer'

export default function App() {
  // Shared pointer state for the fixed figure (turn + tilt) and its neural mesh.
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const activeRef = useRef(false)

  useEffect(() => {
    let idle: number | undefined
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      px.set((e.clientX / window.innerWidth) * 2 - 1)
      py.set((e.clientY / window.innerHeight) * 2 - 1)
      activeRef.current = true
      window.clearTimeout(idle)
      idle = window.setTimeout(() => {
        activeRef.current = false
      }, 2400)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.clearTimeout(idle)
    }
  }, [px, py])

  return (
    <MotionConfig reducedMotion="user">
      <TurnStage px={px} py={py} activeRef={activeRef} />
      <Navbar />
      <main className="relative">
        <Hero />
        <SelectedWork />
        <Marquee />
        <Statement />
        <LiveSignals />
      </main>
      <Footer />
    </MotionConfig>
  )
}
