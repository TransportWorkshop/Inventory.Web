import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AuthCard } from '@/components/AuthCard'
import { getCurrentUser } from '@/lib/session'
import { LoginForm } from './LoginForm'

export const metadata: Metadata = { title: 'Ingresar' }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ motivo?: string; next?: string }> }) {
  if (await getCurrentUser()) redirect('/')
  const { motivo, next } = await searchParams

  return (
    <AuthCard
      title="Ingresar al pañol"
      intro="Consulte el stock, registre movimientos y siga las órdenes de trabajo del taller."
      notice={motivo === 'sesion' ? (
        <p role="status" className="rounded border-l-4 border-signal bg-bench px-3 py-2">
          Su sesión venció o ya no es válida. Ingrese nuevamente.
        </p>
      ) : undefined}
      footer={<>¿No tiene cuenta? <Link href="/registro" className="font-medium text-accent underline underline-offset-2">Cree una cuenta</Link>.</>}
    >
      <LoginForm next={next ?? '/'} />
    </AuthCard>
  )
}
