# Bitácora M4 · Calidad antes del deploy

## Tests

- Regla elegida: cálculo de total con descuentos en web/src/carrito/calcularTotal.ts y creación de pedidos con validación de stock en POST /api/pedidos.
- Casos borde de la IA (✅ validados / ❌ descartados):
  - ✅ Cantidad igual a 0 (límite inferior, debe devolver 0).
  - ✅ Límites exactos de descuento 0 y 1 (0% y 100%).
  - ✅ Descuento fuera de rango (-0.01 y 1.01, debe lanzar "Descuento inválido").
  - ✅ Precio negativo (-100, debe lanzar "Precio inválido").
  - ✅ Redondeo de punto flotante en límite (1.005 -> 1.01).
  - ✅ Items repetidos del mismo producto en POST /api/pedidos superando el stock disponible (409).
  - ❌ Descartado: validar tipo de moneda o conversión a dólares, porque Feria Andina trabaja solo en pesos argentinos.
- Qué mostró la cobertura:
  - En web, calcularTotal.ts y TarjetaProducto.tsx quedaron al 100%, mientras que Catalogo.tsx y catalogoSlice.ts siguen sin tests propios (0%).
  - En api, productos.servicio.ts y productos.validacion.ts quedaron al 100%, y pedidos.servicio.ts en 90,4%. Lo que quedó sin cubrir son las ramas de consulta SQL real contra PostgreSQL (solo corren cuando hay DATABASE_URL) y el listado GET /api/pedidos.

## Refactors

| Smell | Archivo | Commit |
|---|---|---|
| Función larga con varias responsabilidades mezcladas (crearPedidoServicio) | api/src/servicios/pedidos.servicio.ts | 87e3a47 |
| Lógica de respuesta de errores HTTP duplicada entre controladores | api/src/controladores/errores.ts, pedidos.controlador.ts y productos.controlador.ts | 50db586 |

## Code review (commits del catálogo M3: edc296d y 6b6ae49)

| Comentario de la IA | Veredicto | Motivo |
|---|---|---|
| Validar que el parámetro pagina no acepte decimales ni texto en GET /api/productos | 🟢 correcto | Ya se había protegido con regex de enteros positivos y test de 400, es clave para evitar errores en OFFSET. |
| Agregar un caché en memoria para el catálogo de productos | 🟡 discutible | Para el MVP de Feria Andina agrega complejidad innecesaria y puede mostrar stock viejo cuando se confirma un pedido. |
| Usar SELECT * en el repositorio para simplificar la query de productos | 🔴 incorrecto | Rompe la regla de traer solo las columnas que usa el front y expone campos que el catálogo no necesita. |

- Mi observación: en web/src/App.tsx el selector de cooperativas tiene los dos nombres cargados a mano en el JSX en vez de pedirlos al backend; para M3 sirvió para probar el catálogo, pero para el MVP final conviene traerlos desde un endpoint GET /api/cooperativas.

## Seguridad

- npm audit: al correr npm audit --omit=dev dio 0 vulnerabilidades en producción. El audit completo reportó 10 avisos (6 moderate, 1 high, 3 critical) únicamente en devDependencies de build/testing que requieren --force con cambios incompatibles, así que no se forzó el cambio. También revisé el repo y el historial de Git y no hay archivos .env ni secretos (solo .env.example con valores ficticios).
- Vulnerabilidad corregida: GET /api/pedidos/:id permitía que cualquier usuario o cooperativa consultara el pedido de otra cooperativa conociendo el id (categoría OWASP: A01:2025 Broken Access Control). Se exigió el header x-cooperativa-id y se devolvió 404 cuando el pedido pertenece a otra cooperativa.
- Test que lo demuestra: "bloquea consultar un pedido ajeno (404) o sin x-cooperativa-id (400)" en api/src/tests/pedidos.test.ts. Antes del fix falló devolviendo 200; después del fix pasaron los 22 tests del proyecto.

