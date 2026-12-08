'use client'

import { useActionState } from 'react'
import { Field, FormMessage, SubmitButton } from '@/components/forms'
import { saveBranch, saveClient, saveCompany } from '@/lib/actions/organization'
import type { Branch, Client, Company, FormState } from '@/lib/types'

function EnabledField({ checked, label }: { checked: boolean; label: string }) {
  return (
    <label className="flex items-center gap-2">
      <input type="checkbox" name="isEnabled" defaultChecked={checked} className="size-4 accent-workshop" />
      {label}
    </label>
  )
}

function fieldsFor(state: FormState): FormState {
  return { ...state, values: state.ok && !state.values?.name ? {} : state.values }
}

export function CompanyForm({ company }: { company?: Company }) {
  const [state, action] = useActionState(saveCompany.bind(null, company?.id ?? null), {})
  const prefix = company ? `company-${String(company.id)}-` : 'company-'
  return (
    <form action={action} className="space-y-3">
      <FormMessage state={state} />
      <Field name="name" id={`${prefix}name`} label="Nombre de la empresa" state={fieldsFor(state)} defaultValue={company?.name} required maxLength={100} />
      {company && <EnabledField checked={company.isEnabled} label="Empresa habilitada" />}
      <SubmitButton pendingLabel="Guardando…" className={company ? 'button-quiet' : 'button'}>{company ? 'Guardar empresa' : 'Crear empresa'}</SubmitButton>
    </form>
  )
}

export function BranchForm({ companyId, branch }: { companyId: number; branch?: Branch }) {
  const [state, action] = useActionState(saveBranch.bind(null, companyId, branch?.id ?? null), {})
  const prefix = branch ? `branch-${String(branch.id)}-` : `company-${String(companyId)}-branch-`
  return (
    <form action={action} className="space-y-3">
      <FormMessage state={state} />
      <Field name="name" id={`${prefix}name`} label="Nombre del local" state={fieldsFor(state)} defaultValue={branch?.name} required maxLength={100} />
      <Field name="address" id={`${prefix}address`} label="Dirección" state={fieldsFor(state)} defaultValue={branch?.address ?? undefined} maxLength={200} />
      {branch && <EnabledField checked={branch.isEnabled} label="Local habilitado" />}
      <SubmitButton pendingLabel="Guardando…" className="button-quiet">{branch ? 'Guardar local' : 'Agregar local'}</SubmitButton>
    </form>
  )
}

export function ClientForm({ client }: { client?: Client }) {
  const [state, action] = useActionState(saveClient.bind(null, client?.id ?? null), {})
  const fields = fieldsFor(state)
  return (
    <form action={action} className="mt-4 space-y-4">
      <FormMessage state={state} />
      <Field name="name" label="Razón social" state={fields} defaultValue={client?.name} required maxLength={150} />
      <Field name="taxId" label="CUIT" state={fields} defaultValue={client?.taxId ?? undefined} maxLength={20} pattern="[0-9\-]*" hint="Opcional. Números y guiones." inputMode="numeric" />
      <Field name="contact" label="Contacto" state={fields} defaultValue={client?.contact ?? undefined} maxLength={200} hint="Opcional. Persona, teléfono o correo." />
      {client && <EnabledField checked={client.isEnabled} label="Cliente habilitado" />}
      <SubmitButton pendingLabel="Guardando…">{client ? 'Guardar cambios' : 'Registrar cliente'}</SubmitButton>
    </form>
  )
}
