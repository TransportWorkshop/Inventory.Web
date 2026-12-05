import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="mx-auto max-w-lg py-12 text-center">
      <p className="bin-tag">Estante vacío</p>
      <h1 className="mt-4 text-4xl">No encontramos esa página</h1>
      <p className="mt-3 text-steel-soft">El registro pudo haberse eliminado o la dirección es incorrecta.</p>
      <Link href="/" className="button mt-6">Volver al panel</Link>
    </section>
  )
}
