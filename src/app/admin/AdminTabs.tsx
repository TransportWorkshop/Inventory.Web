'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { can } from '@/lib/permissions'
import { useSession } from '@/components/SessionProvider'

const tabs = [
  { href: '/admin/usuarios', label: 'Usuarios' },
  { href: '/admin/roles', label: 'Roles', adminOnly: true },
  { href: '/admin/empresas', label: 'Empresas y locales', adminOnly: true },
]

export function AdminTabs() {
  const pathname = usePathname()
  const admin = can(useSession().user, 'admin')
  return (
    <nav aria-label="Administración" className="flex flex-wrap gap-x-6 gap-y-2 border-b border-line">
      {tabs.filter((tab) => admin || !tab.adminOnly).map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          aria-current={pathname.startsWith(tab.href) ? 'page' : undefined}
          className="-mb-px border-b-2 border-transparent pb-2 font-medium text-ink-soft hover:text-ink aria-[current=page]:border-workshop aria-[current=page]:text-ink"
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}
