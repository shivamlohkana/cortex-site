import { motion } from 'framer-motion'
import SignalCards from './SignalCards'
import { item, line, stagger } from '../lib/motion'

const HEADLINE = ['See the', 'machine', 'think']
const spring = { type: 'spring', stiffness: 400, damping: 24 } as const

export default function Hero() {
  return (
    <section id="overview" className="relative h-[100svh] min-h-[640px] w-full">
      {/* Left column: one stagger tree, children 0.1s apart */}
      <motion.div
        className="relative z-10 flex h-full flex-col justify-between px-6 pb-10 pt-24 md:px-10"
        variants={stagger(0.2)}
        initial="hidden"
        animate="show"
      >
        <div className="max-w-[640px] lg:mt-10">
          <motion.p
            variants={item}
            className="glass inline-flex h-10 items-center gap-2 rounded-full px-4 text-[14px] font-medium"
          >
            <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
              <path d="M8 1v14M1 8h14M3 3l10 10M13 3 3 13" stroke="#fff4ec" strokeWidth="1.25" strokeLinecap="round" />
            </svg>
            Real-time model telemetry
          </motion.p>

          <motion.h1
            variants={stagger(0, 0.1)}
            className="type-display mt-6 text-[clamp(56px,9vw,128px)] font-extrabold uppercase"
          >
            {HEADLINE.map((text) => (
              <span key={text} className="block overflow-hidden pb-2">
                <motion.span className="block" variants={line}>
                  {text}
                </motion.span>
              </span>
            ))}
          </motion.h1>
        </div>

        <div className="flex max-w-[400px] gap-6">
          <motion.a
            href="#work"
            variants={item}
            className="type-eyebrow hidden self-end text-bone/70 [writing-mode:vertical-rl] rotate-180 hover:text-bone md:block"
          >
            Scroll to explore
          </motion.a>
          <div>
            <motion.p variants={item} className="text-[16px] leading-[1.45] text-bone/85">
              Cortex turns live model activity into something you can read. Every activation, every
              hesitation, every leap, mapped as it happens.
            </motion.p>
            <motion.div variants={item} className="mt-6 flex flex-wrap items-center gap-4">
              <motion.a
                href="#start"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={spring}
                className="flex h-10 items-center gap-2 rounded-full bg-ember-500 px-6 text-[15px] font-semibold text-bone shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]"
              >
                Start mapping
                <span aria-hidden>→</span>
              </motion.a>
              <a
                href="#signals"
                className="text-[15px] font-medium text-bone/80 underline-offset-8 hover:text-bone hover:underline"
              >
                How it works
              </a>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Right column: live diagnostics */}
      <div className="absolute right-10 top-24 z-10 hidden lg:block">
        <SignalCards />
      </div>
    </section>
  )
}
