import type { Metadata } from 'next'
import { EmptyState, formatDate, PageHeader, Pagination } from '@/components/display'
import { apiGet } from '@/lib/api'
import { requirePermission } from '@/lib/session'
import type { AuditEntry, Page } from '@/lib/types'

export const metadata: Metadata = { title: 'Auditoría' }

const entityTypes: Record<string, string> = {
  User: 'Usuarios',
  Role: 'Roles',
  WorkOrder: 'Órdenes de trabajo',
  Vehicle: 'Vehículos',
  Part: 'Repuestos',
  Category: 'Categorías',
  Client: 'Clientes',
  Company: 'Empresas',
  Branch: 'Locales',
}

const actions: Record<string, string> = {
  Created: 'Alta',
  Updated: 'Edición',
  Enabled: 'Habilitación',
  Disabled: 'Deshabilitación',
  PasswordChanged: 'Cambio de contraseña',
  StatusChanged: 'Cambio de estado',
  Deleted: 'Eliminación',
}

function actionLabel(action: string): string {
  return actions[action.split('.')[1] ?? ''] ?? action
}

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ tipo?: string; id?: string; page?: string }> }) {
  await requirePermission('management')
  const { tipo, id, page } = await searchParams
  const type = tipo && tipo in entityTypes ? tipo : undefined
  const entityId = id?.trim().slice(0, 50) || undefined
  const query = new URLSearchParams({ page: String(Math.max(1, Number(page) || 1)), pageSize: '25' })
  if (type) query.set('entityType', type)
  if (entityId) query.set('entityId', entityId)
  const entries = await apiGet<Page<AuditEntry>>(`/api/audit?${query.toString()}`)

  return (
    <div className="space-y-6">
      <PageHeader title="Auditoría" description="Quién cambió qué y cuándo en usuarios, roles, repuestos, categorías, vehículos, órdenes, clientes, empresas y locales. Los movimientos de stock tienen su propio historial." />
      <form role="search" className="panel flex flex-wrap items-end gap-4 p-4">
        <div className="space-y-1">
          <label htmlFor="tipo" className="block font-medium">Registro</label>
          <select id="tipo" name="tipo" defaultValue={type ?? ''} className="field">
            <option value="">Todos</option>
            {Object.entries(entityTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div className="min-w-48 flex-1 space-y-1">
          <label htmlFor="id" className="block font-medium">Identificador</label>
          <input id="id" name="id" defaultValue={entityId} maxLength={50} className="field" />
        </div>
        <button type="submit" className="button-quiet">Filtrar</button>
      </form>
      {entries.items.length === 0 ? (
        <EmptyState title="No hay registros para mostrar">{type || entityId ? 'Pruebe con otros filtros.' : 'Los cambios aparecerán acá a medida que se hagan.'}</EmptyState>
      ) : (
        <div className="panel overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Registros de auditoría, del más reciente al más antiguo</caption>
            <thead className="border-b border-line bg-bench/50">
              <tr>
                <th scope="col" className="px-4 py-2 font-semibold">Fecha</th>
                <th scope="col" className="px-4 py-2 font-semibold">Usuario</th>
                <th scope="col" className="px-4 py-2 font-semibold">Acción</th>
                <th scope="col" className="px-4 py-2 font-semibold">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {entries.items.map((entry) => (
                <tr key={entry.id} className="align-top">
                  <td className="whitespace-nowrap px-4 py-2">{formatDate(entry.occurredAt)}</td>
                  <td className="px-4 py-2">{entry.userName ?? 'Sistema'}</td>
                  <td className="whitespace-nowrap px-4 py-2">
                    {actionLabel(entry.action)}
                    <span className="block text-xs text-ink-soft">{entityTypes[entry.entityType] ?? entry.entityType} {entry.entityType === 'User' ? '' : entry.entityId}</span>
                  </td>
                  <td className="min-w-64 px-4 py-2">{entry.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination basePath="/auditoria" page={entries.page} pageSize={entries.pageSize} total={entries.total} params={{ tipo: type, id: entityId }} />
    </div>
  )
}
