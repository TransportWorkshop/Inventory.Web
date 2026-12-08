import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { MovementTable } from '@/components/MovementTable'
import { ReportActions } from '@/components/ReportActions'
import { UsageTable } from '@/components/UsageTable'
import { formatDate, PageHeader, StatusBadge } from '@/components/display'
import { apiFind, apiGetAll } from '@/lib/api'
import { summarizeUsage } from '@/lib/movements'
import { can } from '@/lib/permissions'
import { requireUser } from '@/lib/session'
import type { Movement, WorkOrder } from '@/lib/types'
import { WorkOrderDescriptionForm } from '../WorkOrderForm'

export const metadata: Metadata = { title: 'Detalle de orden' }

export default async function WorkOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser()
  const { id } = await params
  if (!/^[1-9]\d{0,9}$/.test(id)) notFound()
  const order = await apiFind<WorkOrder>(`/api/work-orders/${id}`)
  if (!order) notFound()
  const movements = await apiGetAll<Movement>(`/api/movements?workOrderId=${id}`)
  const usage = summarizeUsage(movements.items)

  return (
    <div className="space-y-6">
      <nav aria-label="Ruta" className="text-sm print:hidden"><Link href="/ordenes" className="text-accent underline">Órdenes de trabajo</Link> / Orden {id}</nav>
      <PageHeader title={`Orden ${id}`} description={order.description} />

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="panel p-4">
          <dt className="text-sm text-ink-soft">Vehículo</dt>
          <dd className="mt-1"><Link href={`/vehiculos/${String(order.vehicleId)}`} className="font-display text-xl font-bold text-accent hover:underline">{order.vehiclePlate}</Link></dd>
        </div>
        <div className="panel p-4">
          <dt className="text-sm text-ink-soft">Estado</dt>
          <dd className="mt-1"><StatusBadge status={order.status} /></dd>
        </div>
        <div className="panel p-4">
          <dt className="text-sm text-ink-soft">Apertura</dt>
          <dd className="mt-1">{formatDate(order.createdAt)}, por {order.createdByName}</dd>
          {order.startedAt && <dd className="mt-1 text-sm text-ink-soft">Iniciada el {formatDate(order.startedAt)}, por {order.startedByName ?? 'Sistema'}</dd>}
        </div>
        <div className="panel p-4">
          <dt className="text-sm text-ink-soft">{order.clientName ? 'Cliente' : 'Cierre'}</dt>
          <dd className="mt-1">
            {order.clientName && <span className="block font-medium">{order.clientName}</span>}
            {order.closedAt ? `${order.clientName ? 'Cerrada el ' : ''}${formatDate(order.closedAt)}, por ${order.closedByName ?? 'Sistema'}` : 'Sin cerrar'}
          </dd>
        </div>
      </dl>
      {order.status !== 'Closed' && can(user, 'fleet') && (
        <details className="panel p-5 print:hidden">
          <summary className="cursor-pointer font-display text-xl font-semibold">Editar descripción</summary>
          <WorkOrderDescriptionForm id={order.id} description={order.description} />
        </details>
      )}
      {can(user, 'management') && <Link href={`/auditoria?tipo=WorkOrder&id=${id}`} className="inline-block text-sm text-accent underline print:hidden">Ver auditoría de la orden</Link>}

      {order.status !== 'Closed' && (
        <p role="note" className="rounded border-l-4 border-signal bg-surface px-4 py-3">
          La orden sigue {order.status === 'Open' ? 'abierta' : 'en curso'}: el trabajo no está terminado y los repuestos utilizados todavía pueden cambiar.
        </p>
      )}

      <section className="panel space-y-3 p-5" aria-labelledby="usage">
        <h2 id="usage" className="text-2xl">Repuestos registrados en la orden</h2>
        <p className="text-sm text-ink-soft">Salidas de stock vinculadas a esta orden, menos lo devuelto con reversiones.</p>
        <UsageTable usage={usage} caption={`Repuestos de la orden ${id}`} />
      </section>

      <section className="space-y-3" aria-labelledby="movements">
        <h2 id="movements" className="text-2xl">Movimientos de la orden</h2>
        {!movements.complete && <p role="alert" className="text-sm text-alert">Se muestran {movements.items.length} de {movements.total} movimientos.</p>}
        <ReportActions exportHref={`/movimientos/exportar?orden=${id}`} total={movements.total} shown={movements.items.length} />
        <MovementTable items={movements.items} caption={`Movimientos de la orden ${id}`} />
      </section>
    </div>
  )
}
