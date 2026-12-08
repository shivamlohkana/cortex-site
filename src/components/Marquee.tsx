const ITEMS = ['Telemetry', 'Tracing', 'Attribution', 'Evals', 'Drift', 'Latency', 'Safety', 'Explainability']

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center gap-10 pr-10" aria-hidden={hidden || undefined}>
      {ITEMS.map((t) => (
        <li key={t} className="flex items-center gap-10">
          <span className="size-2 rounded-full bg-ember-500" aria-hidden />
          <span className="type-eyebrow text-bone/85">{t}</span>
        </li>
      ))}
    </ul>
  )
}

/** Infinite ticker of capabilities. Pauses on hover; static under reduced motion. */
export default function Marquee() {
  return (
    <section aria-label="Capabilities" className="relative z-10 overflow-hidden border-y border-bone/10 bg-ember-950/30 py-6 backdrop-blur-sm">
      <div className="marquee flex w-max">
        <Row />
        <Row hidden />
      </div>
    </section>
  )
}
