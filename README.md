# Inventory.Web

Frontend de gestión de inventario de repuestos para un taller de transporte ("Pañol"). Es un proyecto académico con datos ficticios.

La API está en el repositorio independiente **Inventory.Api**. La coordinación del equipo se lleva en el `PLAN_TRABAJO.md` de ese repositorio y las reglas de código en [AGENTS.md](AGENTS.md).

## Stack

Next.js 16 (App Router), React 19, TypeScript estricto, Tailwind CSS 4 y ESLint. Sin librerías de componentes.

## Requisitos

- Node.js 24 o superior (ver `.nvmrc`).
- Inventory.Api ejecutándose, con la base migrada y un administrador creado (ver su README).

## Ejecución local

```powershell
Copy-Item .env.example .env.local
npm install
npm run dev
```

La aplicación queda en `http://localhost:3000`. `API_BASE_URL` indica la URL de la API (por defecto `http://localhost:5080`). Se lee solo en el servidor; no usar el prefijo `NEXT_PUBLIC_`.

La API debe permitir el origen del frontend en `Cors:AllowedOrigins`, aunque las llamadas se hacen desde el servidor de Next.js.

## Cómo funciona la sesión

- Registro y login son Server Actions con `useActionState`: validan en el servidor, muestran errores por campo accesibles y conservan los valores.
- Al iniciar sesión, el servidor guarda el JWT en la cookie `inventory_session` (httpOnly, `SameSite=Lax`, `Secure` en producción) con el vencimiento del token. El JavaScript del navegador no puede leerla.
- Los Server Components y las Server Actions llaman a la API con `Authorization: Bearer` desde `src/lib/api.ts`.
- Si la API responde 401 (token vencido o usuario deshabilitado), se redirige a `/login`.
- "Cerrar sesión" borra la cookie. El token no se revoca en la API y vence a los 30 minutos.
- Las páginas protegidas redirigen a `/login` sin sesión. Las pantallas de alta y edición exigen el rol de administrador; los demás usuarios solo consultan.

## Pantallas

| Ruta | Contenido |
|---|---|
| `/` | Panel con stock bajo, órdenes activas y últimos movimientos; presentación si no hay sesión. |
| `/login`, `/registro` | Ingreso con correo o usuario y alta de cuenta. |
| `/repuestos` | Listado con búsqueda, filtro de stock bajo y paginación. |
| `/repuestos/[id]` | Detalle, stock respecto del mínimo, registro de movimientos, historial y reversiones. |
| `/repuestos/nuevo`, `/repuestos/[id]/editar` | Formulario de repuesto. El stock no se edita: cambia solo con movimientos. |
| `/categorias`, `/vehiculos`, `/ordenes` | Listados y altas; las órdenes avanzan de Abierta a En curso y Cerrada. |

La gestión de usuarios y roles todavía no tiene pantallas; se hace desde la API.

## Scripts

| Comando | Uso |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run typecheck` | Validación de TypeScript |
| `npm run lint` | ESLint |
| `npm run build` | Compilación de producción en `.next/` |
| `npm run start` | Sirve la compilación de producción |

## Despliegue

Preparado, no ejecutado. En un hosting compatible con Next.js: definir `API_BASE_URL` con la URL HTTPS de la API, ejecutar `npm ci` y `npm run build`, iniciar con `npm run start`, y agregar la URL pública del frontend a `Cors:AllowedOrigins` de la API.
