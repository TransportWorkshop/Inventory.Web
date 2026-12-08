'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { Field, FormMessage, SubmitButton } from '@/components/forms'
import { register } from '@/lib/actions/auth'

export function RegisterForm() {
  const [state, action] = useActionState(register, {})
  if (state.ok) {
    return (
      <div className="space-y-3">
        <FormMessage state={state} />
        <p className="text-ink-soft">¿No le llegó? <Link href="/confirmar" className="font-medium text-accent underline underline-offset-2">Pida un enlace nuevo</Link>.</p>
      </div>
    )
  }
  return (
    <form action={action} className="space-y-4">
      <FormMessage state={state} />
      <Field name="displayName" label="Nombre y apellido" state={state} autoComplete="name" required maxLength={100} />
      <Field
        name="userName"
        label="Nombre de usuario"
        state={state}
        autoComplete="username"
        required
        minLength={3}
        maxLength={50}
        pattern="[A-Za-z0-9._\-]+"
        hint="Entre 3 y 50 caracteres: letras, números, puntos y guiones."
      />
      <Field name="email" label="Correo" type="email" state={state} autoComplete="email" required maxLength={254} />
      <Field name="password" label="Contraseña" type="password" state={state} autoComplete="new-password" required minLength={12} maxLength={256} hint="Al menos 12 caracteres." />
      <Field name="confirmation" label="Repita la contraseña" type="password" state={state} autoComplete="new-password" required minLength={12} maxLength={256} />
      <SubmitButton pendingLabel="Creando cuenta…" className="button w-full py-2.5">Crear cuenta</SubmitButton>
    </form>
  )
}
