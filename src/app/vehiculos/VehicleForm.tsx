'use client'

import { useActionState } from 'react'
import { Field, FormMessage, SelectField, SubmitButton } from '@/components/forms'
import { createVehicle, updateVehicle } from '@/lib/actions/workshop'
import type { Client, Vehicle } from '@/lib/types'

export function VehicleForm({ clients, vehicle }: { clients: Client[]; vehicle?: Vehicle }) {
  const [state, action] = useActionState(vehicle ? updateVehicle.bind(null, vehicle.id) : createVehicle, {})
  const fieldState = { ...state, values: state.ok && !vehicle ? {} : state.values }
  const options: { id: number; name: string }[] = vehicle?.clientId && vehicle.clientName && !clients.some((client) => client.id === vehicle.clientId)
    ? [...clients, { id: vehicle.clientId, name: `${vehicle.clientName} (deshabilitado)` }]
    : clients
  return (
    <form action={action} className="mt-4 space-y-4">
      <FormMessage state={state} />
      <Field name="plate" label="Patente" state={fieldState} defaultValue={vehicle?.plate} required maxLength={20} pattern="[A-Za-z0-9\-]+" hint="Letras, números y guiones." />
      <Field name="internalNumber" label="Número interno" state={fieldState} defaultValue={vehicle?.internalNumber} required maxLength={50} />
      <Field name="brand" label="Marca" state={fieldState} defaultValue={vehicle?.brand} required maxLength={100} />
      <Field name="model" label="Modelo" state={fieldState} defaultValue={vehicle?.model} required maxLength={100} />
      {options.length > 0 && (
        <SelectField name="clientId" label="Propietario" state={fieldState} defaultValue={vehicle?.clientId ? String(vehicle.clientId) : ''}>
          <option value="">Flota propia</option>
          {options.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}
        </SelectField>
      )}
      {vehicle && (
        <label className="flex items-center gap-2">
          <input type="checkbox" name="isEnabled" defaultChecked={vehicle.isEnabled} className="size-4 accent-workshop" />
          Habilitado para nuevas órdenes
        </label>
      )}
      <SubmitButton pendingLabel={vehicle ? 'Guardando…' : 'Registrando…'}>{vehicle ? 'Guardar vehículo' : 'Registrar vehículo'}</SubmitButton>
    </form>
  )
}
