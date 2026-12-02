# Instrucciones para agentes y asistentes de código

Proyecto: Inventory.Web, el frontend de gestión de inventario de repuestos de un taller de transporte. Es un proyecto académico con datos ficticios.

## Stack

- React 19, TypeScript estricto, Vite y ESLint (typescript-eslint con reglas estrictas).
- React Router se incorpora cuando haya más de una pantalla.
- Despliegue en Cloudflare Pages.
- La API está en el repositorio independiente Inventory.Api.

## Reglas obligatorias de código

- Absolutamente ningún comentario de código: ni de línea, ni de bloque, ni JSX, ni CSS, ni JSDoc. Solo se admiten directivas técnicas imprescindibles.
- Eliminar los comentarios que generan las plantillas o las herramientas.
- No usar TODO, FIXME ni dejar código muerto.
- Código, componentes, funciones, tipos y variables en inglés.
- Toda la interfaz de usuario en español.
- Máxima simplicidad y código autoexplicativo. Aplicar SOLID, KISS, DRY y YAGNI con criterio.
- Sin abstracciones prematuras ni dependencias innecesarias, y sin librerías visuales (UI kits) salvo acuerdo con el líder técnico.
- Sin funcionalidades ficticias, sin datos simulados y sin pantallas que aparenten funciones no implementadas.
- Sin duplicar lógica. No anticipar necesidades futuras.
- No incorporar código, configuraciones, secretos ni conexiones de otros proyectos.
- Prohibido usar `any` y aserciones no nulas (`!`).

## Arquitectura

- `src/api/client.ts` es el único punto de acceso HTTP. Cada recurso tiene su módulo en `src/api/` con funciones tipadas.
- Componentes en `src/components/`. Las pantallas se agrupan por funcionalidad cuando existan.
- Variables de entorno:
  - `VITE_API_BASE_URL`: URL de la API en producción. Vacía en local, donde se usa el proxy de Vite.
  - `API_PROXY_TARGET`: destino del proxy local.
- Los cambios en contratos API, dependencias o arquitectura se coordinan con el líder técnico.

## Flujo de trabajo

- Ramas: `feature/nombre-tarea` o `fix/nombre-tarea` desde `main`. Pull Request obligatorio con revisión.
- Implementar exclusivamente la tarea asignada en `PLAN_TRABAJO.md`, ubicado en el repositorio Inventory.Api.
- Antes de abrir un PR: `npm run typecheck`, `npm run lint` y `npm run build` sin errores.
