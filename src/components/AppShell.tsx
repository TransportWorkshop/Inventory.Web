'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, type ReactNode } from 'react'
import type { MyBranches } from '@/lib/types'
import { roleLabel } from '@/app/admin/roleLabels'
import { logout, selectBranch } from '@/lib/actions/auth'
import { can, type Permission } from '@/lib/permissions'
import { Logo } from './Logo'
import { useSession } from './SessionProvider'
import { ThemeControl } from './ThemeControl'

const icons = {
  home: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3Z',
  box: 'M12 3 3 7.5v9L12 21l9-4.5v-9Zm-9 4.5L12 12l9-4.5M12 12v9',
  tag: 'M3 3h8l10 10-8 8L3 11Zm4.5 4.5h.01',
  clipboard: 'M9 3h6v3H9ZM7 4.5H5V21h14V4.5h-2M8 11h8M8 15h5',
  truck: 'M2 6h12v10H2Zm12 4h4l3 3v3h-7M6.5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm11 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 10a7 7 0 0 1 14 0m0-17.5a4 4 0 0 1 0 7m2 3.5a6 6 0 0 1 4 7',
  shield: 'M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6Z',
  building: 'M4 21V5l8-2v18M12 8h8v13M8 8h.01M8 12h.01M8 16h.01M16 12h.01M16 16h.01M2 21h20',
  handshake: 'M3 12h3l3-3 4 1 3-3h5M3 12l5 5 2-1 2 2 2-1 2 1 5-5M13 10l-3 3',
  history: 'M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5M12 7v5l3 2',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'M6 6l12 12M18 6 6 18',
}

type IconName = keyof typeof icons

function Icon({ name }: { name: IconName }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  )
}

type Section = { title: string; links: { href: string; label: string; icon: IconName; permission?: Permission }[] }

const sections: Section[] = [
  { title: 'Principal', links: [{ href: '/', label: 'Panel', icon: 'home' }] },
  { title: 'Pañol', links: [{ href: '/repuestos', label: 'Repuestos', icon: 'box' }, { href: '/categorias', label: 'Categorías', icon: 'tag' }, { href: '/movimientos', label: 'Movimientos', icon: 'clipboard' }] },
  { title: 'Taller', links: [{ href: '/ordenes', label: 'Órdenes de trabajo', icon: 'clipboard' }, { href: '/vehiculos', label: 'Vehículos', icon: 'truck' }] },
  { title: 'Servicios a terceros', links: [{ href: '/clientes', label: 'Clientes', icon: 'handshake', permission: 'fleet' }] },
  {
    title: 'Administración',
    links: [
      { href: '/admin/usuarios', label: 'Usuarios', icon: 'users', permission: 'management' },
      { href: '/admin/roles', label: 'Roles', icon: 'shield', permission: 'admin' },
      { href: '/admin/empresas', label: 'Empresas y locales', icon: 'building', permission: 'admin' },
      { href: '/auditoria', label: 'Auditoría', icon: 'history', permission: 'management' },
    ],
  },
]

