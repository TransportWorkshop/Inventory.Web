'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import { Field, FormMessage, SelectField, SubmitButton } from '@/components/forms'
import { savePart } from '@/lib/actions/inventory'
import type { Category, Part } from '@/lib/types'

export function PartForm({ part, categories }: { part?: Part; categories: Category[] }) {
  const [state, action] = useActionState(savePart.bind(null, part?.id ?? null), {})
  const [code, setCode] = useState('')
  const [suggestion, setSuggestion] = useState('')
  const enabled = state.values ? state.values.isEnabled === 'on' : part?.isEnabled ?? true

  return (
    <form action={action} className="panel space-y-5 p-6">
      <FormMessage state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        {part ? <Field name="code" label="Código" state={state} defaultValue={part.code} required maxLength={50} hint="Único en el catálogo, por ejemplo FIL-0042." /> : <Field name="code" label="Código" state={state} value={code} onChange={(event) => { setCode(event.target.value) }} required maxLength={50} hint="Al elegir una categoría se sugiere un prefijo; complete un código único." />}
        <Field name="name" label="Nombre" state={state} defaultValue={part?.name} required maxLength={200} />
        <div onChange={(event) => {
          if (part || !(event.target instanceof HTMLSelectElement)) return
          const selectedCategory = event.target.value
          const category = categories.find((item) => String(item.id) === selectedCategory)
          const prefix = category?.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase() ?? ''
          const next = prefix ? `${prefix}-` : ''
          if (!code || code === suggestion) setCode(next)
          setSuggestion(next)
        }}>
        <SelectField name="categoryId" label="Categoría" state={state} defaultValue={part ? String(part.categoryId) : ''} required>
          <option value="">Seleccione una categoría</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </SelectField>
        </div>
        <Field name="unit" label="Unidad" state={state} defaultValue={part?.unit} required maxLength={50} hint="Por ejemplo: unidad, litro, juego." />
        <Field name="location" label="Ubicación" state={state} defaultValue={part?.location} required maxLength={200} hint="Estante, fila o sector del pañol." />
        <Field name="minimumStock" label="Stock mínimo" type="number" inputMode="numeric" min={0} max={1000000} step={1} state={state} defaultValue={part ? String(part.minimumStock) : '0'} required />
      </div>
      <div className="space-y-1">
        <label htmlFor="description" className="block font-medium">Descripción</label>
        <textarea id="description" name="description" rows={3} maxLength={500} className="field" defaultValue={state.values?.description ?? part?.description} />
      </div>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="isEnabled" defaultChecked={enabled} className="size-4 accent-workshop" />
        Repuesto habilitado
      </label>
      {part && <p className="text-sm text-ink-soft">El stock no se edita aquí: se actualiza registrando movimientos desde el detalle del repuesto.</p>}
      <div className="flex flex-wrap gap-3">
        <SubmitButton pendingLabel="Guardando…">{part ? 'Guardar cambios' : 'Crear repuesto'}</SubmitButton>
        <Link href={part ? `/repuestos/${String(part.id)}` : '/repuestos'} className="button-quiet">Cancelar</Link>
      </div>
    </form>
  )
}
