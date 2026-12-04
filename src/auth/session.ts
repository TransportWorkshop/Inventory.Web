import { createContext, useContext } from 'react'
import type { User } from '../api/auth'

export interface Session {
  user: User | null,
  signIn: (token: string, user: User) => void,
  signOut: () => void,
}

export const SessionContext = createContext<Session | null>(null);

export function useSession(): Session {
  const session = useContext(SessionContext);

  if (session === null) {
    throw new Error('useSession must be used inside SessionProvider');
  }

  return session;
}
