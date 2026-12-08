import Link from 'next/link'
import { formatDate, movementLabels } from '@/components/display'
import type { Movement, MovementType } from '@/lib/types'

const typeStyles: Record<MovementType, string> = {
  Entry: 'border-ok text-ok',
  Exit: 'border-alert text-alert',
  Adjustment: 'border-accent text-accent',
  Reversal: 'border-ink-soft text-ink-soft border-dashed',
}

export function MovementTable({ items, caption }: { items: Movement[]; caption: string }) {
  if (!items.length) return <p className="rounded-md border border-dashed border-line bg-surface p-5 text-ink-soft">No hay movimientos con estos filtros.</p>
  return (
    <div className="panel overflow-x-auto">
      <table className="w-full min-w-[54rem] text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-line bg-bench text-ink-soft">
          <tr>{['N.º', 'Fecha', 'Repuesto', 'Tipo', 'Cantidad', 'Orden', 'Usuario', 'Motivo'].map((label) => <th key={label} scope="col" className="px-3 py-2 font-semibold">{label}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line">
          {items.map((item) => (
            <tr key={item.id} className="align-top transition-colors hover:bg-bench/60">
              <td className="px-3 py-2 text-ink-soft">{item.id}</td>
              <td className="whitespace-nowrap px-3 py-2">{formatDate(item.createdAt)}</td>
              <td className="px-3 py-2"><Link href={`/repuestos/${String(item.partId)}`} className="text-accent underline-offset-2 hover:underline">{item.partCode}, {item.partName}</Link></td>
              <td className="px-3 py-2">
                <span className={`inline-block rounded border px-1.5 py-0.5 text-xs font-semibold ${typeStyles[item.type]}`}>{movementLabels[item.type]}</span>
                {item.reversesId !== null && <span className="block text-xs text-ink-soft">Anula el n.º {item.reversesId}</span>}
                {item.isReversed && <span className="block text-xs text-ink-soft">Revertido</span>}
              </td>
              <td className={`px-3 py-2 text-right font-semibold ${item.quantity < 0 ? 'text-alert' : 'text-ok'}`}>{item.quantity > 0 ? `+${String(item.quantity)}` : item.quantity}</td>
              <td className="px-3 py-2">{item.workOrderId === null ? <span className="text-ink-soft">Sin orden</span> : <Link className="text-accent underline-offset-2 hover:underline" href={`/ordenes/${String(item.workOrderId)}`}>Orden {item.workOrderId}</Link>}</td>
              <td className="px-3 py-2">{item.userName}</td>
              <td className="px-3 py-2">{item.reason}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
