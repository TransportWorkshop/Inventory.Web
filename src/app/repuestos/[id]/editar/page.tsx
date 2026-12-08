import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { apiFind, apiGet } from '@/lib/api'
import { requirePermission } from '@/lib/session'
import type { Category, Page, Part } from '@/lib/types'
import { PartForm } from '../../PartForm'

export const metadata: Metadata = { title: 'Editar repuesto' }

export default async function EditPartPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission('catalog')
  const { id } = await params
  if (!/^\d+$/.test(id)) notFound()
  const [part, categories] = await Promise.all([
    apiFind<Part>(`/api/parts/${id}`),
    apiGet<Page<Category>>('/api/categories?isEnabled=true&pageSize=100'),
  ])
  if (!part) notFound()
  const options = categories.items.some((category) => category.id === part.categoryId)
    ? categories.items
    : [{ id: part.categoryId, name: `${part.categoryName} (deshabilitada)`, isEnabled: false }, ...categories.items]

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-4xl">Editar {part.name}</h1>
      <PartForm part={part} categories={options} />
    </div>
  )
}
