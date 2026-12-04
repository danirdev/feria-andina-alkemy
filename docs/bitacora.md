# Bitácora de prompts y decisiones · Feria Andina (M6)

## 2026-12-04 · Cálculo de carrito y comparativa de herramientas (M1)
- Quién: Daniel Ramos
- Herramienta: Antigravity y Cursor (Grok 4.7)
- Prompt o skill: Prompt fijo de Clase 1 para crear calcularTotal(items) en web/src/carrito/calcularTotal.ts con tests en Vitest.
- Qué propuso la IA: Antigravity generó un bucle for con Number.EPSILON y un test con decimales reales (3399.98); Cursor propuso reduce sin Number.EPSILON y un test que daba 180 redondo.
- Decisión: 🟢 aceptado (Antigravity) / 🟡 guardado para comparar (Cursor)
- Por qué: La versión con Number.EPSILON evita errores de punto flotante y su test realmente comprobaba el redondeo a 2 decimales.
- Cómo se verificó: npm run lint, npm test (3/3) y comparación con git diff entre ramas.

## 2026-12-04 · Diseño incremental de la API de pedidos (M2)
- Quién: Daniel Ramos
- Herramienta: Antigravity
- Prompt o skill: Cadena de 5 pasos + skill .agents/skills/nuevo-endpoint/SKILL.md.
- Qué propuso la IA: Tablas SQL, contrato REST, carpetas en capas, POST /api/pedidos y tests.
- Decisión: 🟡 ajustado
- Por qué: Saqué el precio del body del cliente para calcularlo siempre desde el servidor y sumé precio_unitario en pedido_items para no alterar pedidos históricos si cambia un precio.
- Cómo se verificó: 7 tests de integración (201, 400, 404, 409) y revisión paso a paso en docs/cadena.md.

## 2026-12-04 · Instalación de Testing Library para el catálogo (M3)
- Quién: Daniel Ramos
- Herramienta: Antigravity
- Prompt o skill: Instalación de dependencias de testing para TarjetaProducto y Catalogo.
- Qué propuso la IA: Instalar la última versión sin fijar rango, lo que bajó @testing-library/jest-dom 8 (incompatible con Vitest 2).
- Decisión: 🔴 descartado (versión 8) / 🟡 ajustado (fijar versión 6)
- Por qué: Rompía la resolución de peer dependencies con Vitest 2.1.9. Fijar @testing-library/jest-dom@^6.6.3 resolvió el conflicto sin tocar Vitest ni React 18.
- Cómo se verificó: npm install limpio, npm run lint, npm test (16/16) y prueba de romper TarjetaProducto para ver fallar el test de "Sin stock".

## 2026-12-04 · Refactors de calidad y control de acceso OWASP A01 (M4)
- Quién: Daniel Ramos
- Herramienta: Antigravity
- Prompt o skill: Diagnóstico de code smells + auditoría OWASP Top 10:2025 + skill refactor-seguro.
- Qué propuso la IA: Dividir crearPedidoServicio en funciones chicas, unificar errores HTTP en controladores y exigir x-cooperativa-id en GET /api/pedidos/:id devolviendo 404 ante pedidos ajenos.
- Decisión: 🟢 aceptado
- Por qué: Redujo duplicación sin cambiar comportamiento y cerró una falla real de acceso a datos de otras cooperativas.
- Cómo se verificó: Cada refactor en su commit separado (87e3a47 y 50db586) y test de regresión en pedidos.test.ts que falló antes del fix (200) y pasó después (400/404).

## 2026-12-04 · Pipeline de CI con versiones verificadas (M5)
- Quién: Daniel Ramos
- Herramienta: Antigravity
- Prompt o skill: Creación de .github/workflows/ci.yml + skill describir-pr.
- Qué propuso la IA: Workflow con permissions: contents: read, npm ci, lint, test y build, verificando en GitHub que actions/checkout y actions/setup-node ya están en @v7.
- Decisión: 🟢 aceptado
- Por qué: Cumple mínimo privilegio, evita versiones desactualizadas (@v3/@v4) y reproduce exactamente la verificación local.
- Cómo se verificó: Clon limpio temporal en disco (git clone + npm ci + npm run lint + npm test) pasando 22/22 tests.

## 2026-12-04 · Cierre del MVP (ABM productos, panel de ventas y UI móvil) (M6)
- Quién: Daniel Ramos
- Herramienta: Antigravity
- Prompt o skill: Skill nuevo-endpoint + extensión de Redux (sesionSlice y carritoSlice).
- Qué propuso la IA: Endpoints /api/cooperativas, ABM /api/productos, /api/ventas/resumen con pedidos de prueba precargados y vistas de Comprador y Cooperativa en CSS Modules.
- Decisión: 🟡 ajustado
- Por qué: Se mantuvo reiniciarDatosMemoria con pedidos iniciales opcionales (false por defecto) para no romper los 12 tests existentes de M2–M4 mientras la app real y los tests de ventas arrancan con datos precargados.
- Cómo se verificó: npm run check (28/28 tests en verde) y npm run build en ambos workspaces.

