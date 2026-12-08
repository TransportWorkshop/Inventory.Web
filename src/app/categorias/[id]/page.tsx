import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { EmptyState, PageHeader, Pagination, StockGauge } from '@/components/display'
import { ActionButton } from '@/components/forms'
import { setCategoryStatus } from '@/lib/actions/workshop'
import { apiFind, apiGet } from '@/lib/api'
import { can } from '@/lib/permissions'
import { requireUser } from '@/lib/session'
import type { Category, Page, Part } from '@/lib/types'
import { RenameCategoryForm } from './RenameCategoryForm'

export const metadata: Metadata = { title: 'Categoría' }

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ page?: string }> }) {
  const user = await requireUser()
  const { id } = await params
  if (!/^[1-9]\d{0,9}$/.test(id)) notFound()
  const category = await apiFind<Category>(`/api/categories/${id}`)
  if (!category) notFound()
  const page = Math.max(1, Number((await searchParams).page) || 1)
  const parts = await apiGet<Page<Part>>(`/api/parts?categoryId=${id}&page=${String(page)}&pageSize=25`)
  const admin = can(user, 'catalog')
  const low = parts.items.filter((part) => part.isLowStock).length

  return (
    <div className="space-y-6">
      <nav aria-label="Ruta" className="text-sm"><Link href="/categorias" className="text-accent underline">Categorías</Link> / {category.name}</nav>
      <PageHeader
        title={category.name}
        description={`${String(parts.total)} ${parts.total === 1 ? 'repuesto' : 'repuestos'} en esta categoría${category.isEnabled ? '.' : '. La categoría está deshabilitada y no admite repuestos nuevos.'}`}
      />

      <div className={`grid gap-6 ${admin ? 'lg:grid-cols-[20rem_1fr]' : ''}`}>
        {admin && (
          <section className="panel h-fit space-y-5 p-5" aria-labelledby="manage">
            <h2 id="manage" className="text-2xl">Administrar</h2>
            <RenameCategoryForm id={category.id} name={category.name} />
            <div className="border-t border-line pt-4">
              <ActionButton
                action={setCategoryStatus.bind(null, category.id, !category.isEnabled)}
                label={category.isEnabled ? 'Deshabilitar categoría' : 'Habilitar categoría'}
                pendingLabel="Guardando…"
              />
            </div>
          </section>
        )}

        <section aria-labelledby="parts" className="space-y-3">
          <h2 id="parts" className="text-2xl">Repuestos</h2>
          {parts.items.length > 0 && <p className="text-sm text-ink-soft">En esta página, {low} {low === 1 ? 'está' : 'están'} por debajo del stock mínimo.</p>}
          {parts.items.length === 0 ? (
            <EmptyState title="Esta categoría no tiene repuestos">{admin ? 'Al agregar un repuesto, elija esta categoría.' : 'Todavía no se cargaron repuestos en ella.'}</EmptyState>
          ) : (
            <ul className="panel divide-y divide-line">
              {parts.items.map((part) => (
                <li key={part.id} className="grid gap-3 px-4 py-3 sm:grid-cols-[1fr_14rem] sm:items-center">
                  <div className="min-w-0">
                    <span className="bin-tag">{part.code}</span>
                    <Link href={`/repuestos/${String(part.id)}`} className="mt-1 block font-medium text-accent underline-offset-2 hover:underline">{part.name}</Link>
                    <p className="mt-1 text-sm text-ink-soft">{part.location}{part.isEnabled ? '' : ', deshabilitado'}</p>
                  </div>
                  <StockGauge part={part} />
                </li>
              ))}
            </ul>
          )}
          <Pagination basePath={`/categorias/${id}`} page={parts.page} pageSize={parts.pageSize} total={parts.total} params={{}} />
        </section>
      </div>
    </div>
  )
}
