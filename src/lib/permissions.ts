import type { User } from './types'

const management = ['Administrator', 'Manager']
const catalog = [...management, 'StoreKeeper']
const fleet = [...management, 'WorkshopChief']

const roles = {
  admin: ['Administrator'],
  management,
  catalog,
  fleet,
  progress: [...fleet, 'Mechanic'],
  exit: [...catalog, 'WorkshopChief', 'Mechanic'],
  anyOrderExit: [...catalog, 'WorkshopChief'],
}

export type Permission = keyof typeof roles

export const protectedRoles = ['Administrator', 'Manager']

export function canManageAccount(user: User | null, roles: string[]): boolean {
  return can(user, 'admin') || (can(user, 'management') && !roles.some((role) => protectedRoles.includes(role)))
}

export function can(user: User | null, permission: Permission): boolean {
  return user?.roles.some((role) => roles[permission].includes(role)) ?? false
}
