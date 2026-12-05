export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="space-y-4">
      <span className="sr-only">Cargando información del taller…</span>
      <div className="h-9 w-56 animate-pulse rounded bg-line" />
      <div className="panel h-48 animate-pulse" />
    </div>
  )
}
