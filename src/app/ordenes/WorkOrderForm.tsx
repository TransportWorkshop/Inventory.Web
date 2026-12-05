'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { FormMessage, SelectField, SubmitButton } from '@/components/forms'
import { createWorkOrder } from '@/lib/actions/workshop'
import type { Vehicle } from '@/lib/types'

export function WorkOrderForm({ vehicles }: { vehicles: Vehicle[] }) {
  const [state, action] = useActionState(createWorkOrder, {})
  const fieldState = { ...state, values: state.ok ? {} : state.values }

  if (vehicles.length === 0) {
    return <p className="mt-4 text-steel-soft">Primero <Link href="/vehiculos" className="text-workshop underline">registre un vehículo habilitado</Link>.</p>
  }

  return (
    <form action={action} className="mt-4 space-y-4">
      <FormMessage state={state} />
      <SelectField name="vehicleId" label="Vehículo" state={fieldState} defaultValue="" required>
        <option value="">Seleccione un vehículo</option>
        {vehicles.map((vehicle) => (
          <option key={vehicle.id} value={vehicle.id}>{vehicle.plate}, interno {vehicle.internalNumber}</option>
        ))}
      </SelectField>
      <div className="space-y-1">
        <label htmlFor="description" className="block font-medium">Trabajo a realizar</label>
        <textarea
          id="description"
          name="description"
          rows={3}
          required
          maxLength={500}
          className="field"
          defaultValue={fieldState.values?.description}
          aria-invalid={state.errors?.description ? true : undefined}
          aria-describedby={state.errors?.description ? 'description-error' : undefined}
        />
        {state.errors?.description && <p id="description-error" className="text-sm font-medium text-alert">{state.errors.description[0]}</p>}
      </div>
      <SubmitButton pendingLabel="Abriendo…">Abrir orden</SubmitButton>
    </form>
  )
}
