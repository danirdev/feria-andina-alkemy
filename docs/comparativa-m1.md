# Comparativa M1 · calcularTotal

## Herramientas usadas

- Herramienta A: Antigravity (rama exp/antigravity)
- Herramienta B: Cursor (rama exp/cursor)

## Comparación

| Criterio | Herramienta A | Herramienta B |
|---|---|---|
| Tiempo hasta una versión aceptable | 20 segundos | 30 segundos |
| Correcciones necesarias | Ninguna | Ninguna |
| Tests (¿pasan? ¿cubren casos borde?) | Pasan los 3 y prueba redondeo con decimales | Pasan los 3, pero el de descuento da 180 entero |
| Fidelidad a AGENTS.md | Cumplió todo (sin any, en español, sin instalar nada) | Cumplió todo (sin any, en español, sin instalar nada) |

## Qué acepté, qué corregí y por qué

Las dos herramientas resolvieron bien la consigna con el mismo prompt y pasaron los tests y el lint a la primera, sin tener que corregir código.

Al final me quedé con la versión de Antigravity para pasar a main porque el redondeo tiene en cuenta el Number.EPSILON y porque el test de descuento realmente prueba decimales (1999.99 x 2 con 15% da 3399.98), mientras que el de Cursor daba 180 redondo y no probaba el redondeo. La rama exp/cursor la dejé guardada para comparar, ya que Cursor lo resolvió con reduce y Antigravity con un for.

![Resultado de los tests](./tests-m1.png)

![Diferencia entre Antigravity y Cursor](./diff-m1.png)

## Un caso borde que el prompt no contemplaba

Ninguna de las dos validó que el descuento esté entre 0 y 1 ni que el precio no sea negativo. Si alguien pasa un descuento de 15 en lugar de 0.15, la función no avisa y termina devolviendo un total negativo.

## Para qué tarea usaría cada herramienta

Usaría Antigravity para tareas más grandes donde hay que tocar varios archivos y correr tests o comandos. Cursor lo usaría más para cambios puntuales o rápidos sobre un archivo mientras voy escribiendo código.
