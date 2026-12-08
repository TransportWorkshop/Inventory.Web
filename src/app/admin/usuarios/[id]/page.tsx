import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { apiFind, apiGet } from '@/lib/api'
import { can, canManageAccount, protectedRoles } from '@/lib/permissions'
import { getCurrentUser } from '@/lib/session'
import type { Company, ManagedUser, Role } from '@/lib/types'
import { PasswordForm } from '../PasswordForm'
import { UserForm } from '../UserForm'

export const metadata: Metadata = { title: 'Editar usuario' }

export default async function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const [user, allRoles, companies, current] = await Promise.all([apiFind<ManagedUser>(`/api/users/${id}`), apiGet<Role[]>('/api/roles'), apiGet<Company[]>('/api/companies'), getCurrentUser()])
  if (!user) notFound()
  const roles = can(current, 'admin') ? allRoles : allRoles.filter((role) => !protectedRoles.includes(role.name))
  const editable = canManageAccount(current, user.roles)

  return (
    <div className="space-y-4">
      <nav aria-label="Ruta" className="text-sm">
        <Link href="/admin/usuarios" className="text-accent underline">Usuarios</Link> / {user.displayName}
      </nav>
      {!user.isEnabled && <p role="status" className="rounded border-l-4 border-alert bg-surface px-3 py-2">Esta cuenta está deshabilitada y no puede ingresar.</p>}
      {!editable && <p role="status" className="rounded border-l-4 border-signal bg-surface px-3 py-2">Solo un administrador puede modificar cuentas de administradores o gerentes.</p>}
      {editable && <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel p-5" aria-labelledby="account">
          <h2 id="account" className="text-2xl">Datos, roles y locales</h2>
          <UserForm roles={roles} branches={companies.flatMap((company) => company.branches)} user={user} />
          <Link href={`/auditoria?tipo=User&id=${user.id}`} className="mt-4 inline-block text-sm text-accent underline">Ver auditoría de la cuenta</Link>
        </section>
        <section className="panel h-fit p-5" aria-labelledby="password-section">
          <h2 id="password-section" className="text-2xl">Contraseña</h2>
          <p className="mt-1 text-sm text-ink-soft">Al cambiarla se cierran todas las sesiones abiertas de esta cuenta.</p>
          <PasswordForm userId={user.id} />
        </section>
      </div>}
    </div>
  )
}
