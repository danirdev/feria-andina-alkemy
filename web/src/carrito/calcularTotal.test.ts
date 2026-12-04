import { describe, expect, it } from "vitest";
import { calcularTotal } from "./calcularTotal";

describe("calcularTotal", () => {
  it("devuelve 0 cuando el carrito está vacío", () => {
    expect(calcularTotal([])).toBe(0);
  });

  it("aplica el descuento de un producto", () => {
    expect(
      calcularTotal([{ precio: 100, cantidad: 2, descuento: 0.1 }]),
    ).toBe(180);
  });

  it("lanza un error si la cantidad es negativa", () => {
    expect(() => calcularTotal([{ precio: 50, cantidad: -1 }])).toThrow(
      "Cantidad inválida",
    );
  });
});
