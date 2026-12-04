import React from "react";
import { ProductoCatalogo } from "../types/producto";
import styles from "./TarjetaProducto.module.css";

export interface TarjetaProductoProps {
  producto: ProductoCatalogo;
  onAgregar?: (producto: ProductoCatalogo) => void;
}

function formatearPrecioEnPesos(precio: number): string {
  return `$${precio.toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Muestra un producto del catálogo con su nombre, precio en pesos
 * y disponibilidad de stock (o "Sin stock" cuando el stock es 0).
 */
export function TarjetaProducto({
  producto,
  onAgregar,
}: TarjetaProductoProps): React.ReactElement {
  const sinStock = producto.stock === 0;

  return (
    <article className={styles.tarjeta} aria-label={producto.nombre}>
      <h3 className={styles.nombre}>{producto.nombre}</h3>
      <p className={styles.precio}>
        {formatearPrecioEnPesos(producto.precio)}{" "}
        <span className={styles.unidad}>/ {producto.unidad}</span>
      </p>
      {sinStock ? (
        <p className={styles.sinStock}>Sin stock</p>
      ) : (
        <p className={styles.stock}>Stock: {producto.stock}</p>
      )}
      {onAgregar && (
        <button
          type="button"
          className={styles.botonAgregar}
          disabled={sinStock}
          onClick={() => onAgregar(producto)}
        >
          {sinStock ? "No disponible" : "Agregar al carrito"}
        </button>
      )}
    </article>
  );
}

