'use client'

import { useActionState, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { useFormStatus } from 'react-dom'
import type { FormState } from '@/lib/types'

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  name: string
  label: string
  state: FormState
  hint?: string
}

export function Field({ name, label, state, hint, defaultValue, id = name, type, ...input }: FieldProps) {
  const [showPassword, setShowPassword] = useState(false)
  const error = state.errors?.[name]?.[0]
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block font-medium">{label}</label>
      <div className="relative">
      <input
        id={id}
        name={name}
        className={type === 'password' ? 'field pr-14' : 'field'}
        type={type === 'password' && showPassword ? 'text' : type}
        defaultValue={input.value === undefined ? state.values?.[name] ?? defaultValue : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...input}
      />
      {type === 'password' && <button type="button" className="absolute inset-y-1 right-1 flex w-10 items-center justify-center rounded text-ink-soft transition-colors hover:bg-bench hover:text-accent" aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-controls={id} aria-pressed={showPassword} onClick={() => { setShowPassword(!showPassword) }}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />{showPassword && <path d="M4 4l16 16" />}</svg></button>}
      </div>
      {hint && <p id={`${id}-hint`} className="text-sm text-ink-soft">{hint}</p>}
      {error && <p id={`${id}-error`} className="text-sm font-medium text-alert">{error}</p>}
    </div>
  )
}

export function SelectField({ name, label, state, defaultValue, children, required }: {
  name: string
  label: string
  state: FormState
  defaultValue?: string
  children: ReactNode
  required?: boolean
}) {
  const error = state.errors?.[name]?.[0]
  return (
    <div className="space-y-1">
      <label htmlFor={name} className="block font-medium">{label}</label>
      <select
        id={name}
        name={name}
        className="field"
        defaultValue={state.values?.[name] ?? defaultValue}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
      >
        {children}
      </select>
      {error && <p id={`${name}-error`} className="text-sm font-medium text-alert">{error}</p>}
    </div>
  )
}

export function FormMessage({ state }: { state: FormState }) {
  if (!state.message) return null
  return state.ok ? (
    <p role="status" className="appear rounded border-l-4 border-ok bg-surface px-3 py-2 font-medium text-ok">{state.message}</p>
  ) : (
    <p role="alert" className="appear rounded border-l-4 border-alert bg-surface px-3 py-2 font-medium text-alert">{state.message}</p>
  )
}

export function SubmitButton({ children, pendingLabel, className = 'button' }: { children: ReactNode; pendingLabel: string; className?: string }) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" className={className} disabled={pending} aria-disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  )
}

export function ActionButton({ action, label, pendingLabel, className = 'button-quiet', confirmation }: {
  action: () => Promise<FormState>
  label: string
  pendingLabel: string
  className?: string
  confirmation?: string
}) {
  const [state, formAction] = useActionState<FormState>(action, {})
  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (confirmation && !window.confirm(confirmation)) event.preventDefault()
      }}
      className="inline-flex flex-col gap-1"
    >
      <SubmitButton pendingLabel={pendingLabel} className={className}>{label}</SubmitButton>
      {state.message && !state.ok && <span role="alert" className="text-sm text-alert">{state.message}</span>}
    </form>
  )
}
