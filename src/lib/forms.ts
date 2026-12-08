import 'server-only'
import { ApiError } from './api'
import type { FormState } from './types'

export function readText(formData: FormData, name: string): string {
  const value = formData.get(name)
  return typeof value === 'string' ? value : ''
}

export function readFields(formData: FormData, names: string[]): Record<string, string> {
  return Object.fromEntries(names.map((name) => [name, readText(formData, name).trim()]))
}

export function requireFields(values: Record<string, string>, names: string[]): FormState | null {
  const errors = Object.fromEntries(names.filter((name) => !values[name]).map((name) => [name, ['Complete este campo.']]))
  return Object.keys(errors).length > 0 ? { message: 'Revise los campos marcados.', errors, values } : null
}

export function toFormState(error: unknown, values: Record<string, string>, conflictFields: string[] = []): FormState {
  if (error instanceof ApiError) {
    const errors = Object.fromEntries(Object.entries(error.errors).map(([key, messages]) => [key.charAt(0).toLowerCase() + key.slice(1), messages]))
    if (error.status === 409) conflictFields.forEach((field) => { errors[field] = [error.message] })
    const message = Object.keys(error.errors).length > 0 ? 'Revise los campos marcados.' : error.message
    return { message, errors, values }
  }
  throw error
}
