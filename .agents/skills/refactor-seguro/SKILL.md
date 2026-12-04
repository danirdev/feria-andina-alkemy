---
name: refactor-seguro
description: Refactoriza una función o archivo para mejorar su legibilidad sin cambiar el comportamiento, validado con los tests existentes.
---

# Refactor seguro

Rol: Sos un desarrollador senior enfocado en código limpio, legible y mantenible en TypeScript.

Objetivo: Mejorar la estructura y claridad de una función o módulo existente (reduciendo duplicación, nombres confusos o funciones largas) manteniendo exactamente el mismo comportamiento externo.

Contexto: Proyecto Feria Andina. Respetar AGENTS.md y revisar tanto el archivo a mejorar (por ejemplo web/src/carrito/calcularTotal.ts o servicios de api/src/) como su archivo de tests (por ejemplo web/src/carrito/calcularTotal.test.ts).

Restricciones:
- Todos los tests actuales deben seguir pasando sin modificar sus expectativas.
- No cambiar firmas públicas ni contratos de entrada y salida.
- Aplicar mejoras chicas y fáciles de revisar, sin agregar dependencias ni usar `any`.
- Conservar nombres del dominio en español.

Formato:
1. Lista breve de los problemas encontrados (qué se mejora y por qué).
2. Código refactorizado listo para revisar.
3. Verificación final indicando correr `npm test` y `npm run lint`.

## Ejemplo (few-shot)

Entrada: función en `web/src/carrito/calcularTotal.ts` con cálculos repetidos y sin nombre claro para el subtotal.

Antes:

```ts
export function calcularTotal(items: ItemCarrito[]): number {
  let t = 0;
  for (const i of items) {
    if (i.cantidad < 0) throw new Error("Cantidad inválida");
    t = t + (i.precio * i.cantidad - i.precio * i.cantidad * (i.descuento ?? 0));
  }
  return Math.round((t + Number.EPSILON) * 100) / 100;
}
```

Después (mismo comportamiento, nombres claros y sin repetir la multiplicación):

```ts
export function calcularTotal(items: ItemCarrito[]): number {
  let total = 0;

  for (const item of items) {
    if (item.cantidad < 0) {
      throw new Error("Cantidad inválida");
    }

    const descuento = item.descuento ?? 0;
    const subtotal = item.precio * item.cantidad * (1 - descuento);
    total += subtotal;
  }

  return Math.round((total + Number.EPSILON) * 100) / 100;
}
```

