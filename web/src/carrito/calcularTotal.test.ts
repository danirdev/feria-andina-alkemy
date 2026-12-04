import { describe, expect, it } from "vitest";
import { calcularTotal } from "./calcularTotal";

describe("calcularTotal", () => {
  it("devuelve 0 para un carrito vacío", () => {
    expect(calcularTotal([])).toBe(0);
  });

  it("calcula el total de un producto con descuento redondeado a 2 decimales", () => {
    const items = [{ precio: 1999.99, cantidad: 2, descuento: 0.15 }];
    expect(calcularTotal(items)).toBe(3399.98);
  });

  it('lanza Error("Cantidad inválida") si alguna cantidad es negativa', () => {
    const items = [{ precio: 4200, cantidad: -1 }];
    expect(() => calcularTotal(items)).toThrowError("Cantidad inválida");
  });

  it("devuelve 0 cuando la cantidad es exactamente 0 (límite inferior)", () => {
    expect(calcularTotal([{ precio: 4200, cantidad: 0 }])).toBe(0);
  });

  it("aplica correctamente los límites de descuento 0 y 1", () => {
    expect(
      calcularTotal([{ precio: 5000, cantidad: 2, descuento: 0 }])
    ).toBe(10000);
    expect(
      calcularTotal([{ precio: 5000, cantidad: 2, descuento: 1 }])
    ).toBe(0);
  });

  it("lanza error si el descuento está fuera del rango [0, 1]", () => {
    expect(() =>
      calcularTotal([{ precio: 5000, cantidad: 1, descuento: -0.01 }])
    ).toThrowError("Descuento inválido");
    expect(() =>
      calcularTotal([{ precio: 5000, cantidad: 1, descuento: 1.01 }])
    ).toThrowError("Descuento inválido");
  });

  it("lanza error si el precio es negativo", () => {
    expect(() =>
      calcularTotal([{ precio: -100, cantidad: 1 }])
    ).toThrowError("Precio inválido");
  });

  it("redondea correctamente casos límite de punto flotante (1.005 -> 1.01)", () => {
    expect(calcularTotal([{ precio: 1.005, cantidad: 1 }])).toBe(1.01);
  });
});
