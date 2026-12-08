'use client'

import { useActionState } from 'react'
import { Field, FormMessage, SubmitButton } from '@/components/forms'
import { resendConfirmation } from '@/lib/actions/auth'

export function ResendForm() {
  const [state, action] = useActionState(resendConfirmation, {})
  return (
    <form action={action} className="space-y-4">
      <FormMessage state={state} />
      <Field name="email" label="Correo de la cuenta" type="email" state={state} autoComplete="email" required maxLength={254} />
      <SubmitButton pendingLabel="Enviando…" className="button w-full py-2.5">Enviar enlace nuevo</SubmitButton>
    </form>
  )
}
