'use client'

import { useSyncExternalStore } from 'react'
import { darkSchemeQuery as darkQuery, themeStorageKey as storageKey } from '@/lib/theme'

type ThemeChoice = 'system' | 'light' | 'dark'

const listeners = new Set<() => void>()

function readChoice(): ThemeChoice {
  const value = localStorage.getItem(storageKey)
  return value === 'light' || value === 'dark' ? value : 'system'
}

function applyTheme(choice: ThemeChoice) {
  const dark = choice === 'dark' || (choice === 'system' && matchMedia(darkQuery).matches)
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
}

function subscribe(listener: () => void) {
  const media = matchMedia(darkQuery)
  const onSystemChange = () => { applyTheme(readChoice()) }
  listeners.add(listener)
  media.addEventListener('change', onSystemChange)
  return () => {
    listeners.delete(listener)
    media.removeEventListener('change', onSystemChange)
  }
}

function choose(choice: ThemeChoice) {
  if (choice === 'system') localStorage.removeItem(storageKey)
  else localStorage.setItem(storageKey, choice)
  applyTheme(choice)
  listeners.forEach((listener) => { listener() })
}

export function ThemeControl({ onDark = false }: { onDark?: boolean }) {
  const choice = useSyncExternalStore(subscribe, readChoice, () => 'system')
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className={onDark ? 'text-white/75' : 'text-ink-soft'}>Tema</span>
      <select
        value={choice}
        onChange={(event) => { choose(event.target.value as ThemeChoice) }}
        className="rounded border border-line bg-surface px-2 py-1 text-ink transition-colors hover:border-ink-soft"
      >
        <option value="system">Sistema</option>
        <option value="light">Claro</option>
        <option value="dark">Oscuro</option>
      </select>
    </label>
  )
}
