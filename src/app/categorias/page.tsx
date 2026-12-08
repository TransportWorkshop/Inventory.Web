import type { Metadata } from 'next'
import Link from 'next/link'
import { EmptyState, PageHeader, Pagination } from '@/components/display'
import { ActionButton } from '@/components/forms'
import { setCategoryStatus } from '@/lib/actions/workshop'
import { apiGet } from '@/lib/api'
import { can } from '@/lib/permissions'
import { requireUser } from '@/lib/session'
import type { Category, Page } from '@/lib/types'
import { CategoryForm } from './CategoryForm'

export const metadata: Metadata = { title: 'Categorías' }

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<{ page?: string; q?: string }> }) {
  const user = await requireUser()
  const { page: pageParam, q } = await searchParams
  const page = Math.max(1, Number(pageParam) || 1)
  const query = new URLSearchParams({ page: String(page), pageSize: '50' })
  if (q) query.set('search', q)
  const categories = await apiGet<Page<Category>>(`/api/categories?${query.toString()}`)
  const admin = can(user, 'catalog')

  return (
    <div className="space-y-6">
      <PageHeader title="Categorías" description="Agrupan los repuestos del catálogo. Una categoría deshabilitada no admite repuestos nuevos." />
      <div className={`grid gap-6 ${admin ? 'lg:grid-cols-[20rem_1fr]' : ''}`}>
        {admin && (
          <section className="panel h-fit p-5" aria-labelledby="new-category">
            <h2 id="new-category" className="text-2xl">Nueva categoría</h2>
            <CategoryForm />
          </section>
        )}
        <section aria-label="Listado de categorías" className="space-y-4">
          <form role="search" className="flex flex-wrap items-end gap-3">
            <div className="min-w-56 flex-1 space-y-1">
              <label htmlFor="q" className="block font-medium">Buscar categoría</label>
              <input id="q" name="q" type="search" defaultValue={q} maxLength={100} className="field" />
            </div>
            <button type="submit" className="button-quiet">Buscar</button>
          </form>
          <p className="text-sm text-ink-soft">{categories.total} {categories.total === 1 ? 'categoría' : 'categorías'}{q ? ` que coinciden con «${q}»` : ''}. Elija una para ver sus repuestos.</p>
          {categories.items.length === 0 ? (
            <EmptyState title={q ? 'No hay categorías con ese nombre' : 'Todavía no hay categorías'}>{q ? 'Pruebe con otro término.' : admin ? 'Cree la primera para empezar a cargar repuestos.' : 'El encargado de pañol debe crearlas.'}</EmptyState>
          ) : (
            <ul className="panel divide-y divide-line">
              {categories.items.map((category) => (
                <li key={category.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-bench/40">
                  <span className="flex items-center gap-3">
                    <span aria-hidden="true" className={`h-6 w-1.5 rounded-full ${category.isEnabled ? 'bg-workshop' : 'bg-line'}`} />
                    <Link href={`/categorias/${String(category.id)}`} className={`underline-offset-2 hover:underline ${category.isEnabled ? 'font-medium text-accent' : 'text-ink-soft'}`}>{category.name}</Link>
                    {!category.isEnabled && <span className="rounded-sm border border-line px-1.5 py-0.5 text-xs text-ink-soft">Deshabilitada</span>}
                  </span>
                  {admin && (
                    <ActionButton
                      action={setCategoryStatus.bind(null, category.id, !category.isEnabled)}
                      label={category.isEnabled ? 'Deshabilitar' : 'Habilitar'}
                      pendingLabel="Guardando…"
                    />
                  )}
                </li>
              ))}
            </ul>
          )}
          <Pagination basePath="/categorias" page={categories.page} pageSize={categories.pageSize} total={categories.total} params={{ q }} />
        </section>
      </div>
    </div>
  )
}
