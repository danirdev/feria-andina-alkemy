# Guion para la Demo Técnica · Clase 5 (Feria Andina)

Guía práctica siguiendo los 5 bloques de la rúbrica de Clase 5 (12 puntos).

## Antes de empezar (checklist)

- Tener dos terminales abiertas en `D:\programacion\proyectos\feria-andina-alkemy`:
  - Terminal 1: `npm run dev:api` (arranca con datos precargados: 2 cooperativas, 4 productos y 3 pedidos históricos).
  - Terminal 2: `npm run dev:web` (abrir `http://localhost:5173` en el navegador).
- Tener abierto en una pestaña del editor: `docs/impacto.md`, `docs/bitacora.md` y `.github/workflows/ci.yml`.
- **Plan B:** grabar antes un video corto de 2 minutos haciendo el recorrido completo del Bloque 2, por si se corta internet o falla algo en vivo.

---

## Bloque 1 · El problema en una frase (~20 segundos)

"Las cooperativas de la Quebrada y la Puna venden por WhatsApp y en ferias sin control de stock, pierden pedidos y no ven cuánto venden por producto ni por mes; Feria Andina les da un catálogo con stock real, gestión de pedidos y panel de ventas usable desde el celular."

---

## Bloque 2 · El recorrido en vivo sin cortes (~2 a 3 minutos)

Hacerlo seguido y sin abrir código en el medio:

1. **Publicar producto (Modo Cooperativa · Manos de la Quebrada):**
   - Entrar en **Modo Cooperativa** -> pestaña **Productos**.
   - Publicar un producto nuevo (ej. "Dulce de cayote", categoría "Conservas", precio `5400`, stock `4`, unidad `frasco`). Mostrar que aparece en la lista.
2. **Comprar y descontar stock (Modo Comprador):**
   - Cambiar a **Modo Comprador**.
   - Mostrar que "Cerámica pintada a mano" aparece como **Sin stock** (botón deshabilitado) y que el producto recién publicado ya está disponible.
   - Agregar 2 unidades de "Dulce de cayote" al carrito, mostrar el total calculado (`$10.800,00`), escribir un nombre y confirmar el pedido.
   - Señalar el mensaje de confirmación (`PED-4`, estado `recibido`) y que el stock bajó automáticamente de `4` a `2`.
3. **Cambiar estado del pedido (Modo Cooperativa):**
   - Volver a **Modo Cooperativa** -> pestaña **Pedidos**.
   - Mostrar el pedido `PED-4` recién llegado y hacer clic en **Marcar como preparado** y luego **Marcar como entregado** (respetando el orden `recibido -> preparado -> entregado`).
4. **Ver ventas (Panel de ventas):**
   - Abrir la pestaña **Panel de ventas** y mostrar cómo ya refleja el total recaudado, las ventas agrupadas por producto y por mes (`2026-11` y `2026-12`) incluyendo el pedido recién creado.

---

## Bloque 3 · Una decisión técnica y calidad (~1 minuto)

- **Decisión de arquitectura:** separar el backend en capas (`rutas`, `controladores`, `servicios`, `validaciones`, `repositorio`) con un **repositorio dual**: consultas SQL 100% parametrizadas para PostgreSQL cuando hay `DATABASE_URL`, y respaldo en memoria con el mismo contrato cuando no hay base levantada.
- **Alternativa descartada:** acoplar Express directo a PostgreSQL o cargar datos fijos en el frontend. Si lo acoplábamos directo, CI y la demo dependían de levantar Postgres; si dejábamos todo en el front, no se probaba el contrato REST ni el stock real.
- **Cómo aseguré la calidad:** TypeScript estricto sin `any`, **28 tests automáticos** (unitarios con casos borde, Supertest en la API y Testing Library en React), OpenAPI alineado y pipeline de CI en `.github/workflows/ci.yml` corriendo `npm ci`, `lint`, `test` y `build`.

---

## Bloque 4 · La IA: un acierto y un error con datos (~1 minuto)

Apoyarse en `docs/impacto.md`:
- **Acierto medido:** en la API de pedidos y el ABM/panel de ventas, usar la skill `nuevo-endpoint` y la cadena de prompts bajó una tarea estimada en ~3 horas a ~40 minutos manteniendo las mismas capas, SQL parametrizado y tests desde el arranque.
- **Error real detectado y corregido:**
  1. En M2 la IA generó `GET /api/pedidos/:id` sin control de cooperativa; en la auditoría de M4 (OWASP A01: Broken Access Control) escribí primero un test que falló (devolvía `200` a otra cooperativa), después apliqué el fix exigiendo `x-cooperativa-id` (`404` si es ajeno) y el test pasó.
  2. En M3 al instalar `@testing-library/jest-dom` sin fijar versión bajó la v8 (que pide Vitest 5) y rompió la instalación con Vitest 2; hubo que fijar manualmente `^6.6.3`.

---

## Bloque 5 · Preguntas

Posibles preguntas rápidas y cómo responderlas:
- **¿Por qué devolvés `404` y no `403` si otra cooperativa consulta un pedido ajeno?** Para no revelar que ese ID existe en otra cooperativa.
- **¿Cómo evitás que un comprador mande un precio falso?** `POST /api/pedidos` solo recibe `productoId` y `cantidad`; el precio y el descuento los toma siempre el servidor desde la tabla de productos.
- **¿Qué quedó fuera del MVP?** Pagos online, envíos con seguimiento, notificaciones y app nativa (documentado en el README como próximos pasos).

