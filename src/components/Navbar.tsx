import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import ContactPanel from './ContactPanel'
import { EASE, item, stagger } from '../lib/motion'

const spring = { type: 'spring', stiffness: 400, damping: 24 } as const

function Logo() {
  return (
    <a href="#overview" className="flex items-center gap-2" aria-label="Cortex home">
      <span className="grid size-10 place-items-center rounded-xl bg-ember-500 shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_8px_24px_rgb(28_4_2/0.4)]">
        <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
          <path d="M14.5 5.5A6 6 0 1 0 14.5 14.5" fill="none" stroke="#fff4ec" strokeWidth="3" strokeLinecap="round" />
          <circle cx="10" cy="10" r="1.8" fill="#fff4ec" />
        </svg>
      </span>
      <span className="type-display text-[24px] font-semibold">Cortex</span>
    </a>
  )
}

export default function Navbar() {
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 40))

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <motion.header
        className={`fixed inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-4 transition-colors duration-500 md:px-10 ${
          scrolled || open ? 'bg-ember-950/60 backdrop-blur-md' : ''
        }`}
        variants={stagger(0, 0.08)}
        initial="hidden"
        animate="show"
      >
        <motion.div variants={item}>
          <Logo />
        </motion.div>
        <nav className="flex items-center gap-4">
          <motion.a
            variants={item}
            href="#contact"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={spring}
            className="flex h-10 items-center rounded-full bg-bone px-6 text-[15px] font-semibold text-ember-950"
          >
            Let’s Connect
          </motion.a>
          <motion.button
            variants={item}
            onClick={() => setOpen((o) => !o)}
            whileHover={{ rotate: 90 }}
            transition={spring}
            className="glass grid size-10 place-items-center rounded-full"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="site-menu"
          >
            <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
              <motion.path
                stroke="#fff4ec"
                strokeWidth="1.5"
                strokeLinecap="round"
                animate={{ d: open ? 'M3 3l10 10M3 13 13 3' : 'M2 6h12M2 10h12' }}
                transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
              />
            </svg>
          </motion.button>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-ember-950/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.3 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              id="site-menu"
              className="fixed inset-x-6 top-24 z-50 md:inset-x-10"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: -24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.98 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <ContactPanel compact onNavigate={() => setOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
