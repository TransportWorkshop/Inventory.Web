import 'server-only'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export const sessionCookie = 'inventory_session'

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
  const token = (await cookies()).get(sessionCookie)?.value
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')
  if (init.body !== undefined) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)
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
  return (response.status === 204 ? undefined : await response.json()) as T
}

export async function apiGetIfAuthenticated<T>(path: string): Promise<T | null> {
  const response = await send(path, { method: 'GET' })
  if (response.status === 401) return null
  if (!response.ok) throw await toError(response)
  return (await response.json()) as T
}
