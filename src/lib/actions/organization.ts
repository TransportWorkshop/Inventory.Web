'use server'

import { revalidatePath } from 'next/cache'
import { apiSend } from '../api'
import { readFields, requireFields, toFormState } from '../forms'
import type { FormState } from '../types'

function enabled(formData: FormData, id: number | null): boolean {
  return id === null || formData.get('isEnabled') === 'on'
}

async function save(method: 'POST' | 'PUT', path: string, body: object, values: Record<string, string>, paths: string[], message: string): Promise<FormState> {
  try {
    await apiSend(method, path, body)
  } catch (error) {
    return toFormState(error, values, ['name'])
  }
  paths.forEach((path) => { revalidatePath(path) })
  return { ok: true, message, values: method === 'PUT' ? values : {} }
}

export async function saveCompany(id: number | null, _state: FormState, formData: FormData): Promise<FormState> {
  const values = readFields(formData, ['name'])
  const missing = requireFields(values, ['name'])
  if (missing) return missing
  const body = { ...values, isEnabled: enabled(formData, id) }
  return id === null
    ? save('POST', '/api/companies', body, values, ['/admin/empresas'], `Empresa «${values.name ?? ''}» creada.`)
    : save('PUT', `/api/companies/${String(id)}`, body, values, ['/admin/empresas'], 'Empresa guardada.')
}

export async function saveBranch(companyId: number, id: number | null, _state: FormState, formData: FormData): Promise<FormState> {
  const values = readFields(formData, ['name', 'address'])
  const missing = requireFields(values, ['name'])
  if (missing) return missing
  const body = { name: values.name, address: values.address || null, isEnabled: enabled(formData, id) }
  return id === null
    ? save('POST', `/api/companies/${String(companyId)}/branches`, body, values, ['/admin/empresas'], `Local «${values.name ?? ''}» creado.`)
    : save('PUT', `/api/branches/${String(id)}`, body, values, ['/admin/empresas'], 'Local guardado.')
}

export async function saveClient(id: number | null, _state: FormState, formData: FormData): Promise<FormState> {
  const values = readFields(formData, ['name', 'taxId', 'contact'])
  const missing = requireFields(values, ['name'])
  if (missing) return missing
  const body = { name: values.name, taxId: values.taxId || null, contact: values.contact || null, isEnabled: enabled(formData, id) }
  return id === null
    ? save('POST', '/api/clients', body, values, ['/clientes'], `Cliente «${values.name ?? ''}» registrado.`)
    : save('PUT', `/api/clients/${String(id)}`, body, values, ['/clientes', `/clientes/${String(id)}`], 'Cliente guardado.')
}
