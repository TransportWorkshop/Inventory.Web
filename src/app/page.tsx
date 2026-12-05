import Link from 'next/link'
import { formatDate, movementLabels, StatusBadge, StockGauge } from '@/components/display'
import { apiGet } from '@/lib/api'
import { getCurrentUser } from '@/lib/session'
import type { Dashboard } from '@/lib/types'

export default async function HomePage() {
  const user = await getCurrentUser()
  if (!user) return <Welcome />

  const dashboard = await apiGet<Dashboard>('/api/dashboard')
  const activeOrders = [...dashboard.inProgressOrders.items, ...dashboard.openOrders.items]

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl">Panel del pañol</h1>
          <p className="text-steel-soft">Hola, {user.displayName}. Este es el estado actual del inventario.</p>
        </div>
        <Link href="/repuestos" className="button">Ver repuestos</Link>
      </header>

      <dl className="grid gap-px overflow-hidden rounded border border-line bg-line sm:grid-cols-4">
        {[
          ['Repuestos habilitados', dashboard.partCount],
          ['Bajo stock mínimo', dashboard.lowStockParts.total],
          ['Órdenes abiertas', dashboard.openOrders.total],
          ['Órdenes en curso', dashboard.inProgressOrders.total],
        ].map(([label, value]) => (
          <div key={label} className="bg-white px-4 py-3">
            <dt className="text-sm text-steel-soft">{label}</dt>
            <dd className="font-display text-3xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel p-4" aria-labelledby="low-stock">
          <div className="flex items-baseline justify-between">
            <h2 id="low-stock" className="text-2xl">Para reponer</h2>
            <Link href="/repuestos?bajo=1" className="text-sm text-workshop underline">Ver todos</Link>
          </div>
          {dashboard.lowStockParts.items.length === 0 ? (
            <p className="mt-3 text-steel-soft">Todos los repuestos habilitados están por encima del mínimo.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {dashboard.lowStockParts.items.map((part) => (
                <li key={part.id} className="flex items-center justify-between gap-4 py-3">
                  <Link href={`/repuestos/${String(part.id)}`} className="min-w-0">
                    <span className="bin-tag">{part.code}</span>
                    <span className="mt-1 block truncate font-medium">{part.name}</span>
                  </Link>
                  <StockGauge part={part} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel p-4" aria-labelledby="orders">
          <div className="flex items-baseline justify-between">
            <h2 id="orders" className="text-2xl">Órdenes activas</h2>
            <Link href="/ordenes" className="text-sm text-workshop underline">Ver todas</Link>
          </div>
          {activeOrders.length === 0 ? (
            <p className="mt-3 text-steel-soft">No hay órdenes abiertas ni en curso.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {activeOrders.map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="font-medium">Orden {order.id}, patente {order.vehiclePlate}</p>
                    <p className="truncate text-sm text-steel-soft">{order.description}</p>
                  </div>
                  <StatusBadge status={order.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="panel p-4" aria-labelledby="movements">
        <h2 id="movements" className="text-2xl">Últimos movimientos</h2>
        {dashboard.recentMovements.items.length === 0 ? (
          <p className="mt-3 text-steel-soft">Todavía no se registraron movimientos de stock.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {dashboard.recentMovements.items.map((movement) => (
              <li key={movement.id} className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr_auto] sm:items-center sm:gap-4">
                <span className="text-sm text-steel-soft">{formatDate(movement.createdAt)}</span>
                <Link href={`/repuestos/${String(movement.partId)}`} className="min-w-0 truncate">
                  {movementLabels[movement.type]} de <strong>{movement.partName}</strong>
                </Link>
                <span className={`font-display text-lg font-bold ${movement.quantity < 0 ? 'text-alert' : 'text-ok'}`}>
                  {movement.quantity > 0 ? `+${String(movement.quantity)}` : movement.quantity}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function Welcome() {
  return (
    <section className="grid items-center gap-10 py-6 md:grid-cols-[1.2fr_1fr]">
      <div>
        <h1 className="text-5xl leading-none md:text-6xl">Cada repuesto en su estante, cada salida con su orden.</h1>
        <p className="mt-5 max-w-xl text-lg text-steel-soft">
          Pañol registra el stock del taller de transporte: entradas, salidas vinculadas a órdenes de trabajo,
          ajustes por conteo y reversiones, con alertas cuando un repuesto queda por debajo del mínimo.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/login" className="button">Ingresar</Link>
          <Link href="/registro" className="button-quiet">Crear cuenta</Link>
        </div>
      </div>
      <div className="panel p-5" aria-hidden="true">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <span className="bin-tag">FIL-0042</span>
          <span className="text-sm text-steel-soft">Estante A-1</span>
        </div>
        <p className="mt-3 font-display text-2xl font-semibold">Filtro de aceite</p>
        <div className="mt-4">
          <StockGauge part={{ stock: 3, minimumStock: 5, unit: 'unidades', isLowStock: true }} />
        </div>
        <p className="mt-4 text-sm text-steel-soft">Ejemplo ilustrativo de cómo se muestra una etiqueta de estante.</p>
      </div>
    </section>
  )
}
