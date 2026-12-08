import { motion } from 'framer-motion'
import { inView, item, line } from '../lib/motion'

const PROMISES = ['Live in under five minutes', 'Works with any model provider', 'No sampling, ever', 'Free for your first million tokens']
const CATEGORIES = ['Activations', 'Attention maps', 'Token traces', 'Eval reports']
const spring = { type: 'spring', stiffness: 400, damping: 24 } as const

/** Two-part display line: heavy uppercase word over an italic serif word. */
function Split({ strong, soft, align }: { strong: string; soft: string; align: 'left' | 'right' }) {
  return (
    <motion.h2
      {...inView(0, 0.1)}
      className={`${align === 'right' ? 'text-right' : ''} text-bone`}
    >
      <span className="block overflow-hidden pb-2">
        <motion.span variants={line} className="type-display block text-[clamp(56px,10vw,144px)] font-extrabold uppercase">
          {strong}
        </motion.span>
      </span>
      <span className="block overflow-hidden pb-2">
        <motion.span
          variants={line}
          className="block font-serif text-[clamp(48px,8.5vw,124px)] italic leading-[0.95] tracking-[-0.03em]"
        >
          {soft}
        </motion.span>
      </span>
    </motion.h2>
  )
}

export default function Statement() {
  return (
    <section id="start" className="relative z-10 flex min-h-[100svh] flex-col justify-between gap-16 px-6 py-24 md:px-10">
      <div className="grid gap-10 md:grid-cols-2">
        <Split strong="See" soft="everything" align="left" />
        <div className="md:pt-24">
          <Split strong="Miss" soft="nothing" align="right" />
        </div>
      </div>

      <motion.div {...inView(0, 0.08)} className="grid gap-10 md:grid-cols-2 md:items-end">
        <div className="max-w-[400px]">
          <motion.p variants={item} className="type-display text-[22px] font-semibold uppercase leading-[1.02]">
            Open telemetry for every model you run.
          </motion.p>
          <motion.p variants={item} className="mt-4 text-[15px] leading-[1.45] text-bone/75">
            Drop in one SDK call and Cortex streams every activation, token and tool call into a
            live map your whole team can read.
          </motion.p>
          <motion.a
            variants={item}
            href="#contact"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={spring}
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-full border border-bone/30 px-6 text-[15px] font-semibold hover:bg-bone hover:text-ember-950"
          >
            Start free
            <span aria-hidden>→</span>
          </motion.a>
        </div>
        <motion.ul variants={item} className="flex flex-col gap-2 md:items-end">
          {PROMISES.map((p) => (
            <li key={p} className="type-eyebrow flex items-center gap-2 text-bone/80">
              <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
                <path d="M2 6.5 5 9l5-6" fill="none" stroke="#ff9d74" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              {p}
            </li>
          ))}
        </motion.ul>
      </motion.div>

      <motion.nav
        {...inView(0, 0.08)}
        aria-label="Signal categories"
        className="flex flex-wrap items-center gap-x-10 gap-y-4 border-t border-bone/15 pt-6"
      >
        <motion.span variants={item} className="type-eyebrow text-bone/55">
          What you can read
        </motion.span>
        {CATEGORIES.map((c) => (
          <motion.a key={c} variants={item} href="#signals" className="type-eyebrow text-bone/85 hover:text-bone">
            {c}
          </motion.a>
        ))}
        <motion.a variants={item} href="#signals" className="type-eyebrow ml-auto text-bone/85 hover:text-bone">
          View all →
        </motion.a>
      </motion.nav>
    </section>
  )
}
