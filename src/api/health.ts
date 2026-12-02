import { apiGet } from './client'

interface StatusResponse {
  status: string
}

export const getHealth = (signal: AbortSignal) => apiGet<StatusResponse>('/api/health', signal)

export const getReadiness = (signal: AbortSignal) => apiGet<StatusResponse>('/api/ready', signal)
