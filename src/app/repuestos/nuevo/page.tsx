import type { Metadata } from 'next'
import Link from 'next/link'
import { apiGet } from '@/lib/api'
import { requirePermission } from '@/lib/session'
import type { Category, Page } from '@/lib/types'
import { PartForm } from '../PartForm'

export const metadata: Metadata = { title: 'Agregar repuesto' }

export default async function NewPartPage() {
  await requirePermission('catalog')
  const categories = await apiGet<Page<Category>>('/api/categories?isEnabled=true&pageSize=100')

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-4xl">Agregar repuesto</h1>
      {categories.items.length === 0 ? (
        <p role="alert" className="panel p-4">
          Antes de agregar repuestos, <Link href="/categorias" className="text-accent underline">cree una categoría habilitada</Link>.
        </p>
      ) : (
        <PartForm categories={categories.items} />
      )}
    </div>
  )
}
