'use client'

import { useActionState } from 'react'
import { Field, FormMessage, SubmitButton } from '@/components/forms'
import { login } from '@/lib/actions/auth'

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(login, {})
  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage state={state} />
      <input type="hidden" name="next" value={next} />
      <Field name="identifier" label="Correo o nombre de usuario" state={state} autoComplete="username" required maxLength={254} />
      <Field name="password" label="Contraseña" type="password" state={state} autoComplete="current-password" required maxLength={256} />
      <SubmitButton pendingLabel="Ingresando…" className="button w-full py-2.5">Ingresar</SubmitButton>
    </form>
  )
}
