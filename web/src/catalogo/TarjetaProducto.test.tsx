import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TarjetaProducto } from "./TarjetaProducto";

describe("TarjetaProducto", () => {
  it("muestra nombre, precio en pesos y stock disponible", () => {
    render(
      <TarjetaProducto
        producto={{
          id: "prod-1",
          nombre: "Poncho tejido en telar",
          precio: 38500,
          stock: 5,
          unidad: "unidad",
          cooperativaId: "coop-1",
        }}
      />
    );

    expect(
      screen.getByRole("heading", { name: "Poncho tejido en telar" })
    ).toBeInTheDocument();
    expect(screen.getByText(/\$38\.500,00/)).toBeInTheDocument();
    expect(screen.getByText("Stock: 5")).toBeInTheDocument();
    expect(screen.queryByText("Sin stock")).not.toBeInTheDocument();
  });

  it('muestra "Sin stock" cuando el stock del producto es 0', () => {
    render(
      <TarjetaProducto
        producto={{
          id: "prod-3",
          nombre: "Cerámica pintada a mano",
          precio: 9500,
          stock: 0,
          unidad: "unidad",
          cooperativaId: "coop-1",
        }}
      />
    );

    expect(
      screen.getByRole("heading", { name: "Cerámica pintada a mano" })
    ).toBeInTheDocument();
    expect(screen.getByText(/\$9\.500,00/)).toBeInTheDocument();
    expect(screen.getByText("Sin stock")).toBeInTheDocument();
  });
});

