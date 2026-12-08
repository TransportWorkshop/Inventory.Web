import type { Metadata } from 'next'
import Link from 'next/link'
import { EmptyState, PageHeader, Pagination, StockGauge } from '@/components/display'
import { apiGet } from '@/lib/api'
import { can } from '@/lib/permissions'
import { requireUser } from '@/lib/session'
import type { Page, Part } from '@/lib/types'

export const metadata: Metadata = { title: 'Repuestos' }

type Search = { q?: string; bajo?: string; page?: string }

export default async function PartsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const user = await requireUser()
  const { q, bajo, page } = await searchParams
  const current = Math.max(1, Number(page) || 1)
  const query = new URLSearchParams({ page: String(current), pageSize: '20' })
  if (q) query.set('search', q)
  if (bajo) query.set('lowStock', 'true')
  const parts = await apiGet<Page<Part>>(`/api/parts?${query.toString()}`)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Repuestos"
        description={`${String(parts.total)} ${parts.total === 1 ? 'repuesto registrado' : 'repuestos registrados'} con los filtros actuales.`}
        action={can(user, 'catalog') && <Link href="/repuestos/nuevo" className="button">Agregar repuesto</Link>}
      />

      <form role="search" className="panel flex flex-wrap items-end gap-4 p-4">
        <div className="min-w-60 flex-1 space-y-1">
          <label htmlFor="q" className="block font-medium">Buscar por código o nombre</label>
          <input id="q" name="q" type="search" defaultValue={q} maxLength={100} className="field" />
        </div>
        <label className="flex items-center gap-2 py-2">
          <input type="checkbox" name="bajo" value="1" defaultChecked={Boolean(bajo)} className="size-4 accent-workshop" />
          Solo bajo stock mínimo
        </label>
        <button type="submit" className="button-quiet">Filtrar</button>
      </form>

      {parts.items.length === 0 ? (
        <EmptyState title="No hay repuestos para mostrar">
          {q || bajo ? 'Pruebe con otro término o quite el filtro de stock.' : can(user, 'catalog') ? 'Agregue el primer repuesto del catálogo.' : 'El encargado de pañol todavía no cargó repuestos.'}
        </EmptyState>
      ) : (
        <div className="panel overflow-x-auto">
          <table className="w-full text-left sm:min-w-[40rem]">
            <caption className="sr-only">Listado de repuestos</caption>
            <thead className="border-b border-line text-sm text-ink-soft max-sm:sr-only">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-semibold">Código</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Repuesto</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Ubicación</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {parts.items.map((part) => (
                <tr key={part.id} className={`transition-colors hover:bg-bench/40 max-sm:grid max-sm:grid-cols-[auto_1fr] max-sm:items-center max-sm:gap-x-4 max-sm:gap-y-2 max-sm:p-4 ${part.isEnabled ? '' : 'text-ink-soft'}`}>
                  <td className="px-4 py-2.5 max-sm:p-0"><span className="bin-tag">{part.code}</span></td>
                  <td className="px-4 py-2.5 max-sm:p-0">
                    <Link href={`/repuestos/${String(part.id)}`} className="font-medium text-accent underline-offset-2 hover:underline">{part.name}</Link>
                    <p className="text-sm text-ink-soft">{part.categoryName}{part.isEnabled ? '' : ', deshabilitado'}</p>
                  </td>
                  <td className="px-4 py-2.5 max-sm:p-0 max-sm:text-sm">{part.location}</td>
                  <td className="px-4 py-2.5 max-sm:p-0"><StockGauge part={part} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination basePath="/repuestos" page={parts.page} pageSize={parts.pageSize} total={parts.total} params={{ q, bajo }} />
    </div>
  )
}
