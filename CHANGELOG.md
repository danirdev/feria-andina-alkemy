# Changelog

Todos los cambios relevantes de Feria Andina se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y las versiones siguen [SemVer](https://semver.org/lang/es/).

## [1.0.0] - 2026-12-04

### Added
- MVP completo de Feria Andina funcionando de punta a punta con datos de prueba precargados.
- Endpoints `GET /api/cooperativas`, `POST /api/productos`, `PATCH /api/productos/:id`, `DELETE /api/productos/:id` y `GET /api/ventas/resumen` (por producto y por mes) con aislamiento por cooperativa y tests con Supertest.
- Interfaz completa y usable desde celular con Modo Comprador (catálogo, carrito interactivo y confirmación real de pedidos) y Modo Cooperativa (ABM de productos, cambio de estado de pedidos y panel de ventas).
- Documentación final del proyecto integrador: `docs/plan.md`, `docs/bitacora.md`, `docs/impacto.md`, `docs/cheatsheet.md` y `docs/guion-demo-clase5.md`.

### Changed
- Actualización de `docs/openapi.yaml` a la versión `1.0.0` con todos los endpoints del MVP y actualización de `README.md` incluyendo próximos pasos fuera del alcance.

## [0.2.0] - 2026-12-04

### Added
- Biblioteca inicial de skills en `.agents/skills/` (`nuevo-endpoint`, `debug-error`, `refactor-seguro`, `describir-pr`).
- Diseño de API en `docs/api-pedidos.md` y especificación `docs/openapi.yaml`.
- Endpoints de pedidos (`POST /api/pedidos`, `GET /api/pedidos`, `GET /api/pedidos/:id`, `PATCH /api/pedidos/:id/estado`) con validación de stock (`409`) y esquema SQL en `api/sql/`.
- Endpoint `GET /api/productos` con filtro obligatorio por `cooperativaId`, paginación de a 20 y consultas parametrizadas.
- Catálogo frontend en React + Redux Toolkit (`catalogoSlice`, `Catalogo`, `TarjetaProducto` con CSS Modules y estado `"Sin stock"`).
- Tests de integración con Supertest, tests de componentes con Testing Library, soporte de cobertura y casos borde en `calcularTotal`.
- Pipeline de CI en `.github/workflows/ci.yml`, plantilla de PR, `README.md` y script `npm run check`.

### Changed
- Refactor de `crearPedidoServicio` en funciones más chicas y unificación del manejo de errores HTTP en `api/src/controladores/errores.ts`.

### Security
- Control de acceso por cooperativa (`x-cooperativa-id`) en `GET /api/pedidos/:id` devolviendo `404` ante pedidos ajenos (OWASP A01:2025).

## [0.1.0] - 2026-12-04

### Added
- Estructura inicial del monorepo (`web/` y `api/`), `AGENTS.md`, `.github/copilot-instructions.md` y `.gitignore`.
- Función `calcularTotal` en `web/src/carrito/calcularTotal.ts` con tests en Vitest y comparativa M1.
