# Feria Andina

Plataforma web para que cooperativas de productores y artesanos publiquen sus productos con control de stock y gestionen pedidos.

## Stack

- Frontend (`/web`): React, TypeScript, Redux Toolkit, Vite, CSS Modules y Vitest + Testing Library.
- Backend (`/api`): Node.js, Express, TypeScript, PostgreSQL (`pg`) y Vitest + Supertest.

## Requisitos

- Node.js 20 o superior (probado en Node 22) y npm.
- PostgreSQL (opcional para desarrollo local: si no configurás `DATABASE_URL`, la API arranca con datos de prueba en memoria).

## Instalación y puesta en marcha

1. Instalar dependencias desde la raíz del repositorio:

```bash
npm install
```

2. (Opcional) Si querés conectar PostgreSQL local, copiá `.env.example` a `.env`, completá `DATABASE_URL` y ejecutá `api/sql/schema.sql` y `api/sql/seed.sql` en tu base.

3. Levantar el backend (puerto `3001` por defecto):

```bash
npm run dev:api
```

4. En otra terminal, levantar el frontend (Vite hace proxy de `/api` hacia `http://localhost:3001`):

```bash
npm run dev:web
```

## Comandos principales

- `npm run check`: corre verificación de tipos (`lint`) y todos los tests (`web` y `api`).
- `npm run lint`: corre `tsc --noEmit` en ambos workspaces.
- `npm test`: ejecuta las suites de Vitest en `web` y `api`.
- `npm run build`: compila TypeScript y genera el bundle de producción de `api` y `web`.

## Estructura del proyecto

- `web/`: aplicación frontend en React + Redux Toolkit (`src/catalogo`, `src/carrito`, `src/store`).
- `api/`: servidor REST en Express (`src/rutas`, `src/controladores`, `src/servicios`, `src/validaciones`, `src/db`, `sql/`).
- `docs/`: diseño de la API (`api-pedidos.md`), especificación OpenAPI (`openapi.yaml`) y bitácoras.
- `.agents/skills/`: biblioteca de skills reutilizables para agentes de IA.

## Documentación de la API

El contrato completo de endpoints (`/api/productos` y `/api/pedidos`) está en `docs/openapi.yaml`.

