import { configureStore } from "@reduxjs/toolkit";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { describe, expect, it } from "vitest";
import carritoReducer, { agregarAlCarrito } from "../store/carritoSlice";
import catalogoReducer from "../store/catalogoSlice";
import sesionReducer from "../store/sesionSlice";
import { PanelCarrito } from "./PanelCarrito";

function crearStoreDePrueba() {
  return configureStore({
    reducer: {
      catalogo: catalogoReducer,
      sesion: sesionReducer,
      carrito: carritoReducer,
    },
  });
}

describe("PanelCarrito", () => {
  it("muestra el mensaje de carrito vacío cuando no hay productos", () => {
    const storePrueba = crearStoreDePrueba();
    render(
      <Provider store={storePrueba}>
        <PanelCarrito cooperativaId="coop-1" />
      </Provider>
    );

    expect(screen.getByText(/El carrito está vacío/i)).toBeInTheDocument();
  });

  it("calcula y muestra el total cuando se agregan productos al carrito", () => {
    const storePrueba = crearStoreDePrueba();
    storePrueba.dispatch(
      agregarAlCarrito({
        id: "prod-2",
        nombre: "Quinua real orgánica",
        precio: 4200,
        stock: 12,
        unidad: "kg",
        cooperativaId: "coop-1",
      })
    );
    storePrueba.dispatch(
      agregarAlCarrito({
        id: "prod-2",
        nombre: "Quinua real orgánica",
        precio: 4200,
        stock: 12,
        unidad: "kg",
        cooperativaId: "coop-1",
      })
    );

    render(
      <Provider store={storePrueba}>
        <PanelCarrito cooperativaId="coop-1" />
      </Provider>
    );

    expect(screen.getByText("Quinua real orgánica")).toBeInTheDocument();
    expect(screen.getByText("$8.400,00")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Confirmar pedido" })
    ).toBeInTheDocument();
  });
});

