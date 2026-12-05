'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { apiSend, sessionCookie } from '../api'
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
    await startSession(values.userName ?? '', password)
  } catch (error) {
    return toFormState(error, values)
  }
  redirect('/')
}

export async function logout(): Promise<void> {
  const store = await cookies()
  store.delete(sessionCookie)
  redirect('/login')
}
