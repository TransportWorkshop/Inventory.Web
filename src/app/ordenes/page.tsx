import type { Metadata } from 'next'
import Link from 'next/link'
import { EmptyState, formatDate, PageHeader, Pagination, StatusBadge, statusLabels } from '@/components/display'
import { ActionButton } from '@/components/forms'
import { changeWorkOrderStatus } from '@/lib/actions/workshop'
import { apiGet } from '@/lib/api'
import { can } from '@/lib/permissions'
import { requireUser } from '@/lib/session'
import type { Page, Vehicle, WorkOrder, WorkOrderStatus } from '@/lib/types'
import { WorkOrderForm } from './WorkOrderForm'

export const metadata: Metadata = { title: 'Órdenes de trabajo' }

const nextStatus: Partial<Record<WorkOrderStatus, { status: WorkOrderStatus; label: string; permission: 'progress' | 'fleet' }>> = {
  Open: { status: 'InProgress', label: 'Iniciar trabajo', permission: 'progress' },
  InProgress: { status: 'Closed', label: 'Cerrar orden', permission: 'progress' },
}

const orderAccent: Record<WorkOrderStatus, string> = {
  Open: 'border-l-workshop',
  InProgress: 'border-l-signal',
  Closed: 'border-l-line',
}

const filters: (WorkOrderStatus | undefined)[] = [undefined, 'Open', 'InProgress', 'Closed']

export default async function WorkOrdersPage({ searchParams }: { searchParams: Promise<{ estado?: string; page?: string }> }) {
  const user = await requireUser()
  const { estado, page } = await searchParams
  const status = filters.find((item) => item === estado)
  const current = Math.max(1, Number(page) || 1)
  const query = new URLSearchParams({ page: String(current), pageSize: '20' })
  if (status) query.set('status', status)
  const admin = can(user, 'fleet')
  const [orders, vehicles] = await Promise.all([
    apiGet<Page<WorkOrder>>(`/api/work-orders?${query.toString()}`),
    admin ? apiGet<Page<Vehicle>>('/api/vehicles?isEnabled=true&pageSize=100') : null,
  ])

  return (
    <div className="space-y-6">
      <PageHeader title="Órdenes de trabajo" description="Las salidas de stock se registran contra órdenes abiertas o en curso." />
      <div className={`grid gap-6 ${admin ? 'lg:grid-cols-[20rem_1fr]' : ''}`}>
        {vehicles && (
          <section className="panel h-fit p-5" aria-labelledby="new-order">
            <h2 id="new-order" className="text-2xl">Abrir orden</h2>
            <WorkOrderForm vehicles={vehicles.items} />
          </section>
        )}
        <section aria-label="Listado de órdenes" className="space-y-4">
          <nav aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <Link
                key={item ?? 'todas'}
                href={item ? `/ordenes?estado=${item}` : '/ordenes'}
                aria-current={item === status ? 'page' : undefined}
                className="rounded-full border border-line bg-surface px-3.5 py-1 text-sm transition-colors hover:border-ink-soft aria-[current=page]:border-workshop aria-[current=page]:bg-workshop aria-[current=page]:text-white"
              >
                {item ? statusLabels[item] : 'Todas'}
              </Link>
            ))}
          </nav>
          {orders.items.length === 0 ? (
            <EmptyState title="No hay órdenes para mostrar">{status ? 'Pruebe con otro estado o vea todas las órdenes.' : admin ? 'Abra una orden con el formulario para registrar salidas de stock.' : 'Todavía no se abrieron órdenes de trabajo.'}</EmptyState>
          ) : (
            <ul className="panel divide-y divide-line overflow-hidden">
              {orders.items.map((order) => {
                const next = nextStatus[order.status]
                return (
                  <li key={order.id} className={`grid gap-3 border-l-4 px-4 py-4 sm:grid-cols-[1fr_auto] sm:items-center ${orderAccent[order.status]}`}>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <Link href={`/ordenes/${String(order.id)}`} className="font-display text-xl font-bold text-accent hover:underline">Orden {order.id}</Link>
                        <StatusBadge status={order.status} />
                        <span className="text-sm text-ink-soft">Patente {order.vehiclePlate}{order.clientName && `, cliente ${order.clientName}`}</span>
                      </div>
                      <p className="mt-1">{order.description}</p>
                      <p className="text-xs text-ink-soft">Abierta el {formatDate(order.createdAt)} por {order.createdByName}{order.startedByName && `. Iniciada por ${order.startedByName}`}</p>
                    </div>
                    {next && can(user, next.permission) && (
                      <ActionButton
                        action={changeWorkOrderStatus.bind(null, order.id, next.status)}
                        label={next.label}
                        pendingLabel="Guardando…"
                        confirmation={next.status === 'Closed' ? `¿Cerrar la orden ${String(order.id)}? Ya no admitirá salidas de stock.` : undefined}
                      />
                    )}
                  </li>
                )
              })}
            </ul>
          )}
          <Pagination basePath="/ordenes" page={orders.page} pageSize={orders.pageSize} total={orders.total} params={{ estado: status }} />
        </section>
      </div>
    </div>
  )
}
