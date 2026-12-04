# Plan de trabajo · Feria Andina (M6)

## Equipo y roles

Proyecto desarrollado de forma individual cubriendo todos los roles del ciclo:

| Rol | Responsable | Herramienta de IA principal |
|---|---|---|
| Tech Lead / Arquitectura | Daniel Ramos | Antigravity |
| Backend (/api y SQL) | Daniel Ramos | Antigravity |
| Frontend (/web) | Daniel Ramos | Antigravity y Cursor |
| QA y Seguridad | Daniel Ramos | Antigravity |
| DevOps / CI y Documentación | Daniel Ramos | Antigravity |

## Backlog priorizado (RF1 a RF5)

| ID | Historia de usuario | Criterios de aceptación | Estimación | Estado |
|---|---|---|---|---|
| RF1 | Como usuario, quiero elegir rol (comprador o cooperativa) y cooperativa activa para ver solo lo que corresponde a mi perfil. | Al cambiar a Modo Cooperativa se muestran sus productos, pedidos y ventas; los endpoints de gestión exigen x-cooperativa-id y devuelven 404 ante recursos ajenos. | S | Hecho |
| RF2 | Como cooperativa, quiero publicar, editar stock y eliminar mis productos para mantener actualizado mi catálogo. | POST, PATCH y DELETE /api/productos validan datos (400), aíslan por cooperativa (404) y actualizan la pantalla en vivo. | M | Hecho |
| RF3 | Como comprador, quiero ver el catálogo con stock, armar un carrito y confirmar un pedido para comprar directo a la cooperativa. | TarjetaProducto muestra "Sin stock" cuando stock es 0; POST /api/pedidos calcula el total en servidor, descuenta stock y devuelve 409 si no alcanza. | M | Hecho |
| RF4 | Como cooperativa, quiero avanzar el estado de mis pedidos para llevar control desde que entra hasta que se entrega. | PATCH /api/pedidos/:id/estado solo permite recibido -> preparado -> entregado (400 ante saltos, 404 si es de otra cooperativa). | S | Hecho |
| RF5 | Como cooperativa, quiero ver un panel con ventas por producto y por mes para conocer qué se vende más. | GET /api/ventas/resumen agrupa por producto y por mes (YYYY-MM) solo para la cooperativa activa y se actualiza al confirmar nuevos pedidos. | M | Hecho |

## Sprints de trabajo

- Sprint 1 (M1 y M2): configuración del repo, AGENTS.md, calcularTotal con comparativa de herramientas, biblioteca de skills y API base de pedidos con validación de stock.
- Sprint 2 (M3 y M4): catálogo full-stack con Redux Toolkit y CSS Modules, casos borde con cobertura, 2 refactors en commits separados y fix de seguridad OWASP A01.
- Sprint 3 (M5 y M6): README verificado en copia limpia, OpenAPI, CI en GitHub Actions, cierre de endpoints de cooperativas/ABM/ventas, UI completa mobile-first y preparación de la demo.

## Acuerdos de trabajo

- Un cambio chico por commit siguiendo Conventional Commits (feat:, fix:, refactor:, test:, docs:).
- Ningún cambio entra sin pasar npm run check (tsc --noEmit + todos los tests en verde) y npm run build.
- TypeScript estricto sin any, consultas SQL parametrizadas y cero archivos .env en el repositorio.
- Fuera del MVP: pagos online, envíos con seguimiento, notificaciones y app nativa.

## Riesgos y mitigación

| Riesgo | Impacto | Mitigación aplicada |
|---|---|---|
| Fallo de conexión a PostgreSQL durante la demo o en CI | Alto | Repositorio dual con SQL parametrizado para PostgreSQL y respaldo en memoria con datos de prueba precargados si no hay DATABASE_URL. |
| Incompatibilidad de versiones entre Vitest y librerías de testing | Medio | Versiones fijadas en package.json (@testing-library/jest-dom@^6.6.3 y @vitest/coverage-v8@^2.1.2) y verificadas con npm ci en copia limpia. |
| Caída de red o servidor durante la presentación en vivo | Medio | Video Plan B grabado con el recorrido completo sin cortes. |

