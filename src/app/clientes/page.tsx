import type { Metadata } from 'next'
import Link from 'next/link'
import { EmptyState, PageHeader, Pagination } from '@/components/display'
import { apiGet } from '@/lib/api'
import { requirePermission } from '@/lib/session'
import type { Client, Page } from '@/lib/types'
import { ClientForm } from '../admin/empresas/OrganizationForms'

export const metadata: Metadata = { title: 'Clientes' }

export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await requirePermission('fleet')
  const { q, page } = await searchParams
  const query = new URLSearchParams({ page: String(Math.max(1, Number(page) || 1)), pageSize: '25' })
  if (q) query.set('search', q)
  const clients = await apiGet<Page<Client>>(`/api/clients?${query.toString()}`)

  return (
    <div className="space-y-6">
      <PageHeader title="Clientes" description="Empresas a las que el taller presta servicios. Sus vehículos reciben órdenes de trabajo como los de la flota propia." />
      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <section className="panel h-fit p-5" aria-labelledby="new-client">
          <h2 id="new-client" className="text-2xl">Nuevo cliente</h2>
          <ClientForm />
        </section>
        <section aria-label="Listado de clientes" className="space-y-4">
          <form role="search" className="flex flex-wrap items-end gap-3">
            <div className="min-w-56 flex-1 space-y-1">
              <label htmlFor="q" className="block font-medium">Buscar por nombre o CUIT</label>
              <input id="q" name="q" type="search" defaultValue={q} maxLength={100} className="field" />
            </div>
            <button type="submit" className="button-quiet">Buscar</button>
          </form>
          {clients.items.length === 0 ? (
            <EmptyState title={q ? 'No hay clientes que coincidan' : 'Todavía no hay clientes'}>{q ? 'Pruebe con otro término.' : 'Registre el primero con el formulario.'}</EmptyState>
          ) : (
            <ul className="panel divide-y divide-line">
              {clients.items.map((client) => (
                <li key={client.id} className="px-4 py-3">
                  <Link href={`/clientes/${String(client.id)}`} className="font-medium text-accent underline-offset-2 hover:underline">{client.name}</Link>
                  {!client.isEnabled && <span className="ml-2 rounded-sm border border-line px-1.5 py-0.5 text-xs text-ink-soft">Deshabilitado</span>}
                  <p className="text-sm text-ink-soft">{[client.taxId && `CUIT ${client.taxId}`, client.contact].filter(Boolean).join(', ') || 'Sin datos de contacto'}</p>
                </li>
              ))}
            </ul>
          )}
          <Pagination basePath="/clientes" page={clients.page} pageSize={clients.pageSize} total={clients.total} params={{ q }} />
        </section>
      </div>
    </div>
  )
}
