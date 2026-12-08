import type { Metadata } from 'next'
import Link from 'next/link'
import { EmptyState, PageHeader, Pagination, PlateTag } from '@/components/display'
import { apiGet } from '@/lib/api'
import { can } from '@/lib/permissions'
import { requireUser } from '@/lib/session'
import type { Client, Page, Vehicle } from '@/lib/types'
import { VehicleForm } from './VehicleForm'

export const metadata: Metadata = { title: 'Vehículos' }

export default async function VehiclesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = await requireUser()
  const page = Math.max(1, Number((await searchParams).page) || 1)
  const admin = can(user, 'fleet')
  const [vehicles, clients] = await Promise.all([
    apiGet<Page<Vehicle>>(`/api/vehicles?page=${String(page)}&pageSize=50`),
    admin ? apiGet<Page<Client>>('/api/clients?isEnabled=true&pageSize=100') : null,
  ])

  return (
    <div className="space-y-6">
      <PageHeader title="Vehículos" description="Unidades de la flota que pueden recibir órdenes de trabajo." />
      <div className={`grid gap-6 ${admin ? 'lg:grid-cols-[20rem_1fr]' : ''}`}>
        {admin && (
          <section className="panel h-fit p-5" aria-labelledby="new-vehicle">
            <h2 id="new-vehicle" className="text-2xl">Registrar vehículo</h2>
            <VehicleForm clients={clients?.items ?? []} />
          </section>
        )}
        <section aria-label="Listado de vehículos">
          {vehicles.items.length === 0 ? (
            <EmptyState title="No hay vehículos registrados">{admin ? 'Registre una unidad para abrir órdenes de trabajo.' : 'El jefe de taller debe registrarlos.'}</EmptyState>
          ) : (
            <ul className="grid gap-3 xl:grid-cols-2">
              {vehicles.items.map((vehicle) => (
                <li key={vehicle.id}>
                  <Link href={`/vehiculos/${String(vehicle.id)}`} className={`panel flex flex-wrap items-center gap-4 p-4 transition-colors hover:border-accent ${vehicle.isEnabled ? '' : 'opacity-70'}`}>
                    <PlateTag plate={vehicle.plate} />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{vehicle.brand} {vehicle.model}</span>
                      <span className="block text-sm text-ink-soft">Interno {vehicle.internalNumber}{vehicle.isEnabled ? '' : ', deshabilitado'}</span>
                      <span className="block text-sm">{vehicle.clientName ? `Cliente: ${vehicle.clientName}` : 'Flota propia'}</span>
                      <span className="mt-1 block text-sm font-medium text-accent">Ver historial de órdenes</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Pagination basePath="/vehiculos" page={vehicles.page} pageSize={vehicles.pageSize} total={vehicles.total} params={{}} />
        </section>
      </div>
    </div>
  )
}
