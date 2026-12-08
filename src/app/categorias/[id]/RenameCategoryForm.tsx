'use client'

import { useActionState } from 'react'
import { Field, FormMessage, SubmitButton } from '@/components/forms'
import { renameCategory } from '@/lib/actions/workshop'

export function RenameCategoryForm({ id, name }: { id: number; name: string }) {
  const [state, action] = useActionState(renameCategory.bind(null, id), {})
  return (
    <form action={action} className="space-y-3">
      <FormMessage state={state} />
      <Field name="name" label="Nombre de la categoría" state={state} defaultValue={name} required maxLength={100} />
      <SubmitButton pendingLabel="Guardando…" className="button-quiet">Guardar nombre</SubmitButton>
    </form>
  )
}
