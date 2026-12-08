import type { Metadata } from 'next'
import { Barlow, Barlow_Condensed } from 'next/font/google'
import type { ReactNode } from 'react'
import { AppShell } from '@/components/AppShell'
import { SessionProvider } from '@/components/SessionProvider'
import { getCurrentUser, getMyBranches } from '@/lib/session'
import { themeScript } from '@/lib/theme'
import './globals.css'

const barlow = Barlow({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-barlow' })
const barlowCondensed = Barlow_Condensed({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-barlow-condensed' })

export const metadata: Metadata = {
  title: { default: 'Pañol | Inventario del taller', template: '%s | Pañol' },
  description: 'Inventario de repuestos, movimientos de stock y órdenes de trabajo del taller de transporte.',
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [user, branches] = await Promise.all([getCurrentUser(), getMyBranches()])

  return (
    <html lang="es" data-theme="light" className={`${barlow.variable} ${barlowCondensed.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <SessionProvider user={user} branches={branches}>
          <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-10 focus:rounded focus:bg-signal focus:px-3 focus:py-2 focus:font-semibold focus:text-steel">
            Saltar al contenido
          </a>
          <AppShell>
            <main id="contenido" className={`mx-auto w-full flex-1 px-4 py-6 lg:px-8 lg:py-8 ${user ? 'max-w-7xl' : 'max-w-6xl'}`}>
              {children}
            </main>
            <footer className="border-t border-line">
              <div className={`mx-auto flex w-full flex-wrap justify-between gap-2 px-4 py-4 text-sm text-ink-soft lg:px-8 ${user ? 'max-w-7xl' : 'max-w-6xl'}`}>
                <span>Pañol: inventario de repuestos del taller de transporte.</span>
                {process.env.ENVIRONMENT_NOTICE && <strong className="font-semibold text-ink">{process.env.ENVIRONMENT_NOTICE}</strong>}
              </div>
            </footer>
          </AppShell>
        </SessionProvider>
      </body>
    </html>
  )
}
