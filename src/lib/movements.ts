import type { Movement, MovementType } from './types'

export const maxExportItems = 5000

export const movementTypes: MovementType[] = ['Entry', 'Exit', 'Adjustment', 'Reversal']

export type MovementFilters = { tipo?: MovementType; orden?: string; repuesto?: string }

function positiveId(value: string | null | undefined): string | undefined {
  return value && /^[1-9]\d{0,9}$/.test(value) ? value : undefined
}

export function readMovementFilters(params: URLSearchParams | Record<string, string | undefined>): MovementFilters {
  const get = (name: string) => (params instanceof URLSearchParams ? params.get(name) : params[name])
  return {
    tipo: movementTypes.find((type) => type === get('tipo')),
    orden: positiveId(get('orden')),
    repuesto: positiveId(get('repuesto')),
  }
}

export function movementQuery(params: URLSearchParams | Record<string, string | undefined>): URLSearchParams {
  const filters = readMovementFilters(params)
  const query = new URLSearchParams()
  if (filters.tipo) query.set('type', filters.tipo)
  if (filters.orden) query.set('workOrderId', filters.orden)
  if (filters.repuesto) query.set('partId', filters.repuesto)
  return query
}

export type PartUsage = {
  partId: number
  partCode: string
  partName: string
  issued: number
  returned: number
  used: number
}

export function summarizeUsage(movements: Movement[]): PartUsage[] {
  const usage = new Map<number, PartUsage>()
  for (const movement of movements) {
    if (movement.type !== 'Exit' && movement.type !== 'Reversal') continue
    const entry = usage.get(movement.partId) ?? { partId: movement.partId, partCode: movement.partCode, partName: movement.partName, issued: 0, returned: 0, used: 0 }
    if (movement.type === 'Exit') entry.issued -= movement.quantity
    else entry.returned += movement.quantity
    entry.used = entry.issued - entry.returned
    usage.set(movement.partId, entry)
  }
  return [...usage.values()].sort((a, b) => a.partCode.localeCompare(b.partCode))
}
