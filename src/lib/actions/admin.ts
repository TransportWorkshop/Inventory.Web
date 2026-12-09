'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { apiGet, apiSend } from '../api'
import { readFields, readText, requireFields, toFormState } from '../forms'
import type { FormState, ManagedUser } from '../types'

const accountFields = ['displayName', 'userName', 'email']

function readRoles(formData: FormData): string[] {
  return formData.getAll('roles').filter((role): role is string => typeof role === 'string')
}

function readBranchIds(formData: FormData): number[] {
  return formData.getAll('branchIds').map(Number).filter((id) => Number.isInteger(id) && id > 0)
}

function checkRoles(roles: string[], values: Record<string, string>): FormState | null {
  return roles.length === 0 ? { message: 'Revise los campos marcados.', errors: { roles: ['Asigne al menos un rol.'] }, values } : null
}

export async function createUser(_state: FormState, formData: FormData): Promise<FormState> {
  const roles = readRoles(formData)
  const branchIds = readBranchIds(formData)
  const values = { ...readFields(formData, accountFields), roles: roles.join(','), branchIds: branchIds.join(',') }
  const password = readText(formData, 'password')
  const missing = requireFields({ ...values, password }, [...accountFields, 'password']) ?? checkRoles(roles, values)
  if (missing) return { ...missing, values }

  let created: ManagedUser
  try {
    created = await apiSend<ManagedUser>('POST', '/api/users', { ...values, password, roles, branchIds })
  } catch (error) {
    return toFormState(error, values, ['userName', 'email'])
  }
  revalidatePath('/admin/usuarios')
  redirect(`/admin/usuarios/${created.id}`)
}

export async function updateUser(id: string, _state: FormState, formData: FormData): Promise<FormState> {
  const roles = readRoles(formData)
  const branchIds = readBranchIds(formData)
  const values = { ...readFields(formData, accountFields), roles: roles.join(','), branchIds: branchIds.join(',') }
  const missing = requireFields(values, accountFields) ?? checkRoles(roles, values)
  if (missing) return missing
  try {
    await apiSend('PUT', `/api/users/${id}`, { ...values, roles, branchIds })
  } catch (error) {
    return toFormState(error, values)
  }
  revalidatePath('/admin/usuarios')
  return { ok: true, message: 'Cambios guardados.', values }
}

export async function setUserStatus(id: string, isEnabled: boolean): Promise<FormState> {
  try {
    await apiSend('PUT', `/api/users/${id}/status`, { isEnabled })
  } catch (error) {
    return toFormState(error, {})
  }
  revalidatePath('/admin/usuarios')
  return { ok: true }
}

export async function reviewRegistration(id: string, approve: boolean): Promise<FormState> {
  try {
    await apiSend('PUT', `/api/users/${id}/approval/${String(approve)}`)
  } catch (error) {
    return toFormState(error, {})
  }
  revalidatePath('/admin/usuarios')
  return { ok: true }
}

export async function approveRegistration(id: string, _state: FormState, formData: FormData): Promise<FormState> {
  const branchId = Number(readText(formData, 'branchId'))
  if (!Number.isInteger(branchId) || branchId <= 0) return { message: 'Seleccione un local.' }
  try {
    const user = await apiGet<ManagedUser>(`/api/users/${id}`)
    if (user.approvalStatus !== 'Pending') return { message: 'Esta solicitud ya fue revisada.' }
    await apiSend('PUT', `/api/users/${id}`, { displayName: user.displayName, userName: user.userName, email: user.email, roles: user.roles, branchIds: [...new Set([...user.branchIds, branchId])] })
  } catch (error) {
    return toFormState(error, {})
  }
  try {
    await apiSend('PUT', `/api/users/${id}/approval/true`)
  } catch (error) {
    revalidatePath('/admin/usuarios')
    const result = toFormState(error, {})
    return { ...result, message: `Se asignó el local, pero no se aprobó la cuenta. ${result.message ?? 'Intente nuevamente.'}` }
  }
  revalidatePath('/admin/usuarios')
  return { ok: true, message: 'Cuenta aprobada.' }
}

export async function changeUserPassword(id: string, _state: FormState, formData: FormData): Promise<FormState> {
  const password = readText(formData, 'password')
  const confirmation = readText(formData, 'confirmation')
  const missing = requireFields({ password, confirmation }, ['password', 'confirmation'])
  if (missing) return { ...missing, values: {} }
  if (password !== confirmation) return { message: 'Revise los campos marcados.', errors: { confirmation: ['Las contraseñas no coinciden.'] } }
  try {
    await apiSend('PUT', `/api/users/${id}/password`, { password })
  } catch (error) {
    return toFormState(error, {})
  }
  return { ok: true, message: 'Contraseña actualizada. Las sesiones abiertas de esta cuenta se cerraron.' }
}

export async function createRole(_state: FormState, formData: FormData): Promise<FormState> {
  const values = readFields(formData, ['name', 'description'])
  const missing = requireFields(values, ['name', 'description'])
  if (missing) return missing
  try {
    await apiSend('POST', '/api/roles', values)
  } catch (error) {
    return toFormState(error, values, ['name'])
  }
  revalidatePath('/admin/roles')
  return { ok: true, message: `Rol «${values.name ?? ''}» creado.` }
}

export async function updateRole(id: string, _state: FormState, formData: FormData): Promise<FormState> {
  const values = readFields(formData, ['description'])
  const missing = requireFields(values, ['description'])
  if (missing) return missing
  try {
    await apiSend('PUT', `/api/roles/${id}`, values)
  } catch (error) {
    return toFormState(error, values)
  }
  revalidatePath('/admin/roles')
  return { ok: true, message: 'Descripción guardada.', values }
}
