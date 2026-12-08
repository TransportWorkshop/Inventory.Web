'use client'

import { maxExportItems } from '@/lib/movements'

export function ReportActions({ exportHref, total, shown }: { exportHref: string; total: number; shown: number }) {
  return (
    <div className="flex flex-wrap items-center gap-3 print:hidden">
      {total > 0 ? (
        <a href={exportHref} download className="button-quiet">Descargar CSV para Excel ({total})</a>
      ) : (
        <span className="text-sm text-ink-soft">No hay movimientos para descargar.</span>
      )}
      <button type="button" className="button-quiet" onClick={() => { window.print() }}>Imprimir o guardar PDF</button>
      <p className="w-full text-sm text-ink-soft">
        {total > maxExportItems ? `El CSV incluye los primeros ${String(maxExportItems)} de ${String(total)} resultados; acote los filtros para obtener el resto.` : `El CSV incluye los ${String(total)} resultados con los filtros aplicados.`} La impresión incluye solo {shown === total ? 'lo que se ve en pantalla, que es todo' : `los ${String(shown)} que se ven en esta página`}.
      </p>
    </div>
  )
}
