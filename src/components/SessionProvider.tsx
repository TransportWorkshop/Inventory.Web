'use client'

import { createContext, useContext, type ReactNode } from 'react'
import type { User } from '@/lib/types'

type Session = {
  user: User | null
  isAdmin: boolean
}

const SessionContext = createContext<Session>({ user: null, isAdmin: false })

export function SessionProvider({ user, children }: { user: User | null; children: ReactNode }) {
  return (
    <SessionContext value={{ user, isAdmin: user?.roles.includes('Administrator') ?? false }}>
      {children}
    </SessionContext>
  )
}

export function useSession(): Session {
  return useContext(SessionContext)
}
