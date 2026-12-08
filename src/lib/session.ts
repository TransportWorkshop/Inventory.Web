import 'server-only'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { ApiError, apiGetIfAuthenticated, sessionCookie } from './api'
import { can, type Permission } from './permissions'
import type { MyBranches, User } from './types'

export const getCurrentUser = cache(async (): Promise<User | null> => {
  if (!(await cookies()).has(sessionCookie)) return null
  try {
    return await apiGetIfAuthenticated<User>('/api/auth/me')
  } catch (error) {
    if (error instanceof ApiError && error.status === 503) return null
    throw error
  }
})

export const getMyBranches = cache(async (): Promise<MyBranches | null> => {
  if (!(await getCurrentUser())) return null
  return apiGetIfAuthenticated<MyBranches>('/api/branches/mine').catch(() => null)
})

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return user
}

export async function requirePermission(permission: Permission): Promise<User> {
  const user = await requireUser()
  if (!can(user, permission)) redirect('/')
  return user
}
