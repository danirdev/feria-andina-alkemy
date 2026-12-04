# Bitácora M3 · Catálogo de Feria Andina

## Herramienta usada

Antigravity, usando AGENTS.md y la skill nuevo-endpoint del módulo anterior.

## Decisiones sobre el código de la IA

### 1. Consulta SQL parametrizada y columnas reducidas en GET /api/productos
- Decisión: 🟢 aceptar
- Por qué: La consulta usa parámetros ($1, $2, $3) para cooperativaId, limit y offset, y trae únicamente las 6 columnas que necesita el catálogo del front (id, nombre, precio, stock, unidad y cooperativaId) en vez de hacer SELECT *.
- Qué cambié: Nada en la consulta; solo verifiqué que el respaldo en memoria devuelva exactamente los mismos 6 campos y que los tests con Supertest comprueben esa estructura.

### 2. Instalación de @testing-library/jest-dom en web
- Decisión: 🟡 ajustar
- Por qué: Al instalar la última versión sin fijar rango, npm intentó bajar @testing-library/jest-dom 8 que pide Vitest 5 y chocó con Vitest 2 que ya usaba el repo.
- Qué cambié: Fijé @testing-library/jest-dom@^6.6.3, @testing-library/react@^16.0.1 y jsdom@^25.0.1 para mantener compatibilidad con React 18 y Vitest 2 sin tocar el resto del proyecto.

### 3. Separación de configuración de Vitest para jsdom en web
- Decisión: 🔴 descartar la idea de mezclar tipos de Vitest dentro de vite.config.ts
- Por qué: Agregar la sección test directo en vite.config.ts puede generar conflictos de tipos con Vite al correr tsc --noEmit.
- Qué cambié: Dejé vite.config.ts limpio solo para Vite y creé web/vitest.config.ts aparte con environment jsdom y el archivo web/src/tests/setup.ts.

## Prueba de los tests

Para verificar que los tests realmente prueban la regla de negocio, rompí a propósito la condición en web/src/catalogo/TarjetaProducto.tsx cambiando producto.stock === 0 por producto.stock < 0. Al correr npm test en web, falló el test "muestra Sin stock cuando el stock del producto es 0" porque renderizó "Stock: 0" en lugar de "Sin stock". Después restauré la condición original y volvieron a pasar los 16 tests.

## Lo que sumaría al AGENTS.md

Sumé dos reglas concretas a AGENTS.md (y a .github/copilot-instructions.md):
- En /api usar solo consultas SQL parametrizadas, validar entradas antes de consultar y responder errores en formato { error } sin filtrar errores internos.
- En /web usar los hooks tipados de Redux (useAppSelector y useAppDispatch), estilos con CSS Modules y keys estables por id (nunca index).

