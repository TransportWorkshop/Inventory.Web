# Inventory.Web

Frontend de gestión de inventario de repuestos para un taller de transporte. Es un proyecto académico.

La API está en el repositorio independiente **Inventory.Api**. La coordinación del equipo se lleva en el `PLAN_TRABAJO.md` de ese repositorio y las reglas de código en [AGENTS.md](AGENTS.md).

## Requisitos

- Node.js 24 o superior (ver `.nvmrc`).

## Ejecución local

```bash
npm install
npm run dev
```

La aplicación queda en `http://localhost:5173`. Las peticiones a `/api` pasan por el proxy de Vite hacia `http://localhost:5080`. Para usar otro destino, crear un archivo `.env.local` con `API_PROXY_TARGET`.

El frontend funciona aunque la API no esté levantada: en ese caso la pantalla muestra «API sin conexión».

## Scripts

| Comando | Uso |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run typecheck` | Validación de TypeScript |
| `npm run lint` | ESLint |
| `npm run build` | Compilación de producción en `dist/` |
| `npm run preview` | Sirve `dist/` localmente |

## Despliegue en Cloudflare Pages (plan Free)

El despliegue lo hace GitHub Actions, y solo si los checks pasan en `main`.

1. En Cloudflare, crear un proyecto de Pages con **Direct Upload** llamado `transportworkshop-inventory`. Ese nombre es el valor de `CLOUDFLARE_PROJECT_NAME`.
2. Crear un API Token con el permiso *Cloudflare Pages: Edit*.
3. En GitHub, ir a *Settings → Secrets and variables → Actions* y cargar:
   - Secrets: `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`.
   - Variable: `CLOUDFLARE_PROJECT_NAME`. `VITE_API_BASE_URL` ya está cargada con la URL de Render.

Mientras `CLOUDFLARE_PROJECT_NAME` no esté definida, el job de despliegue se omite.
