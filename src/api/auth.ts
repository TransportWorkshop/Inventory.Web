import { apiPost } from './client'

export interface User {
  id: string
  email: string
  displayName: string
  userName: string | null
  roles: string[]
}

interface LoginResponse {
  accessToken: string
  tokenType: string
  expiresAt: string
  user: User
}

export function login(identifier: string, password: string, signal: AbortSignal): Promise<LoginResponse> {
  return apiPost<LoginResponse>('/api/auth/login', { identifier, password }, signal)
}
