import { useEffect, useState, type ReactNode } from 'react'
import type { User } from '../api/auth'
import { subscribeToUnauthorized } from '../api/client'
import { SessionContext } from './session'
import { clearToken, saveToken } from './token'

export default function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(
    () =>
      subscribeToUnauthorized(() => {
        setUser(null)
      }),
    [],
  )

  function signIn(token: string, signedUser: User) {
    saveToken(token)
    setUser(signedUser)
  }

  function signOut() {
    clearToken()
    setUser(null)
  }

  return <SessionContext value={{ user, signIn, signOut }}>{children}</SessionContext>
}
