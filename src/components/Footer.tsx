import { motion } from 'framer-motion'
import ContactPanel from './ContactPanel'
import { inView, item } from '../lib/motion'

export default function Footer() {
  return (
    <footer id="contact" className="relative z-10 px-6 pb-10 pt-24 md:px-10">
      <motion.div {...inView(0, 0.1)} className="mx-auto mb-16 max-w-[1200px] text-center">
        <motion.p variants={item} className="type-eyebrow text-bone/70">
          Ready when you are
        </motion.p>
        <motion.h2
          variants={item}
          className="type-display mt-4 text-[clamp(40px,7vw,96px)] font-extrabold uppercase"
        >
          Let’s map your model
        </motion.h2>
        <motion.a
          variants={item}
          href="mailto:hello@cortex.example"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 400, damping: 24 }}
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-bone px-6 text-[15px] font-semibold text-ember-950"
        >
          Book a walkthrough
          <span aria-hidden>→</span>
        </motion.a>
      </motion.div>

      <div className="mx-auto max-w-[1200px]">
        <ContactPanel />
        <p className="type-eyebrow mt-6 flex flex-wrap justify-between gap-4 text-bone/50">
          <span>© 2026 Cortex Labs</span>
          <span>Privacy · Terms · Status</span>
        </p>
      </div>
    </footer>
  )
}
