import type { Variants } from 'framer-motion'

export const EASE = [0.22, 1, 0.36, 1] as const

/** Spec: staggered children, 0.08s–0.12s apart. */
export const STAGGER = 0.1

export const stagger = (delayChildren = 0, staggerChildren = STAGGER): Variants => ({
  hidden: {},
  show: { transition: { delayChildren, staggerChildren } },
})

/** Fade-up item for use inside a `stagger` parent. */
export const item: Variants = {
  hidden: { opacity: 0, y: 24, filter: 'blur(8px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 1, ease: EASE } },
}

/** Masked line reveal (display headlines). */
export const line: Variants = {
  hidden: { y: '105%' },
  show: { y: 0, transition: { duration: 1.1, ease: EASE } },
}

/** Props for a stagger parent that plays once when scrolled into view. */
export const inView = (delayChildren = 0, staggerChildren = STAGGER) => ({
  variants: stagger(delayChildren, staggerChildren),
  initial: 'hidden' as const,
  whileInView: 'show' as const,
  viewport: { once: true, amount: 0.25 },
})
