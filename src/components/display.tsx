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
      <div className="flex flex-wrap items-baseline justify-between gap-x-2">
        <span className="flex items-baseline gap-2"><span className="font-display text-xl font-bold">{part.stock}</span><StockStatus part={part} /></span>
        <span className="text-xs text-ink-soft">mín. {part.minimumStock} {part.unit}</span>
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
        <div className="absolute -top-1 h-4 w-0.5 bg-ink" style={{ left: `${String(marker)}%` }} />
      </div>
    </div>
  )
}

function StockStatus({ part }: { part: Pick<Part, 'stock' | 'isLowStock'> }) {
  const [label, dot] = part.stock === 0 ? ['Sin stock', 'bg-alert'] : part.isLowStock ? ['Bajo stock', 'bg-signal'] : ['En stock', 'bg-ok']
  return (
    <span className="flex items-center gap-1.5 text-xs font-medium">
      <span aria-hidden="true" className={`size-2 rounded-full ${dot}`} />
      {label}
    </span>
  )
}

export function StatusBadge({ status }: { status: WorkOrderStatus }) {
  const dots: Record<WorkOrderStatus, string> = {
    Open: 'bg-accent',
    InProgress: 'bg-signal',
    Closed: 'bg-ink-soft',
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-surface px-2.5 py-0.5 text-sm font-medium">
      <span aria-hidden="true" className={`size-2 rounded-full ${dots[status]}`} />
      {statusLabels[status]}
    </span>
  )
}

export function PlateTag({ plate }: { plate: string }) {
  return (
    <span className="inline-block shrink-0 overflow-hidden rounded-md border-2 border-steel bg-white text-center text-steel">
      <span aria-hidden="true" className="block h-2 bg-workshop" />
      <span className="block px-3 py-1 font-display text-2xl font-bold tracking-widest">{plate}</span>
    </span>
  )
}

export function PageHeader({ title, description, action }: { title: string; description?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <header className="relative flex flex-wrap items-end justify-between gap-4 overflow-hidden rounded-lg border border-line bg-surface px-5 py-5 sm:px-6">
      <span aria-hidden="true" className="pointer-events-none absolute -right-5 -top-9 h-24 w-24 rotate-45 border-[14px] border-workshop/10" />
      <div className="max-w-2xl border-l-4 border-signal pl-4">
        <h1 className="text-3xl sm:text-4xl">{title}</h1>
        {description && <p className="mt-1 text-ink-soft">{description}</p>}
      </div>
      {action}
    </header>
  )
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-line bg-surface px-6 py-10 text-center">
      <p className="font-display text-xl font-semibold">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md text-ink-soft">{children}</div>}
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
