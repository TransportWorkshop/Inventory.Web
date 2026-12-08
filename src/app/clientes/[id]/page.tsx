import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { formatDate, PageHeader, PlateTag, StatusBadge } from '@/components/display'
import { apiFind, apiGet } from '@/lib/api'
import { requirePermission } from '@/lib/session'
import type { Client, Page, Vehicle, WorkOrder } from '@/lib/types'
import { ClientForm } from '../../admin/empresas/OrganizationForms'

export const metadata: Metadata = { title: 'Cliente' }

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission('fleet')
  const { id } = await params
  if (!/^[1-9]\d{0,9}$/.test(id)) notFound()
  const [client, vehicles, orders] = await Promise.all([
    apiFind<Client>(`/api/clients/${id}`),
    apiGet<Page<Vehicle>>(`/api/vehicles?clientId=${id}&pageSize=100`),
    apiGet<Page<WorkOrder>>(`/api/work-orders?clientId=${id}&pageSize=50`),
  ])
  if (!client) notFound()

  return (
    <div className="space-y-6">
      <nav aria-label="Ruta" className="text-sm"><Link href="/clientes" className="text-accent underline">Clientes</Link> / {client.name}</nav>
      <PageHeader title={client.name} description={client.isEnabled ? `${String(vehicles.total)} vehículos y ${String(orders.total)} órdenes en el local activo.` : 'Cliente deshabilitado: no se le pueden asignar vehículos nuevos.'} />
      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <section className="panel h-fit p-5" aria-labelledby="client-data">
          <h2 id="client-data" className="text-2xl">Datos</h2>
          <ClientForm client={client} />
        </section>
        <div className="space-y-6">
          <section aria-labelledby="client-vehicles" className="space-y-3">
            <h2 id="client-vehicles" className="text-2xl">Vehículos</h2>
            {vehicles.items.length === 0 ? (
              <p className="text-ink-soft">Sin vehículos. Asígnelos al registrarlos en <Link href="/vehiculos" className="text-accent underline">Vehículos</Link>.</p>
            ) : (
              <ul className="grid gap-3 xl:grid-cols-2">
                {vehicles.items.map((vehicle) => (
                  <li key={vehicle.id}>
                    <Link href={`/vehiculos/${String(vehicle.id)}`} className="panel flex flex-wrap items-center gap-4 p-4 hover:border-accent">
                      <PlateTag plate={vehicle.plate} />
                      <span>{vehicle.brand} {vehicle.model}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-labelledby="client-orders" className="space-y-3">
            <h2 id="client-orders" className="text-2xl">Trabajos realizados</h2>
            {orders.items.length === 0 ? (
              <p className="text-ink-soft">Todavía no hay órdenes para este cliente.</p>
            ) : (
              <ul className="panel divide-y divide-line">
                {orders.items.map((order) => (
                  <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <Link href={`/ordenes/${String(order.id)}`} className="font-medium text-accent hover:underline">Orden {order.id}, {order.vehiclePlate}</Link>
                      <p className="text-sm">{order.description}</p>
                      <p className="text-xs text-ink-soft">Abierta el {formatDate(order.createdAt)}{order.closedAt ? `, cerrada el ${formatDate(order.closedAt)}` : ''}</p>
                    </div>
                    <StatusBadge status={order.status} />
                  </li>
                ))}
              </ul>
            )}
            {orders.total > orders.items.length && <p className="text-sm text-ink-soft">Se muestran las {orders.items.length} órdenes más recientes de {orders.total}.</p>}
          </section>
        </div>
      </div>
    </div>
  )
}
