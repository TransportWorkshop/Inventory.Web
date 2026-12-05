'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { logout } from '@/lib/actions/auth'
import { useSession } from './SessionProvider'

const links = [
  { href: '/', label: 'Panel' },
  { href: '/repuestos', label: 'Repuestos' },
  { href: '/categorias', label: 'Categorías' },
  { href: '/vehiculos', label: 'Vehículos' },
  { href: '/ordenes', label: 'Órdenes' },
]

export function SiteHeader() {
  const { user, isAdmin } = useSession()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const isCurrent = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <header className="bg-steel text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-4 py-3">
        <Link href="/" className="flex items-baseline gap-2" onClick={() => { setOpen(false) }}>
          <span className="bin-tag text-lg">Pañol</span>
          <span className="hidden text-sm text-white/70 sm:inline">Taller de transporte y repuestos</span>
        </Link>

        {user && (
          <>
            <button
              type="button"
              className="ml-auto rounded border border-white/30 px-3 py-1 text-sm md:hidden"
              aria-expanded={open}
              aria-controls="main-nav"
              onClick={() => { setOpen(!open) }}
            >
              {open ? 'Cerrar menú' : 'Menú'}
            </button>
            <nav id="main-nav" aria-label="Principal" className={`${open ? 'flex' : 'hidden'} w-full flex-col gap-1 md:flex md:w-auto md:flex-row md:gap-6`}>
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isCurrent(link.href) ? 'page' : undefined}
                  onClick={() => { setOpen(false) }}
                  className="border-b-2 border-transparent py-1 text-white/80 hover:text-white aria-[current=page]:border-signal aria-[current=page]:text-white"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </>
        )}

        <div className={`${user && !open ? 'hidden md:flex' : 'flex'} items-center gap-3 text-sm md:ml-auto`}>
          {user ? (
            <>
              <span className="text-white/80">
                {user.displayName}
                {isAdmin && <span className="ml-2 rounded bg-white/15 px-1.5 py-0.5 text-xs">Administrador</span>}
              </span>
              <form action={logout}>
                <button type="submit" className="rounded border border-white/30 px-3 py-1 hover:bg-white/10">
                  Cerrar sesión
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:underline">Ingresar</Link>
              <Link href="/registro" className="rounded bg-signal px-3 py-1 font-semibold text-steel">Crear cuenta</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
