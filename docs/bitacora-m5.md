# Bitácora M5 · Feria Andina se verifica sola

## README

- Qué falló al seguirlo en limpio: Al revisar los pasos desde una copia limpia (git clone + npm ci + npm run lint + npm test), todo instaló y pasaron los 22 tests sin errores, pero al principio faltaba aclarar explícitamente que PostgreSQL es opcional porque la API arranca con datos en memoria si no existe DATABASE_URL.
- Qué corregí: Aclaré en README.md que el archivo .env y PostgreSQL son opcionales para levantar y probar el proyecto en local, y sumé el comando npm run check y el orden para levantar api y web en dos terminales.

## OpenAPI

- Diferencias que encontró la comparación: Al comparar docs/openapi.yaml contra las rutas reales de api/src/rutas/ y los controladores, tuve que agregar el header obligatorio x-cooperativa-id y la respuesta 400 en GET /api/pedidos/{id} (que se había sumado en el fix de seguridad de M4 y todavía no figuraba en el diseño inicial de M2). También verifiqué que GET /api/productos documente los mismos 6 campos que devuelve el repositorio.

## PR y versión

- PR: https://github.com/danirdev/feria-andina-alkemy/pull/1
- Versión nueva y por qué (SemVer): 0.2.0. Es un cambio MINOR (0.1.0 -> 0.2.0) porque se agregaron funcionalidades nuevas compatibles (API de pedidos, catálogo full-stack, tests, OpenAPI y pipeline de CI) más un fix de seguridad, sin romper nada de la versión anterior y todavía en etapa previa al 1.0.0 del MVP completo.

## Pipeline

- Corrida en rojo: https://github.com/danirdev/feria-andina-alkemy/actions/runs/47408021599/job/145303677454?pr=1 · cambié a propósito `producto.stock === 0` por `producto.stock < 0` en `web/src/catalogo/TarjetaProducto.tsx` y falló el test de "Sin stock".
- Corrida en verde: https://github.com/danirdev/feria-andina-alkemy/actions/runs/47408822766/job/145306531570?pr=1

## Automatizaciones

| Tarea | Script o IA | Por qué |
|---|---|---|
| Correr lint y todos los tests antes de commitear (npm run check) | Script de npm | Es una tarea fija y determinista; siempre tiene que ejecutar exactamente los mismos comandos y dar el mismo resultado. |
| Correr CI en cada PR hacia main (.github/workflows/ci.yml) | Pipeline (GitHub Actions) | Corre automático en un entorno limpio con npm ci y bloquea el merge si algo falla. |
| Redactar título y descripción de PR (/describir-pr en .agents/skills/) | IA (skill) | Requiere leer el git diff y resumirlo en español siguiendo la plantilla, pero el borrador siempre lo reviso antes de publicar. |

- Lo que decidí no automatizar: el merge automático a main ni el deploy automático sin revisión humana, porque un humano siempre tiene que validar la lógica de negocio y el cambio antes de publicarlo.

