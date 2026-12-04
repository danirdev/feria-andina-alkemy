export interface ItemCarrito {
  precio: number;
  cantidad: number;
  descuento?: number;
}

/**
 * Calcula el total de un carrito aplicando descuentos (entre 0 y 1)
 * y redondeando el resultado final a 2 decimales.
 */
export function calcularTotal(items: ItemCarrito[]): number {
  let total = 0;

  for (const item of items) {
    if (item.cantidad < 0) {
      throw new Error("Cantidad inválida");
    }

    if (item.precio < 0) {
      throw new Error("Precio inválido");
    }

    const descuento = item.descuento ?? 0;
    if (descuento < 0 || descuento > 1) {
      throw new Error("Descuento inválido");
    }

    const subtotal = item.precio * item.cantidad * (1 - descuento);
    total += subtotal;
  }

  return Math.round((total + Number.EPSILON) * 100) / 100;
}
