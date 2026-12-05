import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/session'
import { RegisterForm } from './RegisterForm'

export const metadata: Metadata = { title: 'Crear cuenta' }

export default async function RegisterPage() {
  if (await getCurrentUser()) redirect('/')

  return (
    <section className="mx-auto max-w-md">
      <h1 className="text-4xl">Crear cuenta</h1>
      <p className="mt-2 text-steel-soft">Las cuentas nuevas pueden consultar el inventario. Un administrador puede asignar más permisos.</p>
      <div className="panel mt-6 p-6">
        <RegisterForm />
      </div>
      <p className="mt-4 text-steel-soft">
        ¿Ya tiene cuenta? <Link href="/login" className="text-workshop underline">Ingrese</Link>.
      </p>
    </section>
  )
}
