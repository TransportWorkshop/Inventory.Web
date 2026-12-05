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

export function toFormState(error: unknown, values: Record<string, string>): FormState {
  if (error instanceof ApiError) {
    return { message: error.message, errors: error.errors, values }
  }
  throw error
}
