import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/session'
import { LoginForm } from './LoginForm'

export const metadata: Metadata = { title: 'Ingresar' }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ motivo?: string; next?: string }> }) {
  if (await getCurrentUser()) redirect('/')
  const { motivo, next } = await searchParams

  return (
    <section className="mx-auto max-w-md">
      <h1 className="text-4xl">Ingresar al pañol</h1>
      {motivo === 'sesion' && (
        <p role="status" className="mt-4 rounded border-l-4 border-signal bg-white px-3 py-2">
          Su sesión venció o ya no es válida. Ingrese nuevamente.
        </p>
      )}
      <div className="panel mt-6 p-6">
        <LoginForm next={next ?? '/'} />
      </div>
      <p className="mt-4 text-steel-soft">
        ¿No tiene cuenta? <Link href="/registro" className="text-workshop underline">Cree una cuenta</Link>.
      </p>
    </section>
  )
}
