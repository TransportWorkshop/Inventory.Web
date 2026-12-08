# Instrucciones para agentes y asistentes de código

Proyecto: Inventory.Web, el frontend de gestión de inventario de repuestos de un taller de transporte. Es un proyecto académico con datos ficticios.

## Stack

- Next.js 16 con App Router, React 19, TypeScript estricto y Tailwind CSS 4.
- ESLint con `eslint-config-next` y typescript-eslint en modo estricto con tipos.
- Ejecución local con `npm run dev`, sin Docker.
- La API está en el repositorio independiente Inventory.Api.

## Reglas obligatorias de código

- Absolutamente ningún comentario de código: ni de línea, ni de bloque, ni JSX, ni CSS, ni JSDoc. Solo se admiten directivas técnicas imprescindibles.
- Eliminar los comentarios que generan las plantillas o las herramientas.
- No usar TODO, FIXME ni dejar código muerto.
- Código, componentes, funciones, tipos y variables en inglés.
- Toda la interfaz de usuario en español.
- Máxima simplicidad y código autoexplicativo. Aplicar SOLID, KISS, DRY y YAGNI con criterio.
- Sin abstracciones prematuras ni dependencias innecesarias, y sin librerías visuales (UI kits) salvo acuerdo con el líder técnico.
- Sin funcionalidades ficticias, sin datos simulados y sin botones o pantallas que aparenten funciones no implementadas.
- Sin duplicar lógica. No anticipar necesidades futuras.
- No incorporar código, configuraciones, secretos ni conexiones de otros proyectos.
- Prohibido usar `any` y aserciones no nulas (`!`).

## Arquitectura

- Rutas en `src/app/` con App Router. Las páginas son Server Components por defecto; `'use client'` solo donde haga falta interacción.
- `src/lib/api.ts` (solo servidor) es el único punto de acceso HTTP a la API. Agrega el token Bearer leído de la cookie httpOnly `inventory_session`.
- Las mutaciones son Server Actions en `src/lib/actions/`, con validación en el servidor y estado de formulario `FormState` consumido con `useActionState`.
- El navegador nunca recibe el token ni llama a la API directamente. Ningún secreto en variables `NEXT_PUBLIC_`.
- `src/lib/session.ts` resuelve el usuario actual; las páginas protegidas usan `requireUser` o `requirePermission`, y los controles se muestran según `can` de `src/lib/permissions.ts`, que debe coincidir con las políticas de la API.
- Componentes compartidos en `src/components/`. El estado global se limita a la sesión (`SessionProvider`).
- Variable de entorno `API_BASE_URL`: URL de la API, leída solo en el servidor.
- Los cambios en contratos API, dependencias o arquitectura se coordinan con el líder técnico.

## Flujo de trabajo

- Ramas: `feature/nombre-tarea` o `fix/nombre-tarea` desde `main`. Pull Request obligatorio con revisión.
- Implementar exclusivamente la tarea asignada en `PLAN_TRABAJO.md`, ubicado en el repositorio Inventory.Api.
- Antes de abrir un PR: `npm run typecheck`, `npm run lint` y `npm run build` sin errores.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
