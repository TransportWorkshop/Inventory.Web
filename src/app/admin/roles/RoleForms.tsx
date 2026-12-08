'use client'

import { useActionState } from 'react'
import { Field, FormMessage, SubmitButton } from '@/components/forms'
import { createRole, updateRole } from '@/lib/actions/admin'
import type { Role } from '@/lib/types'

export function NewRoleForm() {
  const [state, action] = useActionState(createRole, {})
  const fieldState = { ...state, values: state.ok ? {} : state.values }
  return (
    <form action={action} className="mt-4 space-y-4">
      <FormMessage state={state} />
      <Field name="name" label="Nombre" state={fieldState} required maxLength={50} pattern="[A-Za-z0-9_\-]+" hint="Sin espacios, por ejemplo Supervisor. No se puede cambiar después." />
      <Field name="description" label="Descripción" state={fieldState} required maxLength={200} />
      <SubmitButton pendingLabel="Creando…">Crear rol</SubmitButton>
    </form>
  )
}

export function RoleDescriptionForm({ role }: { role: Role }) {
  const [state, action] = useActionState(updateRole.bind(null, role.id), {})
  const fieldId = `description-${role.id}`
  const error = state.errors?.description?.[0]
  return (
    <form action={action} className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-start">
      <div className="flex-1">
        <label htmlFor={fieldId} className="sr-only">Descripción de {role.name}</label>
        <input id={fieldId} name="description" className="field" defaultValue={state.values?.description ?? role.description} required maxLength={200} aria-invalid={error ? true : undefined} aria-describedby={error || state.message ? `${fieldId}-message` : undefined} />
        {(error ?? state.message) && (
          <p id={`${fieldId}-message`} role={state.ok ? 'status' : 'alert'} className={`mt-1 text-sm font-medium ${state.ok ? 'text-ok' : 'text-alert'}`}>{error ?? state.message}</p>
        )}
      </div>
      <SubmitButton pendingLabel="Guardando…" className="button-quiet">Guardar</SubmitButton>
    </form>
  )
}
