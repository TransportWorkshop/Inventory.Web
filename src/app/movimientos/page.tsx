import type { Metadata } from 'next'
import Link from 'next/link'
import { MovementTable } from '@/components/MovementTable'
import { ReportActions } from '@/components/ReportActions'
import { movementLabels, PageHeader, Pagination } from '@/components/display'
import { apiGet } from '@/lib/api'
import { movementQuery, movementTypes, readMovementFilters } from '@/lib/movements'
import { requireUser } from '@/lib/session'
import type { Movement, Page } from '@/lib/types'

export const metadata: Metadata = { title: 'Movimientos de stock' }

type Search = { tipo?: string; orden?: string; repuesto?: string; page?: string }

export default async function MovementsPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireUser()
  const search = await searchParams
  const filters = readMovementFilters(search)
  const current = Math.max(1, Number(search.page) || 1)
  const query = movementQuery(search)
  const movements = await apiGet<Page<Movement>>(`/api/movements?${query.toString()}&page=${String(current)}&pageSize=25`)
  const filterParams = { tipo: filters.tipo, orden: filters.orden, repuesto: filters.repuesto }
  const exportQuery = new URLSearchParams(Object.entries(filterParams).filter((entry): entry is [string, string] => Boolean(entry[1])))
  const applied = [
    filters.tipo && `tipo ${movementLabels[filters.tipo].toLowerCase()}`,
    filters.orden && `orden ${filters.orden}`,
    filters.repuesto && `repuesto n.º ${filters.repuesto}`,
  ].filter(Boolean)

  return (
    <div className="space-y-5">
      <PageHeader
        title="Movimientos de stock"
        description="Quién registró cada entrada, salida, ajuste o reversión y cuándo. Es el historial de stock: no registra cambios de usuarios, roles ni órdenes."
      />

      <form className="panel flex flex-wrap items-end gap-x-4 gap-y-3 p-4 print:hidden">
        <div className="space-y-1">
          <label htmlFor="tipo" className="block font-medium">Tipo</label>
          <select id="tipo" name="tipo" defaultValue={filters.tipo ?? ''} className="field">
            <option value="">Todos</option>
            {movementTypes.map((type) => <option key={type} value={type}>{movementLabels[type]}</option>)}
          </select>
        </div>
        <div className="w-36 space-y-1">
          <label htmlFor="orden" className="block font-medium">N.º de orden</label>
          <input id="orden" name="orden" inputMode="numeric" pattern="[1-9][0-9]*" defaultValue={filters.orden} className="field" />
        </div>
        <button type="submit" className="button">Filtrar</button>
        {applied.length > 0 && <Link href="/movimientos" className="button-quiet">Quitar filtros</Link>}
      </form>

      <p className="text-sm">
        <span className="font-semibold">Filtros aplicados:</span> {applied.length ? applied.join(', ') : 'ninguno'}.{' '}
        {movements.total} {movements.total === 1 ? 'movimiento' : 'movimientos'} en total.
      </p>

      <ReportActions exportHref={`/movimientos/exportar?${exportQuery.toString()}`} total={movements.total} shown={movements.items.length} />
      <MovementTable items={movements.items} caption="Movimientos de stock" />
      <Pagination basePath="/movimientos" page={movements.page} pageSize={movements.pageSize} total={movements.total} params={filterParams} />
    </div>
  )
}
