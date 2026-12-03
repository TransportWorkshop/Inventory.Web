# Inventory.Web

Frontend de gestión de inventario de repuestos para un taller de transporte. Es un proyecto académico.

La API está en el repositorio independiente **Inventory.Api**. La coordinación del equipo se lleva en el `PLAN_TRABAJO.md` de ese repositorio y las reglas de código en [AGENTS.md](AGENTS.md).

## Requisitos

- Node.js 24 o superior (ver `.nvmrc`).

## Ejecución

```powershell
npm install
npm run dev
```

La aplicación queda en `http://localhost:5173`. Las peticiones a `/api` pasan por el proxy de Vite hacia la API en `http://localhost:5080`.

Para usar otro destino, crea un archivo `.env.local` con `API_PROXY_TARGET` (ver `.env.example`).

El frontend funciona aunque la API no esté levantada: en ese caso la pantalla muestra «API sin conexión».

## Scripts

| Comando | Uso |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run typecheck` | Validación de TypeScript |
| `npm run lint` | ESLint |
| `npm run build` | Compilación de producción en `dist/` |
| `npm run preview` | Sirve `dist/` localmente |
