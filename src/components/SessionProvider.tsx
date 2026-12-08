'use client'

import { createContext, useContext, type ReactNode } from 'react'
import type { MyBranches, User } from '@/lib/types'

type Session = {
  user: User | null
  branches: MyBranches | null
}

const SessionContext = createContext<Session>({ user: null, branches: null })

export function SessionProvider({ user, branches, children }: Session & { children: ReactNode }) {
  return <SessionContext value={{ user, branches }}>{children}</SessionContext>
}

export function useSession(): Session {
  return useContext(SessionContext)
}
