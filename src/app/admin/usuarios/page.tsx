import type { Metadata } from 'next'
import Link from 'next/link'
import { EmptyState, Pagination } from '@/components/display'
import { ActionButton } from '@/components/forms'
import { reviewRegistration, setUserStatus } from '@/lib/actions/admin'
import { apiGet } from '@/lib/api'
import { can, canManageAccount, protectedRoles } from '@/lib/permissions'
import { getCurrentUser } from '@/lib/session'
import type { Company, ManagedUser, Page, Role } from '@/lib/types'
import { roleLabel } from '../roleLabels'
import { UserForm } from './UserForm'
import { ApprovalForm } from './ApprovalForm'

export const metadata: Metadata = { title: 'Usuarios' }

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Number((await searchParams).page) || 1)
  const [users, roles, companies, current] = await Promise.all([
    apiGet<Page<ManagedUser>>(`/api/users?page=${String(page)}&pageSize=25`),
    apiGet<Role[]>('/api/roles'),
    apiGet<Company[]>('/api/companies'),
    getCurrentUser(),
  ])

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
      <section className="panel h-fit overflow-hidden border-t-4 border-t-signal p-5" aria-labelledby="new-user">
        <p className="mb-1 text-xs font-bold uppercase tracking-wider text-accent">Administración de accesos</p>
        <h2 id="new-user" className="text-2xl">Nuevo usuario</h2>
        <p className="mt-1 text-sm text-ink-soft">Complete los datos para crear una cuenta.</p>
        <UserForm roles={can(current, 'admin') ? roles : roles.filter((role) => !protectedRoles.includes(role.name))} branches={companies.flatMap((company) => company.branches)} />
      </section>
      <section aria-labelledby="user-list" className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-line pb-3">
          <div><h2 id="user-list" className="text-2xl">Cuentas registradas</h2><p className="text-sm text-ink-soft">Revise solicitudes y gestione el acceso de cada persona.</p></div>
          <span className="text-sm font-medium text-ink-soft">{users.total} {users.total === 1 ? 'cuenta' : 'cuentas'}</span>
        </div>
        {users.items.length === 0 ? (
          <EmptyState title="No hay cuentas registradas" />
        ) : (
          <ul className="panel divide-y divide-line">
            {users.items.map((user) => (
              <li key={user.id} className="flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-transparent px-4 py-4 transition-colors hover:border-l-signal hover:bg-bench/60 sm:px-5">
                <div className="min-w-0">
                  <Link href={`/admin/usuarios/${user.id}`} className="font-medium text-accent underline-offset-2 hover:underline">
                    {user.displayName}
                  </Link>
                  {user.id === current?.id && <span className="ml-2 text-sm text-ink-soft">(su cuenta)</span>}
                  <p className="truncate text-sm text-ink-soft">{user.userName}, {user.email}</p>
                  <p className="mt-1 flex flex-wrap gap-1 text-sm">
                    {user.roles.map((role) => (
                      <span key={role} className="rounded bg-bench px-1.5 py-0.5">{roleLabel(role)}</span>
                    ))}
                    {user.approvalStatus === 'Pending' && <span className="rounded border border-signal px-1.5 py-0.5">Pendiente de aprobación</span>}
                    {user.approvalStatus === 'Rejected' && <span className="rounded border border-alert px-1.5 py-0.5 text-alert">Solicitud rechazada</span>}
                    {user.approvalStatus === 'Approved' && !user.isEnabled && <span className="rounded border border-alert px-1.5 py-0.5 text-alert">Deshabilitada</span>}
                    {user.approvalStatus === 'Approved' && user.isEnabled && <span className="rounded border border-ok px-1.5 py-0.5 text-ok">Habilitada</span>}
                  </p>
                </div>
                {user.approvalStatus === 'Pending' && canManageAccount(current, user.roles) && (
                  <div className="flex w-full flex-wrap items-end gap-2 rounded-md border border-line bg-bench/60 p-3">
                    <ApprovalForm userId={user.id} branches={companies.flatMap((company) => company.branches)} selected={user.branchIds} />
                    <ActionButton action={reviewRegistration.bind(null, user.id, false)} label="Rechazar" pendingLabel="Guardando…" className="button-danger" confirmation={`¿Rechazar la solicitud de ${user.displayName}?`} />
                  </div>
                )}
                {user.approvalStatus === 'Approved' && user.id !== current?.id && canManageAccount(current, user.roles) && (
                  <ActionButton
                    action={setUserStatus.bind(null, user.id, !user.isEnabled)}
                    label={user.isEnabled ? 'Deshabilitar' : 'Habilitar'}
                    pendingLabel="Guardando…"
                    className={user.isEnabled ? 'button-danger' : 'button-quiet'}
                    confirmation={user.isEnabled ? `¿Deshabilitar la cuenta de ${user.displayName}? Su sesión se cerrará.` : undefined}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
        <Pagination basePath="/admin/usuarios" page={users.page} pageSize={users.pageSize} total={users.total} params={{}} />
      </section>
    </div>
  )
}
