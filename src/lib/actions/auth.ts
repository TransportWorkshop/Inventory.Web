'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { ApiError, apiSend, branchCookie, sessionCookie } from '../api'
import { readFields, readText, requireFields, toFormState } from '../forms'
import type { FormState, LoginResponse } from '../types'

async function startSession(identifier: string, password: string): Promise<void> {
  const login = await apiSend<LoginResponse>('POST', '/api/auth/login', { identifier, password })
  const store = await cookies()
  store.set(sessionCookie, login.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: new Date(login.expiresAt),
  })
}

function safeNext(value: FormDataEntryValue | null): string {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : '/'
}

export async function login(_state: FormState, formData: FormData): Promise<FormState> {
  const values = readFields(formData, ['identifier'])
  const password = readText(formData, 'password')
  const missing = requireFields({ ...values, password }, ['identifier', 'password'])
  if (missing) return { ...missing, values }
  try {
    await startSession(values.identifier ?? '', password)
  } catch (error) {
    return toFormState(error, values)
  }
  redirect(safeNext(formData.get('next')))
}

export async function register(_state: FormState, formData: FormData): Promise<FormState> {
  const values = readFields(formData, ['displayName', 'userName', 'email'])
  const password = readText(formData, 'password')
  const confirmation = readText(formData, 'confirmation')
  const missing = requireFields({ ...values, password }, ['displayName', 'userName', 'email', 'password'])
  if (missing) return { ...missing, values }
  if (password !== confirmation) {
    return { message: 'Revise los campos marcados.', errors: { confirmation: ['Las contraseñas no coinciden.'] }, values }
  }
  try {
    await apiSend('POST', '/api/auth/register', { ...values, password })
  } catch (error) {
    return toFormState(error, values)
  }
  return { ok: true, message: `Le enviamos un correo a ${values.email ?? ''}. Abra el enlace para activar su cuenta; vence en 24 horas.` }
}

export async function confirmEmail(formData: FormData): Promise<void> {
  const userId = readText(formData, 'userId')
  const code = readText(formData, 'code')
  try {
    await apiSend('POST', '/api/auth/confirm-email', { userId, code })
  } catch (error) {
    if (error instanceof ApiError && error.status < 500) redirect('/confirmar?estado=invalido')
    throw error
  }
  redirect('/login?motivo=confirmado')
}

export async function resendConfirmation(_state: FormState, formData: FormData): Promise<FormState> {
  const values = readFields(formData, ['email'])
  const missing = requireFields(values, ['email'])
  if (missing) return missing
  try {
    await apiSend('POST', '/api/auth/resend-confirmation', values)
  } catch (error) {
    return toFormState(error, values)
  }
  return { ok: true, message: 'Si la cuenta existe y falta confirmarla, le enviamos un enlace nuevo. Revise también la carpeta de correo no deseado.' }
}

export async function logout(): Promise<void> {
  const store = await cookies()
  store.delete(sessionCookie)
  store.delete(branchCookie)
  redirect('/login')
}

export async function selectBranch(formData: FormData): Promise<void> {
  const branchId = readText(formData, 'branchId')
  if (!/^\d+$/.test(branchId)) return
  const store = await cookies()
  store.set(branchCookie, branchId, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' })
  revalidatePath('/', 'layout')
}
