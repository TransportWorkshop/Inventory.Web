import {Outlet} from 'react-router-dom'
import { useSession } from '../auth/session'

export default function Layout() {
  const { user, signOut } = useSession()

  return (
    <div className="flex min-h-screen bg-bg">
      <aside className="w-50 bg-surface text-text p-4">
        <h1 className="text-xl font-bold mb-6">Inventario</h1>
        <nav className="space-y-2">
          <div className="text-muted text-sm">Menú (en desarrollo)</div>
        </nav>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="bg-surface border-b border-border px-6 py-3 shadow-sm flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text">Taller de Transporte y Repuestos</h2>
          <div className="flex items-center gap-3 text-text">
            <span>{user?.displayName}</span>
            <button type="button" onClick={signOut}>
              Cerrar sesión
            </button>
          </div>
        </header>

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
