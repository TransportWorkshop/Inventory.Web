'use client'

import { useActionState } from 'react'
import { Field, FormMessage, SubmitButton } from '@/components/forms'
import { createUser, updateUser } from '@/lib/actions/admin'
import type { Branch, ManagedUser, Role } from '@/lib/types'
import { roleLabel } from '../roleLabels'

export function UserForm({ roles, branches, user }: { roles: Role[]; branches: Branch[]; user?: ManagedUser }) {
  const [state, action] = useActionState(user ? updateUser.bind(null, user.id) : createUser, {})
  const selected = state.values?.roles?.split(',') ?? user?.roles ?? ['User']
  const roleError = state.errors?.roles?.[0]
  const selectedBranches = state.values?.branchIds?.split(',').map(Number) ?? user?.branchIds ?? (branches.length === 1 ? branches.map((branch) => branch.id) : [])
  const branchError = state.errors?.branchIds?.[0]

  return (
    <form action={action} className="mt-4 space-y-4">
      <FormMessage state={state} />
      <Field name="displayName" label="Nombre y apellido" state={state} defaultValue={user?.displayName} required maxLength={100} autoComplete="off" />
      <Field name="userName" label="Nombre de usuario" state={state} defaultValue={user?.userName} required minLength={3} maxLength={50} pattern="[A-Za-z0-9._\-]+" hint="Letras, números, puntos y guiones." autoComplete="off" />
      <Field name="email" label="Correo" type="email" state={state} defaultValue={user?.email} required maxLength={254} autoComplete="off" />
      {!user && <Field name="password" label="Contraseña inicial" type="password" state={state} required minLength={12} maxLength={256} hint="Al menos 12 caracteres. Compártala por un canal privado." autoComplete="new-password" />}
      <fieldset aria-describedby={roleError ? 'roles-error' : undefined}>
        <legend className="font-medium">Roles</legend>
        <div className="mt-1 space-y-1">
          {roles.map((role) => (
            <label key={role.id} className="flex items-start gap-2">
              <input type="checkbox" name="roles" value={role.name} defaultChecked={selected.includes(role.name)} className="mt-1 size-4 accent-workshop" />
              <span>
                <span className="font-medium">{roleLabel(role.name)}</span>
                <span className="block text-sm text-ink-soft">{role.description}</span>
              </span>
            </label>
          ))}
        </div>
        {roleError && <p id="roles-error" className="text-sm font-medium text-alert">{roleError}</p>}
      </fieldset>
      <fieldset aria-describedby={branchError ? 'branches-error' : 'branches-hint'}>
        <legend className="font-medium">Locales</legend>
        <p id="branches-hint" className="text-sm text-ink-soft">Administradores y gerentes acceden a todos los locales.</p>
        <div className="mt-1 space-y-1">
          {branches.map((branch) => (
            <label key={branch.id} className="flex items-center gap-2">
              <input type="checkbox" name="branchIds" value={branch.id} defaultChecked={selectedBranches.includes(branch.id)} className="size-4 accent-workshop" />
              <span>{branch.companyName}, {branch.name}{branch.isEnabled ? '' : ' (deshabilitado)'}</span>
            </label>
          ))}
        </div>
        {branchError && <p id="branches-error" className="text-sm font-medium text-alert">{branchError}</p>}
      </fieldset>
      <SubmitButton pendingLabel="Guardando…">{user ? 'Guardar cambios' : 'Crear usuario'}</SubmitButton>
    </form>
  )
}
