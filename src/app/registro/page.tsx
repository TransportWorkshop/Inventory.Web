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
      intro="Las cuentas nuevas pueden consultar el inventario. Le enviaremos un correo para confirmar la dirección; un administrador puede asignar más permisos."
      footer={<>¿Ya tiene cuenta? <Link href="/login" className="font-medium text-accent underline underline-offset-2">Ingrese</Link>.</>}
    >
      <RegisterForm />
    </AuthCard>
  )
}
