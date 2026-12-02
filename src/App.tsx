import { ApiStatus } from './components/ApiStatus'

export default function App() {
  return (
    <div className="page">
      <header className="header">
        <span className="brand">Inventario de Repuestos</span>
        <span className="tag">Taller de transporte</span>
      </header>
      <main className="main">
        <h1>Estado del sistema</h1>
        <p className="lead">
          Gestión de inventario de repuestos para la flota del taller. Las funcionalidades se
          incorporan progresivamente en cada jornada de trabajo.
        </p>
        <ApiStatus />
      </main>
      <footer className="footer">Proyecto académico</footer>
    </div>
  )
}
