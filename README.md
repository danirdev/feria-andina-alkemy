# Feria Andina

Aplicación web para que cooperativas de productores y artesanos de la Quebrada y la Puna publiquen sus productos con control de stock, gestionen pedidos y consulten sus ventas desde el celular o la computadora.

## Qué incluye el MVP

- **Dos roles con selector simple:** Modo Comprador y Modo Cooperativa (aislamiento de datos por cooperativa mediante `x-cooperativa-id`).
- **ABM de productos con stock:** cada cooperativa puede publicar productos nuevos, ajustar stock y eliminar solo sus propios productos.
- **Catálogo y pedidos:** los compradores ven el catálogo paginado con stock disponible (o "Sin stock"), arman su carrito con `calcularTotal` y confirman pedidos contra la API descontando stock automáticamente (`409` si no alcanza).
- **Gestión de estados de pedidos:** cada cooperativa avanza sus pedidos en orden estricto (`recibido` -> `preparado` -> `entregado`).
- **Panel de ventas:** resumen de recaudación total, ventas por producto y ventas por mes.

## Stack

- Frontend (`/web`): React, TypeScript estricto, Redux Toolkit, Vite, CSS Modules, Vitest y Testing Library.
- Backend (`/api`): Node.js, Express, TypeScript estricto, PostgreSQL (`pg`), Vitest y Supertest.
- CI/CD: GitHub Actions (`.github/workflows/ci.yml`).

## Requisitos

- Node.js 20 o superior (probado en Node 22) y npm.
- PostgreSQL (opcional para desarrollo local: si no configurás `DATABASE_URL`, la API arranca con datos de prueba en memoria).

## Instalación y puesta en marcha

1. Instalar dependencias desde la raíz del repositorio:

```bash
npm install
```

2. (Opcional) Si querés usar PostgreSQL local, copiá `.env.example` a `.env`, completá `DATABASE_URL` y ejecutá `api/sql/schema.sql` y `api/sql/seed.sql`.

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
- `npm test`: ejecuta todas las suites de Vitest (`web` y `api`).
- `npm run build`: compila TypeScript y genera el bundle de producción de `web` y `api`.

## Estructura del proyecto

- `web/`: frontend en React + Redux Toolkit (`src/catalogo`, `src/carrito`, `src/cooperativa`, `src/store`).
- `api/`: backend en Express (`src/rutas`, `src/controladores`, `src/servicios`, `src/validaciones`, `src/db`, `sql/`).
- `docs/`: especificación OpenAPI (`openapi.yaml`), plan de trabajo (`plan.md`), bitácora (`bitacora.md`), medición de impacto (`impacto.md`) y guía rápida (`cheatsheet.md`).
- `.agents/skills/`: biblioteca de skills reutilizables para agentes de IA.

## Próximos pasos (fuera del MVP)

Funcionalidades dejadas fuera del alcance inicial para entregar un MVP funcionando de punta a punta:
- Pagos en línea (integración con pasarela de pagos).
- Envíos con seguimiento logístico.
- Notificaciones automáticas por correo o WhatsApp.
- Aplicación móvil nativa.
