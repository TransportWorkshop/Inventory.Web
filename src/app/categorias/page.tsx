import type { Metadata } from 'next'
import { EmptyState, Pagination } from '@/components/display'
import { ActionButton } from '@/components/forms'
import { setCategoryStatus } from '@/lib/actions/workshop'
import { apiGet } from '@/lib/api'
import { isAdmin, requireUser } from '@/lib/session'
import type { Category, Page } from '@/lib/types'
import { CategoryForm } from './CategoryForm'

export const metadata: Metadata = { title: 'Categorías' }

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = await requireUser()
  const page = Math.max(1, Number((await searchParams).page) || 1)
  const categories = await apiGet<Page<Category>>(`/api/categories?page=${String(page)}&pageSize=50`)
  const admin = isAdmin(user)

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-4xl">Categorías</h1>
        <p className="text-steel-soft">Agrupan los repuestos del catálogo. Una categoría deshabilitada no admite repuestos nuevos.</p>
      </header>
      <div className={`grid gap-6 ${admin ? 'lg:grid-cols-[20rem_1fr]' : ''}`}>
        {admin && (
          <section className="panel h-fit p-5" aria-labelledby="new-category">
            <h2 id="new-category" className="text-2xl">Nueva categoría</h2>
            <CategoryForm />
          </section>
        )}
        <section aria-label="Listado de categorías">
          {categories.items.length === 0 ? (
            <EmptyState title="Todavía no hay categorías">{admin ? 'Cree la primera para empezar a cargar repuestos.' : 'Un administrador debe crearlas.'}</EmptyState>
          ) : (
            <ul className="panel divide-y divide-line">
              {categories.items.map((category) => (
                <li key={category.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <span className={category.isEnabled ? 'font-medium' : 'text-steel-soft'}>
                    {category.name}{category.isEnabled ? '' : ' (deshabilitada)'}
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
          <Pagination basePath="/categorias" page={categories.page} pageSize={categories.pageSize} total={categories.total} params={{}} />
        </section>
      </div>
    </div>
  )
}
