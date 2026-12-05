'use server'

import { revalidatePath } from 'next/cache'
import { apiSend } from '../api'
import { readFields, requireFields, toFormState } from '../forms'
import type { FormState, WorkOrderStatus } from '../types'

export async function createCategory(_state: FormState, formData: FormData): Promise<FormState> {
  const values = readFields(formData, ['name'])
  const missing = requireFields(values, ['name'])
  if (missing) return missing
  try {
    await apiSend('POST', '/api/categories', values)
  } catch (error) {
    return toFormState(error, values)
  }
  revalidatePath('/categorias')
  return { ok: true, message: `Categoría «${values.name ?? ''}» creada.` }
}

export async function setCategoryStatus(id: number, isEnabled: boolean): Promise<FormState> {
  try {
    await apiSend('PUT', `/api/categories/${String(id)}/status`, { isEnabled })
  } catch (error) {
    return toFormState(error, {})
  }
  revalidatePath('/categorias')
  return { ok: true }
}

export async function createVehicle(_state: FormState, formData: FormData): Promise<FormState> {
  const values = readFields(formData, ['plate', 'internalNumber', 'brand', 'model'])
  const missing = requireFields(values, ['plate', 'internalNumber', 'brand', 'model'])
  if (missing) return missing
  try {
    await apiSend('POST', '/api/vehicles', { ...values, isEnabled: true })
  } catch (error) {
    return toFormState(error, values)
  }
  revalidatePath('/vehiculos')
  return { ok: true, message: `Vehículo ${values.plate?.toUpperCase() ?? ''} registrado.` }
}

export async function createWorkOrder(_state: FormState, formData: FormData): Promise<FormState> {
  const values = readFields(formData, ['vehicleId', 'description'])
  const missing = requireFields(values, ['vehicleId', 'description'])
  if (missing) return missing
  try {
    await apiSend('POST', '/api/work-orders', { vehicleId: Number(values.vehicleId), description: values.description })
  } catch (error) {
    return toFormState(error, values)
  }
  revalidatePath('/ordenes')
  return { ok: true, message: 'Orden de trabajo abierta.' }
}

export async function changeWorkOrderStatus(id: number, status: WorkOrderStatus): Promise<FormState> {
  try {
    await apiSend('PUT', `/api/work-orders/${String(id)}/status`, { status })
  } catch (error) {
    return toFormState(error, {})
  }
  revalidatePath('/ordenes')
  return { ok: true }
}
