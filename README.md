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
- `src/proxy.ts` responde 307 hacia `/login?next=...` cuando falta la cookie en `/repuestos`, `/categorias`, `/vehiculos`, `/ordenes`, `/movimientos`, `/clientes`, `/auditoria` y `/admin`. Las páginas vuelven a validar la sesión contra `/api/auth/me`.
- `src/lib/permissions.ts` replica la matriz de roles de la API (`can(user, 'catalog' | 'exit' | 'fleet' | 'progress' | 'management' | 'admin')`). Cada pantalla muestra solo los controles que el rol puede usar y el menú oculta las secciones sin acceso; la API vuelve a validar y responde 403.
- Local activo: la cookie httpOnly `inventory_branch` guarda el local elegido y `src/lib/api.ts` la envía como `X-Branch-Id`. El selector aparece en el menú lateral solo si la cuenta tiene más de un local; la API valida el acceso en cada petición.

## Interfaz

- `AppShell` arma la cabecera (logo, tema y usuario) y el menú lateral con las secciones existentes. En pantallas angostas el menú se despliega debajo de la cabecera y empuja el contenido.
- Tema claro, oscuro o del sistema con `ThemeControl`. La elección se guarda en `localStorage` y un script inline en `<head>` (`src/lib/theme.ts`) aplica `data-theme` antes de pintar, sin destellos ni errores de hidratación.
- Los colores de superficie, texto, líneas, enlaces y estados son variables CSS por tema en `globals.css`; la paleta de marca (acero, azul taller y amarillo señal) se mantiene en ambos modos.
- El logo es un SVG editable en `src/components/Logo.tsx` (usa `currentColor`, por lo que se adapta al tema) y el ícono de la pestaña está en `src/app/icon.svg`.

## Pantallas

| Ruta | Contenido |
|---|---|
| `/` | Panel con stock bajo, órdenes activas y últimos movimientos; presentación si no hay sesión. |
| `/login`, `/registro` | Ingreso con correo o usuario y alta de cuenta. El alta no inicia sesión: envía un correo de confirmación. |
| `/confirmar` | Pública. Con `usuario` y `codigo` del enlace, confirma el correo y lleva al login; sin ellos, o con un enlace vencido, permite pedir uno nuevo. |
| `/repuestos` | Listado con búsqueda, filtro de stock bajo y paginación. |
| `/repuestos/[id]` | Detalle, stock respecto del mínimo, registro de movimientos, historial y reversiones. |
| `/repuestos/nuevo`, `/repuestos/[id]/editar` | Formulario de repuesto. El stock no se edita: cambia solo con movimientos. |
| `/categorias`, `/vehiculos`, `/ordenes` | Listados y altas; las órdenes avanzan de Abierta a En curso y Cerrada. |
| `/admin/usuarios` | Administradores y gerentes: alta de cuentas con roles y locales, habilitar o deshabilitar. El gerente no ve ni asigna los roles Administrador y Gerente, ni modifica esas cuentas. |
| `/admin/usuarios/[id]` | Edición de datos, roles y locales, y cambio de contraseña (cierra las sesiones de esa cuenta). |
| `/admin/roles` | Alta de roles y edición de su descripción. |
| `/admin/empresas` | Empresas y sus locales: alta, edición y habilitación. |
| `/clientes`, `/clientes/[id]` | Servicios a terceros: clientes, sus vehículos y las órdenes realizadas. |
| `/auditoria` | Administradores y gerentes: quién cambió qué y cuándo, con filtros por tipo de registro e identificador. |

En `/vehiculos/[id]` se editan los datos del vehículo, su propietario (cliente o flota propia) y si está habilitado; en `/ordenes/[id]`, la descripción de una orden que no esté cerrada.

## Scripts

| Comando | Uso |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run typecheck` | Validación de TypeScript |
| `npm run lint` | ESLint |
| `npm run build` | Compilación de producción en `.next/` |
| `npm run start` | Sirve la compilación de producción |

## Despliegue

Preparado, no ejecutado. Guía completa en `Inventory.Api/docs/DESPLIEGUE_MONSTERASP_VERCEL.md`. En Vercel:

1. Importar el repositorio; Next.js y `npm run build` se detectan solos. Node sale de `engines` en `package.json` (`24.x`).
2. Variables de Production: `API_BASE_URL` con la URL HTTPS de la API (sin `NEXT_PUBLIC_`) y, opcional, `ENVIRONMENT_NOTICE` con el aviso que se muestra en el pie mientras la base tenga datos de prueba. Los cambios de variables requieren volver a desplegar.
3. Elegir la región de funciones más cercana a la API.
4. Verificar login, cierre de sesión, cookies `Secure` y `HttpOnly`, cambio de local, una operación de stock, exportación CSV y el enlace del correo de confirmación.
