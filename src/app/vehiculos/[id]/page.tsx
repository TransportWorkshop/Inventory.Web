import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { UsageTable } from '@/components/UsageTable'
import { EmptyState, formatDate, PlateTag, StatusBadge } from '@/components/display'
import { apiFind, apiGet, apiGetAll } from '@/lib/api'
import { summarizeUsage } from '@/lib/movements'
import { can } from '@/lib/permissions'
import { requireUser } from '@/lib/session'
import type { Client, Movement, Page, Vehicle, WorkOrder } from '@/lib/types'
import { VehicleForm } from '../VehicleForm'

export const metadata: Metadata = { title: 'Historial del vehículo' }

export default async function VehicleHistoryPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser()
  const { id } = await params
  if (!/^[1-9]\d{0,9}$/.test(id)) notFound()
  const vehicle = await apiFind<Vehicle>(`/api/vehicles/${id}`)
  if (!vehicle) notFound()
  const orders = await apiGetAll<WorkOrder>(`/api/work-orders?vehicleId=${id}`)
  const usageByOrder = await Promise.all(
    orders.items.map(async (order) => summarizeUsage((await apiGetAll<Movement>(`/api/movements?workOrderId=${String(order.id)}`)).items)),
  )
  const closed = orders.items.filter((order) => order.status === 'Closed').length
  const clients = can(user, 'fleet') ? await apiGet<Page<Client>>('/api/clients?isEnabled=true&pageSize=100') : null

  return (
    <div className="space-y-6">
      <nav aria-label="Ruta" className="text-sm"><Link href="/vehiculos" className="text-accent underline">Vehículos</Link> / {vehicle.plate}</nav>
      <header className="flex flex-wrap items-center gap-5 border-b border-line pb-4">
        <PlateTag plate={vehicle.plate} />
        <div>
          <h1 className="text-3xl sm:text-4xl">{vehicle.brand} {vehicle.model}</h1>
          <p className="text-ink-soft">Interno {vehicle.internalNumber}, {vehicle.clientName ? `cliente ${vehicle.clientName}` : 'flota propia'}{vehicle.isEnabled ? '' : ', deshabilitado'}</p>
        </div>
      </header>

      {clients && (
        <details className="panel p-5">
          <summary className="cursor-pointer font-display text-xl font-semibold">Editar vehículo</summary>
          <div className="max-w-md"><VehicleForm clients={clients.items} vehicle={vehicle} /></div>
          {can(user, 'management') && <Link href={`/auditoria?tipo=Vehicle&id=${id}`} className="mt-4 inline-block text-sm text-accent underline">Ver auditoría del vehículo</Link>}
        </details>
      )}

      <p className="text-sm">
        {orders.total} {orders.total === 1 ? 'orden de trabajo' : 'órdenes de trabajo'}: {closed} {closed === 1 ? 'cerrada' : 'cerradas'} y {orders.total - closed} sin cerrar.
        Solo las órdenes cerradas representan trabajos terminados.
      </p>
      {!orders.complete && <p role="alert" className="text-sm text-alert">Se muestran {orders.items.length} de {orders.total} órdenes.</p>}

      {orders.items.length === 0 ? (
        <EmptyState title="Este vehículo no tiene órdenes de trabajo">Las órdenes se abren desde la sección Órdenes de trabajo.</EmptyState>
      ) : (
        <ol className="space-y-4">
          {orders.items.map((order, index) => (
            <li key={order.id} className="panel space-y-3 p-5">
              <div className="flex flex-wrap items-center gap-3">
                <Link href={`/ordenes/${String(order.id)}`} className="font-display text-xl font-bold text-accent hover:underline">Orden {order.id}</Link>
                <StatusBadge status={order.status} />
                <span className="text-sm text-ink-soft">Abierta el {formatDate(order.createdAt)} por {order.createdByName}</span>
              </div>
              <p>{order.description}</p>
              <UsageTable usage={usageByOrder[index] ?? []} caption={`Repuestos de la orden ${String(order.id)}`} />
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
