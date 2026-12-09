'use client'

import { useActionState } from 'react'
import { FormMessage, SubmitButton } from '@/components/forms'
import { approveRegistration } from '@/lib/actions/admin'
import type { Branch } from '@/lib/types'

export function ApprovalForm({ userId, branches, selected }: { userId: string; branches: Branch[]; selected: number[] }) {
  const [state, action] = useActionState(approveRegistration.bind(null, userId), {})
  return (
    <form action={action} className="flex min-w-0 flex-1 flex-wrap items-end gap-2">
      <div className="min-w-48 flex-1 space-y-1">
        <label htmlFor={`branch-${userId}`} className="block text-sm font-medium">Local para aprobar</label>
        <select id={`branch-${userId}`} name="branchId" className="field" defaultValue={selected[0] ?? ''} required>
          <option value="">Seleccione un local</option>
          {branches.filter((branch) => branch.isEnabled).map((branch) => <option key={branch.id} value={branch.id}>{branch.companyName} · {branch.name}</option>)}
        </select>
      </div>
      <SubmitButton pendingLabel="Aprobando…">Aprobar</SubmitButton>
      <FormMessage state={state} />
    </form>
  )
}
