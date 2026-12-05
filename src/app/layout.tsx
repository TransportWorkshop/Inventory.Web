import type { Metadata } from 'next'
import { Barlow, Barlow_Condensed } from 'next/font/google'
import type { ReactNode } from 'react'
import { SessionProvider } from '@/components/SessionProvider'
import { SiteHeader } from '@/components/SiteHeader'
import { getCurrentUser } from '@/lib/session'
import './globals.css'

const barlow = Barlow({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-barlow' })
const barlowCondensed = Barlow_Condensed({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-barlow-condensed' })

export const metadata: Metadata = {
  title: { default: 'Pañol | Inventario del taller', template: '%s | Pañol' },
  description: 'Inventario de repuestos, movimientos de stock y órdenes de trabajo del taller de transporte.',
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser()

  return (
    <html lang="es" className={`${barlow.variable} ${barlowCondensed.variable}`}>
      <body className="flex min-h-screen flex-col">
        <SessionProvider user={user}>
          <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-10 focus:rounded focus:bg-white focus:px-3 focus:py-2">
            Saltar al contenido
          </a>
          <SiteHeader />
          <main id="contenido" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
            {children}
          </main>
          <footer className="border-t border-line bg-white">
            <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-4 text-sm text-steel-soft">
              <span>Pañol: inventario de repuestos del taller de transporte.</span>
              <span>Proyecto académico con datos ficticios.</span>
            </div>
          </footer>
        </SessionProvider>
      </body>
    </html>
  )
}