export function AppShell({ children }: { children: ReactNode }) {
  const { user, branches } = useSession()
  const visible = sections
    .map((section) => ({ ...section, links: section.links.filter((link) => !link.permission || can(user, link.permission)) }))
    .filter((section) => section.links.length > 0)
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const isCurrent = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))
  const close = () => { setOpen(false) }

  return (
    <>
      <header className="sticky top-0 z-20 border-b-2 border-signal bg-surface">
        <div className="flex h-14 items-center gap-3 px-4 lg:px-6">
          {user && (
            <button
              type="button"
              className="-ml-1 inline-flex items-center gap-1.5 rounded px-2 py-1.5 text-sm font-medium transition-colors hover:bg-bench lg:hidden"
              aria-expanded={open}
              aria-controls="app-nav"
              onClick={() => { setOpen(!open) }}
            >
              <Icon name={open ? 'close' : 'menu'} />
              <span className="sr-only sm:not-sr-only">{open ? 'Cerrar menú' : 'Menú'}</span>
            </button>
          )}
          {user && <button type="button" className="hidden rounded p-2 hover:bg-bench lg:inline-flex" aria-label={collapsed ? 'Mostrar menú' : 'Ocultar menú'} aria-expanded={!collapsed} aria-controls="app-nav" onClick={() => { setCollapsed(!collapsed) }}><Icon name="menu" /></button>}
          <Link href="/" aria-label="Pañol, ir al inicio" className="rounded" onClick={close}>
            <Logo />
          </Link>
          <span className="hidden border-l border-line pl-3 text-sm text-ink-soft md:block">Inventario del taller de transporte</span>

          <div className="ml-auto flex items-center gap-4">
            {!user && <ThemeControl />}
            {user ? (
              <div className="hidden items-center gap-3 border-l border-line pl-4 lg:flex">
                <UserSummary name={user.displayName} roles={user.roles} />
                <LogoutButton />
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link href="/login" aria-current={pathname === '/login' ? 'page' : undefined} className="rounded px-3 py-1.5 text-sm font-medium transition-colors hover:bg-bench aria-[current=page]:text-accent">Ingresar</Link>
                <Link href="/registro" aria-current={pathname === '/registro' ? 'page' : undefined} className="button px-3 py-1.5 text-sm">Crear cuenta</Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col lg:flex-row">
        {user && (
          <aside
            id="app-nav"
            className={`${open ? 'appear flex' : 'hidden'} flex-col bg-steel text-white lg:sticky lg:top-14 ${collapsed ? 'lg:hidden' : 'lg:flex'} lg:h-[calc(100dvh-3.5rem)] lg:w-60 lg:shrink-0`}
          >
            <nav aria-label="Principal" className="space-y-4 border-l-4 border-signal/70 p-3 lg:flex-1 lg:overflow-y-auto lg:py-4">
              {visible.map((section) => (
                <div key={section.title}>
                  <p className="px-3 pb-1 text-xs font-semibold tracking-wide text-signal/90">{section.title}</p>
                  <ul className="space-y-0.5">
                    {section.links.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          aria-current={isCurrent(link.href) ? 'page' : undefined}
                          onClick={close}
                          className="flex items-center gap-3 rounded px-3 py-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white aria-[current=page]:bg-workshop aria-[current=page]:font-semibold aria-[current=page]:text-white aria-[current=page]:shadow-[inset_4px_0_0_var(--color-signal)]"
                        >
                          <Icon name={link.icon} />
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
            <div className="space-y-3 border-t border-white/10 bg-black/15 p-3">
              <BranchPicker branches={branches} />
              <ThemeControl onDark />
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-white/10 p-4 lg:hidden">
              <UserSummary name={user.displayName} roles={user.roles} />
              <LogoutButton />
            </div>
          </aside>
        )}
        <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      </div>
    </>
  )
}

function UserSummary({ name, roles }: { name: string; roles: string[] }) {
  return (
    <span className="text-sm leading-tight">
      <span className="block font-medium">{name}</span>
      <span className="block text-xs opacity-75">{roles.map(roleLabel).join(', ')}</span>
    </span>
  )
}

function BranchPicker({ branches }: { branches: MyBranches | null }) {
  const active = branches?.branches.find((branch) => branch.id === branches.activeBranchId)
  return (
    <div className="text-sm">
      {!active ? (
        <p className="text-signal">Sin local asignado. Pida acceso a un administrador.</p>
      ) : branches && branches.branches.length > 1 ? (
        <form action={selectBranch}>
          <label htmlFor="branch-picker" className="block pb-1 text-xs font-semibold text-signal/90">Local activo</label>
          <select
            id="branch-picker"
            name="branchId"
            defaultValue={active.id}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
            className="w-full rounded border border-white/20 bg-steel px-2 py-1 text-white"
          >
            {branches.branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.companyName}, {branch.name}</option>)}
          </select>
          <noscript><button type="submit" className="mt-2 underline">Cambiar</button></noscript>
        </form>
      ) : (
        <p><span className="block text-xs font-semibold text-signal/90">Local activo</span>{active.companyName}, {active.name}</p>
      )}
    </div>
  )
}

function LogoutButton() {
  return (
    <form action={logout}>
      <button type="submit" className="button-quiet px-3 py-1.5 text-sm">Cerrar sesión</button>
    </form>
  )
}
