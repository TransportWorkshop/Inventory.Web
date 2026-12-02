import { useEffect, useState } from 'react'
import { ApiError } from '../api/client'
import { getHealth, getReadiness } from '../api/health'

type Status =
  | { kind: 'checking' }
  | { kind: 'waking' }
  | { kind: 'online' }
  | { kind: 'degraded'; message: string }
  | { kind: 'offline'; message: string }

const wakingDelayMs = 3_000

const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : 'Error inesperado al consultar el servidor.'

async function checkApi(signal: AbortSignal, onAlive: () => void): Promise<Status> {
  try {
    await getHealth(signal)
  } catch (error) {
    return { kind: 'offline', message: errorMessage(error) }
  }

  onAlive()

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
    const wakingTimer = setTimeout(() => {
      setStatus({ kind: 'waking' })
    }, wakingDelayMs)

    void checkApi(controller.signal, () => {
      clearTimeout(wakingTimer)
      if (!controller.signal.aborted) setStatus({ kind: 'checking' })
    }).then((result) => {
      clearTimeout(wakingTimer)
      if (!controller.signal.aborted) setStatus(result)
    })

    return () => {
      clearTimeout(wakingTimer)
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
  waking: 'Iniciando el servidor…',
  online: 'API y base de datos operativas',
  degraded: 'API disponible, base de datos sin conexión',
  offline: 'API sin conexión',
}

export function ApiStatus() {
  const { status, retry } = useApiStatus()
  const busy = status.kind === 'checking' || status.kind === 'waking'

  return (
    <section className="status-card" aria-live="polite">
      <div className="status-row">
        <span className={`status-dot status-${status.kind}`} aria-hidden="true" />
        <strong>{labels[status.kind]}</strong>
      </div>
      {status.kind === 'waking' && (
        <p className="status-detail">
          El servidor gratuito se suspende sin uso y puede tardar hasta un minuto en responder.
        </p>
      )}
      {(status.kind === 'degraded' || status.kind === 'offline') && (
        <p className="status-detail">{status.message}</p>
      )}
      <button type="button" onClick={retry} disabled={busy}>
        Volver a comprobar
      </button>
    </section>
  )
}
