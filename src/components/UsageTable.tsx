import Link from 'next/link'
import type { PartUsage } from '@/lib/movements'

export function UsageTable({ usage, caption }: { usage: PartUsage[]; caption: string }) {
  if (!usage.length) return <p className="text-sm text-ink-soft">No hay salidas de stock registradas para esta orden.</p>
  return (
    <div className="overflow-x-auto rounded-md border border-line">
      <table className="w-full min-w-[32rem] text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-line bg-bench text-ink-soft">
          <tr>
            <th scope="col" className="px-3 py-2 font-semibold">Repuesto</th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">Salidas</th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">Devuelto por reversión</th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">Utilizado</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {usage.map((item) => (
            <tr key={item.partId}>
              <td className="px-3 py-2">
                <Link href={`/repuestos/${String(item.partId)}`} className="text-accent underline-offset-2 hover:underline">{item.partCode}, {item.partName}</Link>
              </td>
              <td className="px-3 py-2 text-right">{item.issued}</td>
              <td className="px-3 py-2 text-right">{item.returned}</td>
              <td className="px-3 py-2 text-right font-semibold">{item.used}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
