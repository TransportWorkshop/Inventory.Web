'use client'

import { useActionState } from 'react'
import { Field, FormMessage, SubmitButton } from '@/components/forms'
import { createCategory } from '@/lib/actions/workshop'

export function CategoryForm() {
  const [state, action] = useActionState(createCategory, {})
  return (
    <form action={action} className="mt-4 space-y-4">
      <FormMessage state={state} />
      <Field name="name" label="Nombre" state={{ ...state, values: state.ok ? {} : state.values }} required maxLength={100} />
      <SubmitButton pendingLabel="Creando…">Crear categoría</SubmitButton>
    </form>
  )
}
