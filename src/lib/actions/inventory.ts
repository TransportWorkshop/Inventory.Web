'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { apiSend } from '../api'
import { readFields, requireFields, toFormState } from '../forms'
import type { FormState, Part } from '../types'

const partFields = ['code', 'name', 'description', 'categoryId', 'unit', 'location', 'minimumStock']

export async function savePart(id: number | null, _state: FormState, formData: FormData): Promise<FormState> {
  const values: Record<string, string> = { ...readFields(formData, partFields), isEnabled: formData.get('isEnabled') === 'on' ? 'on' : '' }
  const missing = requireFields(values, ['code', 'name', 'categoryId', 'unit', 'location', 'minimumStock'])
  if (missing) return missing
  const minimumStock = Number(values.minimumStock)
  if (!Number.isInteger(minimumStock) || minimumStock < 0) {
    return { message: 'Revise los campos marcados.', errors: { minimumStock: ['Ingrese un número entero mayor o igual a cero.'] }, values }
  }

  const body = { ...values, categoryId: Number(values.categoryId), minimumStock, isEnabled: values.isEnabled === 'on' }
  let partId = id
  try {
    if (id === null) partId = (await apiSend<Part>('POST', '/api/parts', body)).id
    else await apiSend('PUT', `/api/parts/${String(id)}`, body)
  } catch (error) {
    return toFormState(error, values)
  }
  revalidatePath('/repuestos')
  redirect(`/repuestos/${String(partId)}`)
}

export async function deletePart(id: number): Promise<FormState> {
  try {
    await apiSend('DELETE', `/api/parts/${String(id)}`)
  } catch (error) {
    return toFormState(error, {})
  }
  revalidatePath('/repuestos')
  redirect('/repuestos')
}

export async function registerMovement(partId: number, _state: FormState, formData: FormData): Promise<FormState> {
  const values = readFields(formData, ['type', 'quantity', 'reason', 'workOrderId'])
  const missing = requireFields(values, ['type', 'quantity', 'reason', ...(values.type === 'Exit' ? ['workOrderId'] : [])])
  if (missing) return missing
  const quantity = Number(values.quantity)
  if (!Number.isInteger(quantity) || quantity === 0) {
    return { message: 'Revise los campos marcados.', errors: { quantity: ['Ingrese un número entero distinto de cero.'] }, values }
  }

  try {
    await apiSend('POST', `/api/parts/${String(partId)}/movements`, {
      type: values.type,
      quantity,
      reason: values.reason,
      workOrderId: values.type === 'Exit' ? Number(values.workOrderId) : null,
    })
  } catch (error) {
    return toFormState(error, values)
  }
  revalidatePath(`/repuestos/${String(partId)}`)
  return { ok: true, message: 'Movimiento registrado.' }
}

export async function reverseMovement(movementId: number, partId: number, _state: FormState, formData: FormData): Promise<FormState> {
  const values = readFields(formData, ['reason'])
  const missing = requireFields(values, ['reason'])
  if (missing) return missing
  try {
    await apiSend('POST', `/api/movements/${String(movementId)}/reversal`, values)
  } catch (error) {
    return toFormState(error, values)
  }
  revalidatePath(`/repuestos/${String(partId)}`)
  return { ok: true, message: 'Movimiento revertido.' }
}
