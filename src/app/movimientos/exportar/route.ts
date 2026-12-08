import { formatDate, movementLabels } from '@/components/display'
import { apiGetAll } from '@/lib/api'
import { movementQuery } from '@/lib/movements'
import { requireUser } from '@/lib/session'
import type { Movement } from '@/lib/types'

const byteOrderMark = String.fromCharCode(0xfeff)

function cell(value: string): string {
  const safe = !/^-?\d+$/.test(value) && /^[\s]*[=+@\-\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replaceAll('"', '""')}"`
}

export async function GET(request: Request) {
  await requireUser()
  const query = movementQuery(new URL(request.url).searchParams)
  const { items, total, complete } = await apiGetAll<Movement>(`/api/movements?${query.toString()}`)
  const header = ['Fecha', 'Código', 'Repuesto', 'Tipo', 'Revierte a', 'Cantidad', 'Stock resultante', 'Orden', 'Usuario', 'Motivo']
  const rows = items.map((item) => [
    formatDate(item.createdAt),
    item.partCode,
    item.partName,
    `${movementLabels[item.type]}${item.isReversed ? ' (revertido)' : ''}`,
    item.reversesId === null ? '' : String(item.reversesId),
    String(item.quantity),
    String(item.stockAfter),
    item.workOrderId === null ? '' : String(item.workOrderId),
    item.userName,
    item.reason,
  ])
  const note = complete ? [] : [[`Exportación parcial: ${String(items.length)} de ${String(total)} movimientos. Acote los filtros.`]]
  const csv = [...note, header, ...rows].map((row) => row.map(cell).join(';')).join('\r\n')
  return new Response(`${byteOrderMark}${csv}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="movimientos.csv"',
      'Cache-Control': 'no-store',
    },
  })
}
