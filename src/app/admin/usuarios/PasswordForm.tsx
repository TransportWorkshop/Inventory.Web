'use client'

import { useActionState } from 'react'
import { Field, FormMessage, SubmitButton } from '@/components/forms'
import { changeUserPassword } from '@/lib/actions/admin'

export function PasswordForm({ userId }: { userId: string }) {
  const [state, action] = useActionState(changeUserPassword.bind(null, userId), {})
  return (
    <form action={action} className="mt-4 space-y-4">
      <FormMessage state={state} />
      <Field name="password" label="Nueva contraseña" type="password" state={state} required minLength={12} maxLength={256} hint="Al menos 12 caracteres." autoComplete="new-password" />
      <Field name="confirmation" label="Repita la contraseña" type="password" state={state} required minLength={12} maxLength={256} autoComplete="new-password" />
      <SubmitButton pendingLabel="Actualizando…" className="button-quiet">Cambiar contraseña</SubmitButton>
    </form>
  )
}
