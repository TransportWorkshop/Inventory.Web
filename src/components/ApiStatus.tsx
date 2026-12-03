import { useEffect, useState } from 'react'
import { ApiError } from '../api/client'
import { getHealth, getReadiness } from '../api/health'

type Status =
  | { kind: 'checking' }
  | { kind: 'online' }
  | { kind: 'degraded'; message: string }
  | { kind: 'offline'; message: string }

const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : 'Error inesperado al consultar el servidor.'

async function checkApi(signal: AbortSignal): Promise<Status> {
  try {
    await getHealth(signal)
  } catch (error) {
    return { kind: 'offline', message: errorMessage(error) }
  }

  try {
    await getReadiness(signal)
    return { kind: 'online' }
  } catch (error) {
    return { kind: 'degraded', message: errorMessage(error) }
  }
}

function useApiStatus() {
  const [status, setStatus] = useState<Status>({ kind: 'checking' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    void checkApi(controller.signal).then((result) => {
      if (!controller.signal.aborted) setStatus(result)
    })

    return () => {
      controller.abort()
    }
  }, [attempt])

  const retry = () => {
    setStatus({ kind: 'checking' })
    setAttempt((value) => value + 1)
  }

  return { status, retry }
}

const labels: Record<Status['kind'], string> = {
  checking: 'Comprobando conexión…',
  online: 'API y base de datos operativas',
  degraded: 'API disponible, base de datos sin conexión',
  offline: 'API sin conexión',
}

export function ApiStatus() {
  const { status, retry } = useApiStatus()

  return (
    <section className="status-card" aria-live="polite">
      <div className="status-row">
        <span className={`status-dot status-${status.kind}`} aria-hidden="true" />
        <strong>{labels[status.kind]}</strong>
      </div>
      {(status.kind === 'degraded' || status.kind === 'offline') && (
        <p className="status-detail">{status.message}</p>
      )}
      <button type="button" onClick={retry} disabled={status.kind === 'checking'}>
        Volver a comprobar
      </button>
    </section>
  )
}
