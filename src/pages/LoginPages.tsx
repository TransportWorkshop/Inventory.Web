export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form className="w-full max-w-sm space-y-4 rounded-lg border border-border bg-surface p-6">
        <h1>Iniciar sesión</h1>

        <label className="block">
          Usuario
          <input
            className="mt-1 w-full rounded-md border border-border px-3 py-2"
            name="username"
            type="text"
            autoComplete="username"
            required
          />
        </label>

        <label className="block">
          Contraseña
          <input
            className="mt-1 w-full rounded-md border border-border px-3 py-2"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>

        <button className="w-full rounded-md bg-primary px-4 py-2 text-on-primary" type="submit" disabled>
          Ingresar
        </button>
      </form>
    </main>
  )
}
