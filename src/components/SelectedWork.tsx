import { motion } from 'framer-motion'
import { inView, item, line, stagger } from '../lib/motion'

const FACTS = [
  { k: 'Scope', v: 'Full-stack model audit' },
  { k: 'Focus', v: 'Latency · Trust' },
  { k: 'Timeline', v: '6 weeks' },
  { k: 'Year', v: '2026' },
]

const PROCESS = [
  { n: '01', t: 'Capture', d: 'Every request, activation and tool call streamed into one timeline — nothing sampled away.' },
  { n: '02', t: 'Trace', d: 'Slow answers followed back through 48 layers to the three heads doing the heavy lifting.' },
  { n: '03', t: 'Map', d: 'Attention, memory and confidence laid out as one readable surface the whole team could share.' },
  { n: '04', t: 'Ship', d: 'Guardrails, alerts and an eval suite handed over and running in production on day one.' },
]

const CHANGES = [
  {
    n: '01',
    t: 'Clear attribution',
    d: 'Every answer now links back to the signals that produced it, so “why did it say that?” takes seconds.',
    icon: 'M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H3zM9 9h4v4H9z',
  },
  {
    n: '02',
    t: 'Faster triage',
    d: 'Median time from incident to root cause fell from two days to under forty minutes.',
    icon: 'M8 1v6l4 2M8 15A7 7 0 1 0 8 1a7 7 0 0 0 0 14z',
  },
  {
    n: '03',
    t: 'Auditable trust',
    d: 'Reviewers sign off from the same evidence the engineers debug with — one source of truth.',
    icon: 'M8 1 2 4v4c0 3.5 2.5 6 6 7 3.5-1 6-3.5 6-7V4zM5.5 8l2 2 3-4',
  },
]

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="type-eyebrow flex items-center gap-2 text-bone/70">
      <span className="size-2 rounded-full bg-ember-500" aria-hidden />
      {children}
    </p>
  )
}

export default function SelectedWork() {
  return (
    <section id="work" className="relative z-10 px-6 py-24 md:px-10">
      <motion.div {...inView()} className="mx-auto max-w-[1200px]">
        <motion.div variants={item}>
          <Eyebrow>Selected work — 01</Eyebrow>
        </motion.div>

        {/* Case-study title card */}
        <motion.article
          variants={item}
          className="mt-6 grid gap-6 rounded-3xl border border-bone/15 bg-ember-950/40 p-6 backdrop-blur-md md:grid-cols-[1.4fr_1fr] md:items-end md:p-10"
        >
          <motion.h2
            variants={stagger(0.1, 0.1)}
            className="type-display text-[clamp(40px,6vw,80px)] font-extrabold uppercase"
          >
            {['Northwind', 'model audit'].map((t) => (
              <span key={t} className="block overflow-hidden pb-2">
                <motion.span className="block" variants={line}>
                  {t}
                </motion.span>
              </span>
            ))}
          </motion.h2>
          <p className="max-w-[360px] text-[16px] leading-[1.45] text-bone/80 md:justify-self-end">
            A full read of a production assistant that felt slow and untrustworthy — rebuilt around
            clear attribution, faster triage and evidence anyone can audit.
          </p>
        </motion.article>

        <div className="mt-16 grid gap-10 md:grid-cols-2">
          {/* Project facts + process */}
          <motion.div {...inView(0, 0.08)}>
            <motion.div variants={item}>
              <Eyebrow>Project facts</Eyebrow>
            </motion.div>
            <motion.dl
              variants={item}
              className="glass mt-4 grid grid-cols-2 gap-6 rounded-3xl p-6"
            >
              {FACTS.map((f) => (
                <div key={f.k}>
                  <dt className="type-eyebrow text-bone/55">{f.k}</dt>
                  <dd className="mt-2 text-[15px] font-medium">{f.v}</dd>
                </div>
              ))}
            </motion.dl>
            <motion.ol variants={item} className="glass mt-4 rounded-3xl p-6">
              {PROCESS.map((p, i) => (
                <li
                  key={p.n}
                  className={`grid grid-cols-[40px_1fr] gap-4 ${i ? 'mt-6 border-t border-bone/10 pt-6' : ''}`}
                >
                  <span className="type-eyebrow pt-1 text-bone/55">{p.n}</span>
                  <div>
                    <h3 className="text-[17px] font-semibold">{p.t}</h3>
                    <p className="mt-2 text-[14px] leading-[1.45] text-bone/70">{p.d}</p>
                  </div>
                </li>
              ))}
            </motion.ol>
          </motion.div>

          {/* What changed */}
          <motion.div {...inView(0.1, 0.1)}>
            <motion.div variants={item}>
              <Eyebrow>What changed</Eyebrow>
            </motion.div>
            <div className="mt-4 flex flex-col gap-4">
              {CHANGES.map((c) => (
                <motion.article
                  key={c.n}
                  variants={item}
                  whileHover={{ y: -4 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                  className="glass rounded-3xl p-6"
                >
                  <div className="flex items-start justify-between">
                    <span className="grid size-10 place-items-center rounded-xl border border-bone/20 bg-bone/10">
                      <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
                        <path d={c.icon} fill="none" stroke="#fff4ec" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <span className="type-eyebrow text-bone/55">{c.n}</span>
                  </div>
                  <h3 className="mt-6 text-[19px] font-semibold">{c.t}</h3>
                  <p className="mt-2 text-[14px] leading-[1.45] text-bone/70">{c.d}</p>
                </motion.article>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}
