import Link from 'next/link'
import { formatDate, movementLabels, PageHeader, StatusBadge, StockGauge } from '@/components/display'
import { type Bar, BarList } from '@/components/BarList'
import { apiGet } from '@/lib/api'
import { summarizeUsage } from '@/lib/movements'
import { getCurrentUser } from '@/lib/session'
import type { Dashboard, Movement, MovementType, Page } from '@/lib/types'

const movementRules: [MovementType, string][] = [
  ['Entry', 'Suma unidades al stock, por ejemplo al recibir una compra.'],
  ['Exit', 'Descuenta lo usado y queda vinculada a una orden de trabajo abierta o en curso.'],
  ['Adjustment', 'Corrige el stock después de un conteo físico, en más o en menos.'],
  ['Reversal', 'Anula un movimiento anterior sin borrarlo, con el motivo registrado.'],
]

export default async function HomePage() {
  const user = await getCurrentUser()
  if (!user) return <Welcome />

  const [dashboard, sample] = await Promise.all([
    apiGet<Dashboard>('/api/dashboard'),
    apiGet<Page<Movement>>('/api/movements?page=1&pageSize=100'),
  ])
  const activeOrders = [...dashboard.inProgressOrders.items, ...dashboard.openOrders.items]
  const typeTones: Record<MovementType, Bar['tone']> = { Entry: 'ok', Exit: 'alert', Adjustment: 'workshop', Reversal: 'signal' }
  const byType: Bar[] = (Object.keys(movementLabels) as MovementType[]).map((type) => ({
    label: movementLabels[type],
    value: sample.items.filter((movement) => movement.type === type).length,
    tone: typeTones[type],
  }))
  const mostUsed: Bar[] = summarizeUsage(sample.items)
    .filter((usage) => usage.used > 0)
    .sort((a, b) => b.used - a.used)
    .slice(0, 5)
    .map((usage) => ({ label: `${usage.partCode}, ${usage.partName}`, value: usage.used, tone: 'workshop' }))
  const oldest = sample.items.at(-1)
  const sampleScope = `${sample.items.length === sample.total ? 'Los' : 'Últimos'} ${String(sample.items.length)} movimientos${oldest ? `, desde el ${formatDate(oldest.createdAt)}` : ''}${sample.items.length < sample.total ? ` de ${String(sample.total)}` : ''}.`

  return (
    <div className="space-y-8">
      <PageHeader
        title="Panel del pañol"
        description={`Hola, ${user.displayName}. Este es el estado actual del inventario.`}
        action={<Link href="/repuestos" className="button">Ver repuestos</Link>}
      />

      <ul aria-label="Resumen" className="grid grid-cols-2 gap-px overflow-hidden rounded border border-line bg-line sm:grid-cols-4">
        {[
          { label: 'Repuestos habilitados', value: dashboard.partCount, href: '/repuestos', alert: false },
          { label: 'Bajo stock mínimo', value: dashboard.lowStockParts.total, href: '/repuestos?bajo=1', alert: dashboard.lowStockParts.total > 0 },
          { label: 'Órdenes abiertas', value: dashboard.openOrders.total, href: '/ordenes?estado=Open', alert: false },
          { label: 'Órdenes en curso', value: dashboard.inProgressOrders.total, href: '/ordenes?estado=InProgress', alert: false },
        ].map(({ label, value, href, alert }) => (
          <li key={label} className="flex">
            <Link href={href} className={`group flex flex-1 flex-col px-4 py-4 transition-colors ${alert ? 'bg-signal text-steel hover:bg-signal/85' : 'bg-surface hover:bg-bench'}`}>
              <span className={`text-sm group-hover:underline ${alert ? 'font-semibold text-steel' : 'text-ink-soft'}`}>{label}</span>
              <span className="font-display text-4xl font-bold">{value}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="panel p-4" aria-labelledby="low-stock">
          <div className="flex items-baseline justify-between">
            <h2 id="low-stock" className="text-2xl">Para reponer</h2>
            <Link href="/repuestos?bajo=1" className="text-sm font-medium text-accent underline-offset-2 hover:underline">Ver todos</Link>
          </div>
          {dashboard.lowStockParts.items.length === 0 ? (
            <p className="mt-3 text-ink-soft">Todos los repuestos habilitados están por encima del mínimo.</p>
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
            <Link href="/ordenes" className="text-sm font-medium text-accent underline-offset-2 hover:underline">Ver todas</Link>
          </div>
          {activeOrders.length === 0 ? (
            <p className="mt-3 text-ink-soft">No hay órdenes abiertas ni en curso.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {activeOrders.map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <Link href={`/ordenes/${String(order.id)}`} className="font-medium text-accent underline-offset-2 hover:underline">Orden {order.id}, patente {order.vehiclePlate}</Link>
                    <p className="truncate text-sm text-ink-soft">{order.description}</p>
                  </div>
                  <StatusBadge status={order.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="panel space-y-3 p-4" aria-labelledby="type-chart">
          <h2 id="type-chart" className="text-2xl">Movimientos por tipo</h2>
          {sample.items.length > 0 && <p className="text-sm text-ink-soft">{sampleScope}</p>}
          <BarList unit="movimientos" empty="Todavía no hay movimientos registrados." bars={byType} />
        </section>
        <section className="panel space-y-3 p-4" aria-labelledby="usage-chart">
          <h2 id="usage-chart" className="text-2xl">Repuestos más usados</h2>
          <p className="text-sm text-ink-soft">Unidades entregadas a órdenes, descontadas las reversiones.</p>
          <BarList unit="unidades" empty="No hay salidas a órdenes en estos movimientos." bars={mostUsed} />
        </section>
      </div>

      <section className="panel p-4" aria-labelledby="movements">
        <div className="flex items-baseline justify-between">
          <h2 id="movements" className="text-2xl">Últimos movimientos</h2>
          <Link href="/movimientos" className="text-sm font-medium text-accent underline-offset-2 hover:underline">Ver historial</Link>
        </div>
        {dashboard.recentMovements.items.length === 0 ? (
          <p className="mt-3 text-ink-soft">Todavía no se registraron movimientos de stock.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {dashboard.recentMovements.items.map((movement) => (
              <li key={movement.id} className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr_auto] sm:items-center sm:gap-4">
                <span className="text-sm text-ink-soft">{formatDate(movement.createdAt)}</span>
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
        <p className="mt-5 max-w-xl text-lg text-ink-soft">
          Pañol registra el stock del taller de transporte: entradas, salidas vinculadas a órdenes de trabajo,
          ajustes por conteo y reversiones, con alertas cuando un repuesto queda por debajo del mínimo.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/login" className="button">Ingresar</Link>
          <Link href="/registro" className="button-quiet">Crear cuenta</Link>
        </div>
      </div>
      <div className="relative overflow-hidden rounded-lg border-b-4 border-signal bg-steel p-8 text-white">
        <div aria-hidden="true" className="absolute -right-14 -top-16 size-52 rotate-45 border-[28px] border-workshop/60" />
        <p className="relative text-xs font-bold uppercase tracking-widest text-signal">Gestión del taller</p>
        <p className="relative mt-4 max-w-sm font-display text-3xl font-semibold">El trabajo del taller, organizado en un solo lugar.</p>
        <p className="relative mt-4 max-w-sm text-sm text-slate-300">Consulte repuestos, siga las órdenes y mantenga un historial de los movimientos.</p>
      </div>
      <dl className="grid gap-px overflow-hidden rounded border border-line bg-line sm:grid-cols-2 md:col-span-2 lg:grid-cols-4">
        {movementRules.map(([type, rule]) => (
          <div key={type} className="bg-surface p-4">
            <dt className="font-display text-lg font-semibold">{movementLabels[type]}</dt>
            <dd className="mt-1 text-sm text-ink-soft">{rule}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
