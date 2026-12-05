import type { Metadata } from 'next'
import { EmptyState, Pagination } from '@/components/display'
import { apiGet } from '@/lib/api'
import { isAdmin, requireUser } from '@/lib/session'
import type { Page, Vehicle } from '@/lib/types'
import { VehicleForm } from './VehicleForm'

export const metadata: Metadata = { title: 'Vehículos' }

export default async function VehiclesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = await requireUser()
  const page = Math.max(1, Number((await searchParams).page) || 1)
  const vehicles = await apiGet<Page<Vehicle>>(`/api/vehicles?page=${String(page)}&pageSize=50`)
  const admin = isAdmin(user)

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-4xl">Vehículos</h1>
        <p className="text-steel-soft">Unidades de la flota que pueden recibir órdenes de trabajo.</p>
      </header>
      <div className={`grid gap-6 ${admin ? 'lg:grid-cols-[20rem_1fr]' : ''}`}>
        {admin && (
          <section className="panel h-fit p-5" aria-labelledby="new-vehicle">
            <h2 id="new-vehicle" className="text-2xl">Registrar vehículo</h2>
            <VehicleForm />
          </section>
        )}
        <section aria-label="Listado de vehículos">
          {vehicles.items.length === 0 ? (
            <EmptyState title="No hay vehículos registrados">{admin ? 'Registre una unidad para abrir órdenes de trabajo.' : 'Un administrador debe registrarlos.'}</EmptyState>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {vehicles.items.map((vehicle) => (
                <li key={vehicle.id} className="panel p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded border-2 border-steel bg-white px-2 font-display text-xl font-bold tracking-wider">{vehicle.plate}</span>
                    <span className="text-sm text-steel-soft">Interno {vehicle.internalNumber}</span>
                  </div>
                  <p className="mt-2 font-medium">{vehicle.brand} {vehicle.model}</p>
                  {!vehicle.isEnabled && <p className="text-sm text-steel-soft">Deshabilitado</p>}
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
