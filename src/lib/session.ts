import 'server-only'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { ApiError, apiGetIfAuthenticated, sessionCookie } from './api'
import type { User } from './types'

export const getCurrentUser = cache(async (): Promise<User | null> => {
  if (!(await cookies()).has(sessionCookie)) return null
  try {
    return await apiGetIfAuthenticated<User>('/api/auth/me')
  } catch (error) {
    if (error instanceof ApiError && error.status === 503) return null
    throw error
  }
})

export function isAdmin(user: User | null): boolean {
  return user?.roles.includes('Administrator') ?? false
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return user
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser()
  if (!isAdmin(user)) redirect('/')
  return user
}
