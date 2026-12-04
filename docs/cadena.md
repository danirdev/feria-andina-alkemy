# Cadena de prompts · API de pedidos (Clase 2)

Herramienta usada: Antigravity (usando la skill nuevo-endpoint de .agents/skills/).

## Paso 1 · Modelo de datos

Prompt: Diseñar las tablas en PostgreSQL para cooperativas, productos, pedidos y pedido_items respetando el MVP de Feria Andina.

Checkpoint: El modelo cubre productos con stock, pedidos atados a una sola cooperativa y estados recibido, preparado y entregado. Se agregó precio_unitario y descuento dentro de pedido_items para que un cambio de precio futuro no rompa pedidos viejos.

## Paso 2 · Contrato de endpoints

Prompt: A partir del modelo aprobado, definir método, ruta, body, respuestas y códigos HTTP para crear un pedido, consultarlo y cambiar su estado.

Checkpoint: Quedaron definidos POST /api/pedidos, GET /api/pedidos, GET /api/pedidos/:id y PATCH /api/pedidos/:id/estado con códigos 201, 200, 400, 404 y 409. Se definió que el precio y el total los calcula el servidor desde la base de datos y no vienen del cliente.

## Paso 3 · Estructura en Express

Prompt: Con el modelo y el contrato aprobados, proponer la estructura de carpetas en api/ respetando AGENTS.md (rutas, controladores, servicios y validaciones).

Checkpoint: Se mantuvo la estructura simple dentro de api/src/ con nombres en español (rutas, controladores, servicios, validaciones, db y types) y el SQL en api/sql/.

## Paso 4 · Endpoint POST /api/pedidos

Prompt: Usando la skill nuevo-endpoint y docs/api-pedidos.md, implementar las capas de pedidos y el endpoint POST /api/pedidos con validación de stock y código 409 si falta stock.

Checkpoint: El endpoint respeta el contrato, agrupa items repetidos del mismo producto, valida que pertenezcan a la misma cooperativa, descuenta stock y devuelve 409 si no alcanza. Pasó npm run lint sin errores.

## Paso 5 · Tests del endpoint

Prompt: Escribir tests en Vitest para api/src/tests/pedidos.test.ts cubriendo el caso válido (201 y descuento de stock) y todos los errores del contrato (400, 404 y 409).

Checkpoint: Pasan los 7 tests de la API (y los 3 de web) sin agregar dependencias nuevas. Cubren caso feliz, body vacío, producto de otra cooperativa, inexistentes, falta de stock (409), consulta y cambios de estado con control de cooperativa.

## Resumen final

Los pasos de modelo, estructura y tests salieron bien a la primera. Donde más hubo que prestar atención fue en el contrato y el servicio de pedidos: asegurarse de que el precio salga del servidor (no del body), que el stock se descuente bien y que otra cooperativa reciba 404 al intentar cambiar un pedido ajeno.

