import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { formatDate, movementLabels, Pagination, StockGauge } from '@/components/display'
import { ActionButton } from '@/components/forms'
import { deletePart } from '@/lib/actions/inventory'
import { apiFind, apiGet } from '@/lib/api'
import { can } from '@/lib/permissions'
import { requireUser } from '@/lib/session'
import type { Movement, Page, Part, WorkOrder } from '@/lib/types'
import { MovementForm } from './MovementForm'
import { ReversalForm } from './ReversalForm'

export const metadata: Metadata = { title: 'Detalle de repuesto' }

export default async function PartDetailPage({ params, searchParams }: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ page?: string }>
}) {
  const user = await requireUser()
  const { id } = await params
  if (!/^\d+$/.test(id)) notFound()
  const page = Math.max(1, Number((await searchParams).page) || 1)
  const catalog = can(user, 'catalog')
  const exit = can(user, 'exit')

  const [part, movements, openOrders, inProgressOrders] = await Promise.all([
    apiFind<Part>(`/api/parts/${id}`),
    apiGet<Page<Movement>>(`/api/movements?partId=${id}&page=${String(page)}&pageSize=10`),
    exit && can(user, 'anyOrderExit') ? apiGet<Page<WorkOrder>>('/api/work-orders?status=Open&pageSize=100') : null,
    exit ? apiGet<Page<WorkOrder>>('/api/work-orders?status=InProgress&pageSize=100') : null,
  ])
  if (!part) notFound()
  const activeOrders = can(user, 'anyOrderExit')
    ? [...(inProgressOrders?.items ?? []), ...(openOrders?.items ?? [])]
    : (inProgressOrders?.items ?? []).filter((order) => order.startedById === user.id)

  return (
    <div className="space-y-8">
      <nav aria-label="Ruta" className="text-sm"><Link href="/repuestos" className="text-accent underline">Repuestos</Link> / {part.code}</nav>

      <header className="panel grid gap-6 p-6 md:grid-cols-[1fr_auto]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="bin-tag text-lg">{part.code}</span>
            <span className="rounded border border-line px-2 py-0.5 text-sm">{part.location}</span>
            {!part.isEnabled && <span className="rounded bg-bench px-2 py-0.5 text-sm">Deshabilitado</span>}
          </div>
          <h1 className="text-4xl">{part.name}</h1>
          {part.description && <p className="max-w-prose text-ink-soft">{part.description}</p>}
          <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <div><dt className="text-ink-soft">Categoría</dt><dd className="font-medium">{part.categoryName}</dd></div>
            <div><dt className="text-ink-soft">Unidad</dt><dd className="font-medium">{part.unit}</dd></div>
          </dl>
        </div>
        <div className="flex flex-col gap-4 md:w-64">
          <StockGauge part={part} />
          {catalog && (
            <div className="flex flex-wrap gap-2">
              <Link href={`/repuestos/${id}/editar`} className="button-quiet">Editar datos</Link>
              <ActionButton
                action={deletePart.bind(null, part.id)}
                label="Eliminar"
                pendingLabel="Eliminando…"
                className="button-danger"
                confirmation={`¿Eliminar ${part.code}? Solo es posible si no tiene movimientos.`}
              />
            </div>
          )}
        </div>
      </header>

      <div className={`grid gap-6 ${exit ? 'lg:grid-cols-[22rem_1fr]' : ''}`}>
        {exit && (
          <section className="panel h-fit p-5" aria-labelledby="new-movement">
            <h2 id="new-movement" className="text-2xl">Registrar movimiento</h2>
            <MovementForm partId={part.id} unit={part.unit} orders={activeOrders} ownOrdersOnly={!can(user, 'anyOrderExit')} types={catalog ? ['Entry', 'Exit', 'Adjustment'] : ['Exit']} />
          </section>
        )}

        <section className="panel p-5" aria-labelledby="history">
          <h2 id="history" className="text-2xl">Historial</h2>
          {movements.items.length === 0 ? (
            <p className="mt-3 text-ink-soft">Este repuesto todavía no tiene movimientos.</p>
          ) : (
            <ol className="mt-3 divide-y divide-line">
              {movements.items.map((movement) => (
                <li key={movement.id} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 py-3">
                  <div>
                    <p className="font-medium">
                      {movementLabels[movement.type]}
                      {movement.workOrderId !== null && <> para la orden {movement.workOrderId}</>}
                      {movement.reversesId !== null && <> del movimiento {movement.reversesId}</>}
                    </p>
                    <p className="text-sm text-ink-soft">{movement.reason}</p>
                    <p className="text-xs text-ink-soft">{formatDate(movement.createdAt)}, por {movement.userName}{movement.isReversed ? '. Revertido' : ''}</p>
                    {catalog && movement.type !== 'Reversal' && !movement.isReversed && <ReversalForm movementId={movement.id} partId={part.id} />}
                  </div>
                  <div className="text-right">
                    <p className={`font-display text-xl font-bold ${movement.quantity < 0 ? 'text-alert' : 'text-ok'}`}>
                      {movement.quantity > 0 ? `+${String(movement.quantity)}` : movement.quantity}
                    </p>
                    <p className="text-xs text-ink-soft">Queda {movement.stockAfter}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
          <Pagination basePath={`/repuestos/${id}`} page={movements.page} pageSize={movements.pageSize} total={movements.total} params={{}} />
        </section>
      </div>
    </div>
  )
}
