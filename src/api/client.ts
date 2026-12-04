import { clearToken, getToken } from '../auth/token'

const requestTimeoutMs = 10_000
const connectionErrorMessage = 'No se pudo conectar con el servidor.'
const gatewayStatuses = [502, 504]
const unauthorizedListeners = new Set<() => void>()

export class ApiError extends Error {
  readonly status: number | null

  constructor(message: string, status: number | null) {
    super(message)
    this.status = status
  }
}

export function subscribeToUnauthorized(listener: () => void): () => void {
  unauthorizedListeners.add(listener)

  return () => {
    unauthorizedListeners.delete(listener)
  }
}

export function apiGet<T>(path: string, signal: AbortSignal): Promise<T> {
  return apiRequest<T>(path, signal, {})
}

export function apiPost<T>(path: string, body: unknown, signal: AbortSignal): Promise<T> {
  return apiRequest<T>(path, signal, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

async function apiRequest<T>(path: string, signal: AbortSignal, init: RequestInit): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')

  const token = getToken()
  if (token !== null) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  let response: Response

  try {
    response = await fetch(path, {
      ...init,
      headers,
      signal: AbortSignal.any([signal, AbortSignal.timeout(requestTimeoutMs)]),
    })
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === 'TimeoutError'
    throw new ApiError(timedOut ? 'El servidor no respondió a tiempo.' : connectionErrorMessage, null)
  }

  if (gatewayStatuses.includes(response.status)) {
    throw new ApiError(connectionErrorMessage, response.status)
  }

  if (response.status === 401) {
    clearToken()
    for (const listener of unauthorizedListeners) {
      listener()
    }
  }

  if (!response.ok) {
    const problem = (await response.json().catch(() => null)) as { title?: string } | null
    throw new ApiError(
      problem?.title ?? `El servidor respondió con el código ${String(response.status)}.`,
      response.status,
    )
  }

  return (await response.json()) as T
}

