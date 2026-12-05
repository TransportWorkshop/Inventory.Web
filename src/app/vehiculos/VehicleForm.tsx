'use client'

import { useActionState } from 'react'
import { Field, FormMessage, SubmitButton } from '@/components/forms'
import { createVehicle } from '@/lib/actions/workshop'

export function VehicleForm() {
  const [state, action] = useActionState(createVehicle, {})
  const fieldState = { ...state, values: state.ok ? {} : state.values }
  return (
    <form action={action} className="mt-4 space-y-4">
      <FormMessage state={state} />
      <Field name="plate" label="Patente" state={fieldState} required maxLength={20} pattern="[A-Za-z0-9\-]+" hint="Letras, números y guiones." />
      <Field name="internalNumber" label="Número interno" state={fieldState} required maxLength={50} />
      <Field name="brand" label="Marca" state={fieldState} required maxLength={100} />
      <Field name="model" label="Modelo" state={fieldState} required maxLength={100} />
      <SubmitButton pendingLabel="Registrando…">Registrar vehículo</SubmitButton>
    </form>
  )
}
