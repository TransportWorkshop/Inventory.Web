import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthCard } from '@/components/AuthCard'
import { SubmitButton } from '@/components/forms'
import { confirmEmail } from '@/lib/actions/auth'
import { ResendForm } from './ResendForm'

export const metadata: Metadata = { title: 'Confirmar correo' }

export default async function ConfirmPage({ searchParams }: { searchParams: Promise<{ usuario?: string; codigo?: string; estado?: string }> }) {
  const { usuario, codigo, estado } = await searchParams
  const hasLink = Boolean(usuario && codigo && /^[0-9a-f-]{36}$/i.test(usuario) && codigo.length <= 2000)
  const footer = <>¿Ya confirmó su correo? <Link href="/login" className="font-medium text-accent underline underline-offset-2">Ingrese</Link>.</>

  if (hasLink) {
    return (
      <AuthCard title="Confirmar correo" intro="Confirme que esta dirección es suya para activar la cuenta." footer={footer}>
        <form action={confirmEmail}>
          <input type="hidden" name="userId" value={usuario} />
          <input type="hidden" name="code" value={codigo} />
          <SubmitButton pendingLabel="Confirmando…" className="button w-full py-2.5">Confirmar mi correo</SubmitButton>
        </form>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Pedir un enlace nuevo"
      intro="Le enviaremos otro correo para confirmar su cuenta. El enlace vence en 24 horas."
      notice={estado === 'invalido' && (
        <p role="alert" className="rounded border-l-4 border-alert bg-bench px-3 py-2 font-medium text-alert">
          El enlace de confirmación no es válido o venció. Pida uno nuevo.
        </p>
      )}
      footer={footer}
    >
      <ResendForm />
    </AuthCard>
  )
}
