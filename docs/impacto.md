# Medición del impacto de la IA · Feria Andina (M6)

Registro de 6 tareas reales del proyecto comparando el tiempo estimado sin IA contra el tiempo real trabajando con IA (incluyendo revisión, pruebas y correcciones).

| Tarea | Estimado sin IA | Real con IA (con revisión) | Errores encontrados en review/tests | Retrabajo (intentos) | ¿Valió la pena? |
|---|---|---|---|---|---|
| 1. Función calcularTotal + tests Vitest (M1) | 25 min | 5 min | 0 en código (se detectaron bordes no pedidos: descuento fuera de 0..1) | 1 | Sí |
| 2. API de pedidos en capas + SQL + 7 tests (M2) | 3 h | 40 min | 1 ajuste de diseño (precio desde servidor y precio_unitario histórico) | 1 | Sí |
| 3. Catálogo full-stack + Testing Library (M3) | 3,5 h | 55 min | 1 fallo real al instalar (@testing-library/jest-dom 8 chocó con Vitest 2) | 2 | Sí, con ajuste manual de versiones |
| 4. Casos borde, cobertura y 2 refactors (M4) | 2 h | 35 min | 0 (los tests guiaron el refactor sin romper nada) | 1 | Sí |
| 5. Fix de seguridad OWASP A01 en GET /api/pedidos/:id (M4) | 45 min | 20 min | La falla había quedado sin detectar en M2 cuando se generó la ruta inicial | 2 | Dudoso al inicio (la IA omitió el control en M2), útil para el test y fix en M4 |
| 6. Panel de ventas + ABM productos + UI móvil (M6) | 4,5 h | 1 h 10 min | Se tuvo que cuidar no romper tests previos al precargar pedidos de prueba | 1 | Sí |

## Conclusiones

- Donde la IA ahorró más tiempo: armar código repetitivo en capas (rutas, controladores, validaciones, CSS Modules, esquemas OpenAPI) y generar la base de tests unitarios y de integración.
- Donde hizo falta criterio humano: compatibilidad real de dependencias (Vitest 2 vs jest-dom 8), decisiones de seguridad (control de acceso por cooperativa en cada endpoint) y mantener aislados los datos de tests viejos frente a los datos semilla de la demo.

