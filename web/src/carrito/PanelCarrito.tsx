import React, { useState } from "react";
import {
  actualizarCantidadCarrito,
  confirmarPedido,
  vaciarCarrito,
} from "../store/carritoSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { calcularTotal } from "./calcularTotal";
import styles from "./PanelCarrito.module.css";

export interface PanelCarritoProps {
  cooperativaId: string;
}

function formatearPesos(valor: number): string {
  return `$${valor.toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Muestra el carrito del comprador, calcula el total con calcularTotal
 * y permite confirmar el pedido contra POST /api/pedidos.
 */
export function PanelCarrito({
  cooperativaId,
}: PanelCarritoProps): React.ReactElement {
  const dispatch = useAppDispatch();
  const { items, enviando, error, ultimoPedido } = useAppSelector(
    (state) => state.carrito
  );
  const [compradorNombre, setCompradorNombre] = useState<string>("");

  const total = calcularTotal(
    items.map((item) => ({
      precio: item.producto.precio,
      cantidad: item.cantidad,
    }))
  );

  const manejarConfirmar = (evento: React.FormEvent<HTMLFormElement>): void => {
    evento.preventDefault();
    if (items.length === 0 || compradorNombre.trim() === "") {
      return;
    }

    void dispatch(
      confirmarPedido({
        cooperativaId,
        compradorNombre: compradorNombre.trim(),
        items: items.map((item) => ({
          productoId: item.producto.id,
          cantidad: item.cantidad,
        })),
      })
    );
  };

  return (
    <aside className={styles.panel} aria-label="Tu pedido">
      <div className={styles.cabecera}>
        <h2>Tu pedido</h2>
        {items.length > 0 && (
          <button
            type="button"
            className={styles.botonTexto}
            onClick={() => dispatch(vaciarCarrito())}
          >
            Vaciar
          </button>
        )}
      </div>

      {ultimoPedido && (
        <p className={styles.ok} role="status">
          Pedido {ultimoPedido.id} confirmado ({ultimoPedido.estado}) · Total:{" "}
          {formatearPesos(ultimoPedido.total)}
        </p>
      )}

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {items.length === 0 ? (
        <p className={styles.vacio}>
          El carrito está vacío. Elegí productos del catálogo para armar tu pedido.
        </p>
      ) : (
        <form onSubmit={manejarConfirmar}>
          <ul className={styles.lista}>
            {items.map((item) => (
              <li key={item.producto.id} className={styles.item}>
                <div>
                  <strong>{item.producto.nombre}</strong>
                  <div>
                    {formatearPesos(item.producto.precio)} × {item.cantidad}
                  </div>
                </div>
                <div className={styles.controles}>
                  <button
                    type="button"
                    className={styles.botonCantidad}
                    aria-label={`Quitar uno de ${item.producto.nombre}`}
                    onClick={() =>
                      dispatch(
                        actualizarCantidadCarrito({
                          productoId: item.producto.id,
                          cantidad: item.cantidad - 1,
                        })
                      )
                    }
                  >
                    -
                  </button>
                  <span>{item.cantidad}</span>
                  <button
                    type="button"
                    className={styles.botonCantidad}
                    aria-label={`Sumar uno de ${item.producto.nombre}`}
                    onClick={() =>
                      dispatch(
                        actualizarCantidadCarrito({
                          productoId: item.producto.id,
                          cantidad: item.cantidad + 1,
                        })
                      )
                    }
                  >
                    +
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className={styles.total}>
            <span>Total estimado</span>
            <span>{formatearPesos(total)}</span>
          </div>

          <label className={styles.campo} htmlFor="nombre-comprador">
            Tu nombre
            <input
              id="nombre-comprador"
              type="text"
              required
              placeholder="Ej. María López"
              value={compradorNombre}
              onChange={(evento) => setCompradorNombre(evento.target.value)}
            />
          </label>

          <button
            type="submit"
            className={styles.botonConfirmar}
            disabled={enviando || compradorNombre.trim() === ""}
          >
            {enviando ? "Confirmando..." : "Confirmar pedido"}
          </button>
        </form>
      )}
    </aside>
  );
}

