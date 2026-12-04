import React, { useEffect } from "react";
import { cargarCatalogo } from "../store/catalogoSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { ProductoCatalogo } from "../types/producto";
import styles from "./Catalogo.module.css";
import { TarjetaProducto } from "./TarjetaProducto";

export interface CatalogoProps {
  cooperativaId: string;
  pagina?: number;
  onAgregarAlCarrito?: (producto: ProductoCatalogo) => void;
}

/**
 * Pantalla del catálogo de productos para una cooperativa.
 * Lee el estado desde Redux (carga, éxito y error) y renderiza cada producto con TarjetaProducto.
 */
export function Catalogo({
  cooperativaId,
  pagina = 1,
  onAgregarAlCarrito,
}: CatalogoProps): React.ReactElement {
  const dispatch = useAppDispatch();
  const { items, estado, error, total } = useAppSelector(
    (state) => state.catalogo
  );

  useEffect(() => {
    void dispatch(cargarCatalogo({ cooperativaId, pagina }));
  }, [dispatch, cooperativaId, pagina]);

  if (estado === "cargando" || estado === "inactivo") {
    return (
      <p className={styles.mensaje} role="status">
        Cargando catálogo...
      </p>
    );
  }

  if (estado === "error") {
    return (
      <p className={styles.error} role="alert">
        {error ?? "No se pudo cargar el catálogo"}
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <p className={styles.mensaje}>
        Esta cooperativa todavía no tiene productos publicados.
      </p>
    );
  }

  return (
    <section className={styles.seccion} aria-label="Catálogo de productos">
      <h2>Productos ({total})</h2>
      <div className={styles.grilla}>
        {items.map((producto) => (
          <TarjetaProducto
            key={producto.id}
            producto={producto}
            onAgregar={onAgregarAlCarrito}
          />
        ))}
      </div>
    </section>
  );
}

