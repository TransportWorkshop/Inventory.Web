'use client'

import { useActionState, useState } from 'react'
import { Field, FormMessage, SelectField, SubmitButton } from '@/components/forms'
import { statusLabels } from '@/components/display'
import { registerMovement } from '@/lib/actions/inventory'
import type { WorkOrder } from '@/lib/types'

const hints: Record<string, string> = {
  Entry: 'Suma unidades al stock, por ejemplo por una compra.',
  Exit: 'Descuenta unidades usadas en una orden abierta o en curso.',
  Adjustment: 'Corrige el stock tras un conteo. Use valores negativos para descontar.',
}

export function MovementForm({ partId, unit, orders }: { partId: number; unit: string; orders: WorkOrder[] }) {
  const [state, action] = useActionState(registerMovement.bind(null, partId), {})
  const [type, setType] = useState(state.values?.type ?? 'Entry')

  return (
    <form action={action} className="mt-4 space-y-4">
      <FormMessage state={state} />
      <fieldset className="space-y-2">
        <legend className="font-medium">Tipo</legend>
        <div className="grid grid-cols-3 gap-2">
          {(['Entry', 'Exit', 'Adjustment'] as const).map((option) => (
            <label key={option} className="flex cursor-pointer items-center justify-center rounded border border-line px-2 py-2 text-sm has-[:checked]:border-steel has-[:checked]:bg-signal has-[:checked]:font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-workshop">
              <input type="radio" name="type" value={option} checked={type === option} onChange={() => { setType(option) }} className="sr-only" />
              {option === 'Entry' ? 'Entrada' : option === 'Exit' ? 'Salida' : 'Ajuste'}
            </label>
          ))}
        </div>
        <p className="text-sm text-steel-soft">{hints[type]}</p>
      </fieldset>
      <Field
        name="quantity"
        label={`Cantidad (${unit})`}
        type="number"
        inputMode="numeric"
        step={1}
        min={type === 'Adjustment' ? -1000000 : 1}
        max={1000000}
        state={state}
        required
      />
      {type === 'Exit' && (
        orders.length === 0 ? (
          <p role="alert" className="text-sm text-alert">No hay órdenes abiertas o en curso. Abra una orden antes de registrar una salida.</p>
        ) : (
          <SelectField name="workOrderId" label="Orden de trabajo" state={state} defaultValue="" required>
            <option value="">Seleccione una orden</option>
            {orders.map((order) => (
              <option key={order.id} value={order.id}>Orden {order.id}, {order.vehiclePlate} ({statusLabels[order.status].toLowerCase()})</option>
            ))}
          </SelectField>
        )
      )}
      <Field name="reason" label="Motivo" state={state} required maxLength={500} />
      <SubmitButton pendingLabel="Registrando…">Registrar movimiento</SubmitButton>
    </form>
  )
}
