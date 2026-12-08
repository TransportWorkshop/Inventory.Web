import 'server-only'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { maxExportItems } from './movements'

export const sessionCookie = 'inventory_session'
export const branchCookie = 'inventory_branch'

const baseUrl = process.env.API_BASE_URL ?? 'http://localhost:5080'

type Problem = {
  title?: string
  status?: number
  errors?: Record<string, string[]>
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly errors: Record<string, string[]> = {},
  ) {
    super(message)
  }
}

async function send(path: string, init: RequestInit): Promise<Response> {
  const store = await cookies()
  const token = store.get(sessionCookie)?.value
  const branch = store.get(branchCookie)?.value
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')
  if (init.body !== undefined) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (branch) headers.set('X-Branch-Id', branch)
  try {
    return await fetch(`${baseUrl}${path}`, { ...init, headers, cache: 'no-store' })
  } catch {
    throw new ApiError(503, 'No se pudo conectar con la API. Verifique que esté en ejecución.')
  }
}

async function toError(response: Response): Promise<ApiError> {
  const problem = (await response.json().catch(() => ({}))) as Problem
  return new ApiError(response.status, problem.title ?? 'La API respondió con un error inesperado.', problem.errors)
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await send(path, { method: 'GET' })
  if (response.status === 401) redirect('/login?motivo=sesion')
  if (!response.ok) throw await toError(response)
  return (await response.json()) as T
}

const exportPageSize = 100

export type AllItems<T> = { items: T[]; total: number; complete: boolean }

export async function apiGetAll<T>(path: string): Promise<AllItems<T>> {
  const separator = path.includes('?') ? '&' : '?'
  const items: T[] = []
  let total = 0
  for (let page = 1; page <= maxExportItems / exportPageSize; page++) {
    const result = await apiGet<{ items: T[]; total: number }>(`${path}${separator}page=${String(page)}&pageSize=${String(exportPageSize)}`)
    items.push(...result.items)
    total = result.total
    if (items.length >= total || result.items.length === 0) break
  }
  return { items, total, complete: items.length >= total }
}

export async function apiFind<T>(path: string): Promise<T | null> {
  const response = await send(path, { method: 'GET' })
  if (response.status === 401) redirect('/login?motivo=sesion')
  if (response.status === 404) return null
  if (!response.ok) throw await toError(response)
  return (await response.json()) as T
}

export async function apiSend<T = undefined>(method: 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<T> {
  const response = await send(path, { method, body: body === undefined ? undefined : JSON.stringify(body) })
  if (!response.ok) throw await toError(response)
  const text = await response.text()
  return (text ? JSON.parse(text) : undefined) as T
}

export async function apiGetIfAuthenticated<T>(path: string): Promise<T | null> {
  const response = await send(path, { method: 'GET' })
  if (response.status === 401) return null
  if (!response.ok) throw await toError(response)
  return (await response.json()) as T
}
