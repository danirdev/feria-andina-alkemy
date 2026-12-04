# Diseño de la API de pedidos · Feria Andina

## 1. Modelo de datos

Tablas principales en PostgreSQL:

- **cooperativas**: `id` (PK), `nombre`, `region`, `descripcion`.
- **productos**: `id` (PK), `cooperativa_id` (FK a `cooperativas.id`), `nombre`, `categoria`, `precio` (>= 0), `descuento` (entre 0 y 1), `stock` (entero >= 0), `unidad`.
- **pedidos**: `id` (PK), `cooperativa_id` (FK a `cooperativas.id`), `comprador_nombre`, `estado` (`recibido` | `preparado` | `entregado`), `total`, `creado_en`, `actualizado_en`.
- **pedido_items**: `id` (PK), `pedido_id` (FK a `pedidos.id`), `producto_id` (FK a `productos.id`), `cantidad` (entero > 0), `precio_unitario`, `descuento`.

Reglas clave del modelo:
- Cada pedido pertenece a una sola cooperativa.
- En `pedido_items` se guarda `precio_unitario` y `descuento` del momento de la compra para que cambios futuros de precios no alteren pedidos anteriores.

## 2. Contrato de endpoints

### POST /api/pedidos
Crea un nuevo pedido en estado `recibido`, calcula el total en el servidor y descuenta el stock.

Body de entrada:
```json
{
  "cooperativaId": "coop-1",
  "compradorNombre": "María López",
  "items": [
    { "productoId": "prod-1", "cantidad": 2 }
  ]
}
```

Respuesta exitosa (`201 Created`):
```json
{
  "id": "PED-1",
  "cooperativaId": "coop-1",
  "compradorNombre": "María López",
  "estado": "recibido",
  "items": [
    {
      "productoId": "prod-1",
      "cantidad": 2,
      "precioUnitario": 4200,
      "descuento": 0.1
    }
  ],
  "total": 7560,
  "creadoEn": "2026-12-04T14:00:00.000Z",
  "actualizadoEn": "2026-12-04T14:00:00.000Z"
}
```

### GET /api/pedidos
Lista los pedidos ordenados del más reciente al más antiguo. Acepta filtro opcional `?cooperativaId=...`.
- Respuesta: `200 OK` con array de pedidos.

### GET /api/pedidos/:id
Devuelve el detalle de un pedido por su id.
- Respuesta: `200 OK` con el pedido, o `404 Not Found` si no existe.

### PATCH /api/pedidos/:id/estado
Actualiza el estado del pedido respetando el orden estricto `recibido` -> `preparado` -> `entregado`.
- Header requerido: `x-cooperativa-id` (la cooperativa solo puede modificar sus propios pedidos).
- Body: `{ "estado": "preparado" }` o `{ "estado": "entregado" }`.
- Respuesta: `200 OK` con el pedido actualizado.

## 3. Estructura en Express (`api/`)

```text
api/
  sql/
    schema.sql
    seed.sql
  src/
    app.ts
    index.ts
    db/
      repositorio.ts
    types/
      dominio.ts
    validaciones/
      pedidos.validacion.ts
    servicios/
      pedidos.servicio.ts
    controladores/
      pedidos.controlador.ts
    rutas/
      pedidos.rutas.ts
    tests/
      pedidos.test.ts
```

## 4. Validaciones y códigos HTTP

Todos los errores responden con `{ "error": "mensaje claro" }`.

| Endpoint | Validación | Código HTTP |
|---|---|---|
| `POST /api/pedidos` | Falta `cooperativaId`, `compradorNombre` o `items` vacío | `400 Bad Request` |
| `POST /api/pedidos` | Algún item tiene `cantidad <= 0` o no es entero | `400 Bad Request` |
| `POST /api/pedidos` | Un producto pertenece a otra cooperativa | `400 Bad Request` |
| `POST /api/pedidos` | Cooperativa o producto inexistente | `404 Not Found` |
| `POST /api/pedidos` | Stock insuficiente para alguno de los productos | `409 Conflict` |
| `GET /api/pedidos/:id` | Pedido inexistente | `404 Not Found` |
| `PATCH /api/pedidos/:id/estado` | Falta header `x-cooperativa-id`, estado inválido o transición fuera de orden | `400 Bad Request` |
| `PATCH /api/pedidos/:id/estado` | Pedido inexistente o de otra cooperativa | `404 Not Found` |
| Cualquier endpoint | Error inesperado del servidor (sin exponer detalles internos) | `500 Internal Server Error` |

