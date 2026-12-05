'use client'

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section role="alert" className="mx-auto max-w-lg py-12 text-center">
      <h1 className="text-4xl">No se pudo cargar la información</h1>
      <p className="mt-3 text-steel-soft">
        {error.message.startsWith('No se pudo conectar') ? error.message : 'La API devolvió un error. Intente nuevamente en unos segundos.'}
      </p>
      <button type="button" className="button mt-6" onClick={reset}>Reintentar</button>
    </section>
  )
}
