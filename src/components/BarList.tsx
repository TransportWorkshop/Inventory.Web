export type Bar = { label: string; value: number; tone?: 'workshop' | 'signal' | 'alert' | 'ok' }

const tones = { workshop: 'bg-workshop', signal: 'bg-signal', alert: 'bg-alert', ok: 'bg-ok' }

export function BarList({ bars, unit, empty }: { bars: Bar[]; unit: string; empty: string }) {
  const max = Math.max(...bars.map((bar) => bar.value), 0)
  if (max === 0) return <p className="text-sm text-ink-soft">{empty}</p>
  return (
    <ul className="space-y-2.5">
      {bars.map((bar) => (
        <li key={bar.label} className="grid grid-cols-[minmax(6rem,10rem)_1fr_auto] items-center gap-3 text-sm">
          <span className="truncate" title={bar.label}>{bar.label}</span>
          <span aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-bench">
            <span className={`block h-full rounded-full transition-[width] duration-500 ${tones[bar.tone ?? 'workshop']}`} style={{ width: `${String((bar.value / max) * 100)}%` }} />
          </span>
          <span className="text-right font-semibold tabular-nums">{bar.value} <span className="sr-only">{unit}</span></span>
        </li>
      ))}
    </ul>
  )
}
