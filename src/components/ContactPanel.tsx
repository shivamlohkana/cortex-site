import { motion } from 'framer-motion'
import { item, stagger } from '../lib/motion'

export const NAV_LINKS = [
  { label: 'Overview', href: '#overview' },
  { label: 'Technology', href: '#signals' },
  { label: 'Use cases', href: '#work' },
  { label: 'Contact us', href: '#contact' },
]

const SOCIALS = [
  {
    label: 'Instagram',
    d: 'M5 2h6a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zm3 3.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM11.5 4.2v.1',
  },
  { label: 'X', d: 'M3 3l10 10M13 3 3 13' },
  {
    label: 'Dribbble',
    d: 'M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2zM3 6.5c3 .3 6-.4 8.5-2.5M2.5 9c3-1.5 6.5-1.5 9.5 1M6 2.5c2 2.5 3.5 6 4 11',
  },
  { label: 'LinkedIn', d: 'M3 2.5h10v11H3zM5.5 7v4M5.5 5v.1M8 11V8.5a1.5 1.5 0 0 1 3 0V11M8 7v4' },
]

/**
 * The dark panel from the reference: page links, socials, contact details and a
 * giant brand word. Used as the menu overlay and as the page footer.
 */
export default function ContactPanel({ onNavigate, compact = false }: { onNavigate?: () => void; compact?: boolean }) {
  return (
    <motion.div
      variants={stagger(0.05, 0.08)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      className="relative overflow-hidden rounded-3xl border border-bone/10 bg-ember-950/85 p-6 shadow-[0_40px_96px_rgb(0_0_0/0.45)] backdrop-blur-xl md:p-10"
    >
      <div className="relative z-10 flex flex-col justify-between gap-10 md:flex-row">
        <nav aria-label="Site">
          <ul className="flex flex-col gap-2">
            {NAV_LINKS.map((l) => (
              <motion.li key={l.label} variants={item}>
                <a
                  href={l.href}
                  onClick={onNavigate}
                  className="type-display text-[22px] font-medium text-bone/85 transition-colors hover:text-bone md:text-[28px]"
                >
                  {l.label}
                </a>
              </motion.li>
            ))}
          </ul>
        </nav>

        <motion.div variants={item} className="flex flex-col gap-6 md:items-end">
          <ul className="flex gap-4">
            {SOCIALS.map((s) => (
              <li key={s.label}>
                <a
                  href="#"
                  aria-label={s.label}
                  className="grid size-10 place-items-center rounded-full border border-bone/15 text-bone/80 transition-colors hover:bg-bone hover:text-ember-950"
                >
                  <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
                    <path d={s.d} fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
          <address className="flex flex-col gap-2 text-[14px] not-italic text-bone/75 md:text-right">
            <a href="mailto:hello@cortex.example" className="hover:text-bone">
              hello@cortex.example
            </a>
            <a href="tel:+14155550142" className="hover:text-bone">
              +1 (415) 555-0142
            </a>
            <span className="text-bone/50">San Francisco, CA</span>
          </address>
        </motion.div>
      </div>

      <motion.p
        variants={item}
        aria-hidden
        className={`type-display pointer-events-none mt-10 select-none text-center font-extrabold text-bone/10 blur-[2px] ${
          compact ? 'text-[clamp(64px,14vw,200px)]' : 'text-[clamp(80px,20vw,320px)]'
        }`}
      >
        Cortex
      </motion.p>
    </motion.div>
  )
}
