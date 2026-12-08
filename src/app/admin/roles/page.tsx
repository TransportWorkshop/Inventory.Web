import type { Metadata } from 'next'
import { apiGet } from '@/lib/api'
import { requirePermission } from '@/lib/session'
import type { Role } from '@/lib/types'
import { roleLabel } from '../roleLabels'
import { NewRoleForm, RoleDescriptionForm } from './RoleForms'

export const metadata: Metadata = { title: 'Roles' }

export default async function RolesPage() {
  await requirePermission('admin')
  const roles = await apiGet<Role[]>('/api/roles')
  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
      <section className="panel h-fit p-5" aria-labelledby="new-role">
        <h2 id="new-role" className="text-2xl">Nuevo rol</h2>
        <p className="mt-1 text-sm text-ink-soft">Los permisos dependen de los roles del sistema (Administrador, Gerente, Encargado de pañol, Jefe de taller y Mecánico). Un rol nuevo sirve para agrupar cuentas y solo tiene acceso de consulta.</p>
        <NewRoleForm />
      </section>
      <section aria-labelledby="role-list">
        <h2 id="role-list" className="sr-only">Roles existentes</h2>
        <ul className="panel divide-y divide-line">
          {roles.map((role) => (
            <li key={role.id} className="px-4 py-3">
              <p className="font-medium">{roleLabel(role.name)}{roleLabel(role.name) !== role.name && <span className="ml-2 text-sm text-ink-soft">({role.name})</span>}</p>
              <RoleDescriptionForm role={role} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
