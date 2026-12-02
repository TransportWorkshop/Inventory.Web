const baseUrl = import.meta.env.VITE_API_BASE_URL ?? ''
const requestTimeoutMs = 70_000
const connectionErrorMessage = 'No se pudo conectar con el servidor.'
const gatewayStatuses = [502, 504]

export class ApiError extends Error {
  readonly status: number | null

  constructor(message: string, status: number | null) {
    super(message)
    this.status = status
  }
}

export async function apiGet<T>(path: string, signal: AbortSignal): Promise<T> {
  let response: Response

  try {
    response = await fetch(`${baseUrl}${path}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.any([signal, AbortSignal.timeout(requestTimeoutMs)]),
    })
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === 'TimeoutError'
    throw new ApiError(timedOut ? 'El servidor no respondió a tiempo.' : connectionErrorMessage, null)
  }

  if (gatewayStatuses.includes(response.status)) {
    throw new ApiError(connectionErrorMessage, response.status)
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
