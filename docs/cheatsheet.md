# Cheatsheet del proyecto · Feria Andina

Guía rápida de 1 página para sumarse al repositorio y trabajar con las mismas reglas.

## Skills más usadas (.agents/skills/)

1. `nuevo-endpoint`: crear rutas en `api/` con validación al inicio, SQL parametrizado y tests en Vitest.
2. `debug-error`: analizar un error por stack trace, escribir primero un test que lo reproduzca y recién después corregir.
3. `refactor-seguro`: mejorar legibilidad en funciones con tests sin cambiar comportamiento.
4. `describir-pr`: armar título Conventional Commits y descripción de PR desde el `git diff` real.

## Comandos clave

- `npm install`: instala dependencias de `web` y `api`.
- `npm run dev:api`: levanta el backend en `http://localhost:3001` (si no hay `DATABASE_URL`, usa datos en memoria).
- `npm run dev:web`: levanta el frontend en Vite con proxy `/api` -> `3001`.
- `npm run check`: corre `tsc --noEmit` y todas las suites de Vitest (`web` y `api`).
- `npm run build`: compila TypeScript y genera `dist/` en ambos workspaces.

## Reglas clave de AGENTS.md

- TypeScript estricto: nunca usar `any`.
- Nombres del dominio en español (`producto`, `pedido`, `cooperativa`).
- En `/api`: solo SQL parametrizado (`$1`, `$2`...), validar entradas, responder errores como `{ error }` y controlar `x-cooperativa-id` devolviendo `404` ante recursos ajenos.
- En `/web`: hooks tipados (`useAppSelector`, `useAppDispatch`), CSS Modules y `keys` por `id` (nunca `index`).
- Commits con Conventional Commits; nunca subir `.env` ni agregar dependencias sin avisar.

## Errores típicos de la IA en este repo y cómo detectarlos

- Instalar la última versión de un paquete sin chequear compatibilidad con Vitest 2 (verificar siempre `package.json` y correr `npm ci`).
- Olvidar validar `x-cooperativa-id` en endpoints `GET`/`PATCH`/`DELETE` nuevos (probar siempre con un test de otra cooperativa esperando `404`).
- Escribir tests que dan números redondos y no prueban el redondeo a 2 decimales (revisar los valores de entrada del test).
- Dejar `docs/openapi.yaml` desactualizado después de tocar una ruta (compararlo contra `api/src/rutas/` antes de cerrar).

## Cuándo NO conviene usar la IA

- Para decidir reglas de negocio del cliente (por ejemplo si un pedido puede mezclar cooperativas o qué entra en el MVP).
- Para aprobar un PR o mergear a `main` sin leer el diff y correr `npm run check`.
- Para correr `npm audit fix --force` a ciegas o pegar secretos/archivos `.env` en el chat.

