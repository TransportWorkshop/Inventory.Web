'use client'

import { useActionState, useState } from 'react'
import { FormMessage, SubmitButton } from '@/components/forms'
import { reverseMovement } from '@/lib/actions/inventory'

export function ReversalForm({ movementId, partId }: { movementId: number; partId: number }) {
  const [open, setOpen] = useState(false)
  const [state, action] = useActionState(reverseMovement.bind(null, movementId, partId), {})
  const inputId = `reversal-${String(movementId)}`

  if (!open) {
    return (
      <button type="button" className="button-quiet mt-2 px-3 py-1 text-sm" onClick={() => { setOpen(true) }}>
        Revertir
      </button>
    )
  }

  return (
    <form action={action} className="appear mt-2 space-y-2 rounded border border-line bg-bench/50 p-3">
      <FormMessage state={state} />
      <label htmlFor={inputId} className="block text-sm font-medium">Motivo de la reversión</label>
      <input
        id={inputId}
        name="reason"
        required
        maxLength={500}
        autoFocus
        className="field"
        aria-invalid={state.errors?.reason ? true : undefined}
      />
      <div className="flex gap-2">
        <SubmitButton pendingLabel="Revirtiendo…" className="button-danger">Confirmar reversión</SubmitButton>
        <button type="button" className="button-quiet" onClick={() => { setOpen(false) }}>Cancelar</button>
      </div>
    </form>
  )
}
