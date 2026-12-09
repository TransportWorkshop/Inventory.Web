import type { ReactNode } from 'react'
import { requirePermission } from '@/lib/session'
import { AdminTabs } from './AdminTabs'

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requirePermission('management')
  return (
    <div className="space-y-6">
      <header className="space-y-4">
        <div className="border-l-4 border-signal pl-4">
          <h1 className="text-4xl sm:text-5xl">Administración</h1>
          <p className="mt-1 text-ink-soft">Cuentas, roles, empresas y locales.</p>
        </div>
        <AdminTabs />
      </header>
      {children}
    </div>
  )
}
