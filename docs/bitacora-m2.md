# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada

Antigravity, apoyado en AGENTS.md y la skill nuevo-endpoint creada en .agents/skills/.

## Cadena de prompts

### Paso 1 · Modelo de datos
- Prompt: Diseñar el modelo de datos en PostgreSQL para cooperativas, productos, pedidos e items respetando el MVP de Feria Andina.
- Qué revisé: Que un pedido pertenezca a una sola cooperativa, que productos tenga stock y que pedidos tenga los estados recibido, preparado y entregado con fechas.
- Qué corregí y por qué: Agregué precio_unitario y descuento en pedido_items para congelar el valor al momento de la compra, porque si después la cooperativa cambia el precio del producto, los pedidos viejos no tienen que cambiar de total.

### Paso 2 · Contrato de endpoints
- Prompt: A partir del modelo aprobado, armar el contrato de endpoints para crear pedidos, consultarlos y cambiar su estado con sus códigos HTTP.
- Qué revisé: Que los códigos HTTP tuvieran sentido (201 al crear, 400 en datos inválidos, 404 si no existe, 409 si falta stock) y que no faltara ningún caso del MVP.
- Qué corregí y por qué: Saqué el precio del body de POST /api/pedidos para que lo calcule siempre el servidor desde la tabla de productos, y definí devolver 404 (en vez de 403) en PATCH /api/pedidos/:id/estado si el pedido es de otra cooperativa, para no filtrar si el id existe o no.

### Paso 3 · Estructura en Express
- Prompt: Con el contrato aprobado, armar la estructura de carpetas en api/ separando rutas, controladores, servicios y validaciones según AGENTS.md.
- Qué revisé: Que no cambiara la estructura raíz (web/ y api/), que los nombres estén en español y que app.ts quede separado de index.ts para poder testear sin dejar el puerto abierto.
- Qué corregí y por qué: Dejé un repositorio dual en api/src/db/repositorio.ts con SQL parametrizado para PostgreSQL y respaldo en memoria cuando no hay DATABASE_URL, para que los tests corran siempre sin depender de levantar la base.

### Paso 4 · Validaciones y errores (e implementación con tests)
- Prompt: Completar la tabla de validaciones y códigos HTTP en docs/api-pedidos.md, implementar POST /api/pedidos usando la skill nuevo-endpoint y sumar sus tests en Vitest.
- Qué revisé: Que cada regla de validación tenga su código HTTP claro, que las cantidades repetidas del mismo producto se sumen antes de chequear stock y que los tests cubran 201, 400, 404 y 409.
- Qué corregí y por qué: Probé los endpoints con el servidor HTTP nativo de Node y fetch en Vitest para no agregar dependencias nuevas sin necesidad en esta etapa.

## Una decisión que tomó el equipo (y no la IA)

Definir que los pedidos son siempre de una sola cooperativa, que los precios salen únicamente del servidor y que el repositorio funcione tanto con PostgreSQL como en memoria para poder testear y mostrar la app sin trabarse por entorno. También decidir no sumar librerías nuevas en M2 para respetar la regla de AGENTS.md.

## Qué skill usaría más y por qué

La que más usaría es nuevo-endpoint, porque cada vez que haya que sumar una ruta nueva en el backend (como el catálogo en M3 o el panel de ventas en M6) me obliga a seguir siempre las mismas capas, validar entradas al principio, usar SQL parametrizado y entregar los tests junto con el código.

