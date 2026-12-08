import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AuthCard } from '@/components/AuthCard'
import { getCurrentUser } from '@/lib/session'
import { RegisterForm } from './RegisterForm'

export const metadata: Metadata = { title: 'Crear cuenta' }

export default async function RegisterPage() {
  if (await getCurrentUser()) redirect('/')

  return (
    <AuthCard
      title="Crear cuenta"
      intro="Un administrador o gerente revisará su solicitud y asignará su local antes de habilitar el acceso."
      footer={<>¿Ya tiene cuenta? <Link href="/login" className="font-medium text-accent underline underline-offset-2">Ingrese</Link>.</>}
    >
      <RegisterForm />
    </AuthCard>
  )
}
