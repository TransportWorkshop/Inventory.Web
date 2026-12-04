import { useActionState } from 'react'
import { Navigate } from 'react-router-dom'
import { login } from '../api/auth'
import { ApiError } from '../api/client'
import { useSession } from '../auth/session'

interface FormState {
  identifier: string
  error: string | null
}

const inputClass = 'mt-1 w-full rounded-md border border-border px-3 py-2'

export default function LoginPage() {

  const { user, signIn } = useSession()

  const [state, submit, isPending] = useActionState(
    async (_previous: FormState, data: FormData): Promise<FormState> => {
      const identifier = data.get('identifier')
      const password = data.get('password')

      if (typeof identifier !== 'string' || typeof password !== 'string') {
        return { identifier: '', error: 'Completá los datos.' }
      }

      try {
        const response = await login(identifier, password, new AbortController().signal)
        signIn(response.accessToken, response.user)
        return { identifier, error: null }
      } catch (error) {
        const message = error instanceof ApiError ? error.message : 'No se pudo iniciar sesión.'
        return { identifier, error: message }
      }
    },
    { identifier: '', error: null },
  )

  if (user !== null) {
    return <Navigate to="/" replace />
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form action={submit} className="w-full max-w-sm space-y-4 rounded-lg border border-border bg-surface p-6">
        <h1>Iniciar sesión</h1>

        <label className="block">
          Correo o usuario
          <input
            className={inputClass}
            name="identifier"
            type="text"
            autoComplete="username"
            defaultValue={state.identifier}
            maxLength={254}
            required
          />
        </label>

        <label className="block">
          Contraseña
          <input
            className={inputClass}
            name="password"
            type="password"
            autoComplete="current-password"
            maxLength={256}
            required
          />
        </label>

        {state.error !== null && (
          <p className="text-danger" role="alert">
            {state.error}
          </p>
        )}

        <button className="w-full rounded-md bg-primary px-4 py-2 text-on-primary" type="submit" disabled={isPending}>
          {isPending ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
    </main>
  )
}
