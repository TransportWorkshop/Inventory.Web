import Link from 'next/link'
import type { MovementType, Part, WorkOrderStatus } from '@/lib/types'

export const movementLabels: Record<MovementType, string> = {
  Entry: 'Entrada',
  Exit: 'Salida',
  Adjustment: 'Ajuste',
  Reversal: 'Reversión',
}

export const statusLabels: Record<WorkOrderStatus, string> = {
  Open: 'Abierta',
  InProgress: 'En curso',
  Closed: 'Cerrada',
}

const dateFormat = new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Argentina/Buenos_Aires' })

export function formatDate(value: string): string {
  return dateFormat.format(new Date(value))
}

export function StockGauge({ part }: { part: Pick<Part, 'stock' | 'minimumStock' | 'unit' | 'isLowStock'> }) {
  const reference = Math.max(part.minimumStock * 2, part.stock, 1)
  const fill = Math.min(100, Math.round((part.stock / reference) * 100))
  const marker = Math.min(100, Math.round((part.minimumStock / reference) * 100))
  return (
    <div className="min-w-32">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-display text-xl font-bold">{part.stock}</span>
        <span className="text-xs text-steel-soft">mín. {part.minimumStock} {part.unit}</span>
      </div>
      <div
        className="relative mt-1 h-2 rounded-full bg-bench"
        role="meter"
        aria-label="Stock actual respecto del mínimo"
        aria-valuemin={0}
        aria-valuemax={reference}
        aria-valuenow={part.stock}
      >
        <div className={`h-2 rounded-full ${part.isLowStock ? 'bg-signal' : 'bg-workshop'}`} style={{ width: `${String(fill)}%` }} />
        <div className="absolute -top-1 h-4 w-0.5 bg-steel" style={{ left: `${String(marker)}%` }} />
      </div>
      {part.isLowStock && <p className="mt-1 text-xs font-semibold text-steel">Por debajo del mínimo</p>}
    </div>
  )
}

export function StatusBadge({ status }: { status: WorkOrderStatus }) {
  const styles: Record<WorkOrderStatus, string> = {
    Open: 'border-workshop text-workshop',
    InProgress: 'border-signal bg-signal/20 text-steel',
    Closed: 'border-line text-steel-soft',
  }
  return <span className={`rounded border px-2 py-0.5 text-sm font-medium ${styles[status]}`}>{statusLabels[status]}</span>
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="panel px-6 py-10 text-center">
      <p className="font-display text-xl font-semibold">{title}</p>
      {children && <div className="mt-2 text-steel-soft">{children}</div>}
    </div>
  )
}

export function Pagination({ basePath, page, pageSize, total, params }: {
  basePath: string
  page: number
  pageSize: number
  total: number
  params: Record<string, string | undefined>
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  if (pages === 1) return null
  const href = (target: number) => {
    const query = new URLSearchParams(Object.entries({ ...params, page: String(target) }).filter((entry): entry is [string, string] => Boolean(entry[1])))
    return `${basePath}?${query.toString()}`
  }
  return (
    <nav aria-label="Paginación" className="flex items-center justify-between gap-4 pt-4 text-sm">
      {page > 1 ? <Link className="button-quiet" href={href(page - 1)}>Anterior</Link> : <span />}
      <span>Página {page} de {pages}</span>
      {page < pages ? <Link className="button-quiet" href={href(page + 1)}>Siguiente</Link> : <span />}
    </nav>
  )
}
