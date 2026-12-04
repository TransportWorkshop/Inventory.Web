import {Outlet} from 'react-router-dom'
import { useSession } from '../auth/session'

export default function Layout() {
  const { user, signOut } = useSession()

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-50 bg-slate-800 text-white p-4">
        <h1 className="text-xl font-bold mb-6">Inventario</h1>
        <nav className="space-y-2">
          <div className="text-slate-400 text-sm">Menú (en desarrollo)</div>
        </nav>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="bg-white border-b border-gray-200 px-6 py-3 shadow-sm flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">Taller de Transporte y Repuestos</h2>
          <div className="flex items-center gap-3 text-gray-800">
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
