export type Page<T> = {
  items: T[]
  page: number
  pageSize: number
  total: number
}

export type User = {
  id: string
  email: string
  displayName: string
  userName: string
  roles: string[]
}

export type LoginResponse = {
  accessToken: string
  tokenType: string
  expiresAt: string
  user: User
}

export type Category = {
  id: number
  name: string
  isEnabled: boolean
}

export type Part = {
  id: number
  code: string
  name: string
  description: string
  categoryId: number
  categoryName: string
  unit: string
  location: string
  minimumStock: number
  stock: number
  isEnabled: boolean
  isLowStock: boolean
}

export type MovementType = 'Entry' | 'Exit' | 'Adjustment' | 'Reversal'

export type Movement = {
  id: number
  partId: number
  partCode: string
  partName: string
  type: MovementType
  quantity: number
  stockAfter: number
  reason: string
  workOrderId: number | null
  reversesId: number | null
  isReversed: boolean
  userName: string
  createdAt: string
}

export type Vehicle = {
  id: number
  plate: string
  internalNumber: string
  brand: string
  model: string
  isEnabled: boolean
  clientId: number | null
  clientName: string | null
}

export type WorkOrderStatus = 'Open' | 'InProgress' | 'Closed'

export type WorkOrder = {
  id: number
  vehicleId: number
  vehiclePlate: string
  description: string
  status: WorkOrderStatus
  createdByName: string
  createdAt: string
  closedByName: string | null
  closedAt: string | null
  clientName: string | null
  startedById: string | null
  startedByName: string | null
  startedAt: string | null
}

export type Dashboard = {
  partCount: number
  lowStockParts: Page<Part>
  recentMovements: Page<Movement>
  openOrders: Page<WorkOrder>
  inProgressOrders: Page<WorkOrder>
}

export type FormState = {
  ok?: boolean
  message?: string
  errors?: Record<string, string[]>
  values?: Record<string, string>
}

export type ManagedUser = User & {
  isEnabled: boolean
  branchIds: number[]
  approvalStatus: 'Pending' | 'Approved' | 'Rejected'
}

export type Role = {
  id: string
  name: string
  description: string
}

export type Branch = {
  id: number
  companyId: number
  companyName: string
  name: string
  address: string | null
  isEnabled: boolean
}

export type Company = {
  id: number
  name: string
  isEnabled: boolean
  branches: Branch[]
}

export type MyBranches = {
  activeBranchId: number | null
  branches: Branch[]
}

export type Client = {
  id: number
  name: string
  taxId: string | null
  contact: string | null
  isEnabled: boolean
}

export type AuditEntry = {
  id: number
  occurredAt: string
  userName: string | null
  action: string
  entityType: string
  entityId: string
  summary: string
}
