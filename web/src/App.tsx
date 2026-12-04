import React, { useEffect } from "react";
import styles from "./App.module.css";
import { PanelCarrito } from "./carrito/PanelCarrito";
import { Catalogo } from "./catalogo/Catalogo";
import { PanelCooperativa } from "./cooperativa/PanelCooperativa";
import { agregarAlCarrito, vaciarCarrito } from "./store/carritoSlice";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import {
  cambiarRol,
  cargarCooperativas,
  seleccionarCooperativaActiva,
} from "./store/sesionSlice";

export function App(): React.ReactElement {
  const dispatch = useAppDispatch();
  const { rol, cooperativaActivaId, cooperativas } = useAppSelector(
    (state) => state.sesion
  );

  useEffect(() => {
    void dispatch(cargarCooperativas());
  }, [dispatch]);

  const manejarCambioCooperativa = (nuevoId: string): void => {
    dispatch(seleccionarCooperativaActiva(nuevoId));
    dispatch(vaciarCarrito());
  };

  return (
    <main>
      <header className={styles.encabezado}>
        <div className={styles.tituloBloque}>
          <h1>Feria Andina</h1>
          <p>
            Catálogo directo, pedidos y ventas para cooperativas de la Quebrada y
            la Puna
          </p>
        </div>

        <div className={styles.barraSesion}>
          <div className={styles.roles} role="group" aria-label="Elegir rol">
            <button
              type="button"
              className={`${styles.botonRol} ${
                rol === "comprador" ? styles.rolActivo : ""
              }`}
              onClick={() => dispatch(cambiarRol("comprador"))}
            >
              Modo Comprador
            </button>
            <button
              type="button"
              className={`${styles.botonRol} ${
                rol === "cooperativa" ? styles.rolActivo : ""
              }`}
              onClick={() => dispatch(cambiarRol("cooperativa"))}
            >
              Modo Cooperativa
            </button>
          </div>

          <label
            className={styles.selectorCooperativa}
            htmlFor="selector-cooperativa"
          >
            Cooperativa:
            <select
              id="selector-cooperativa"
              value={cooperativaActivaId}
              onChange={(evento) =>
                manejarCambioCooperativa(evento.target.value)
              }
            >
              {cooperativas.length === 0 ? (
                <option value="coop-1">Manos de la Quebrada</option>
              ) : (
                cooperativas.map((coop) => (
                  <option key={coop.id} value={coop.id}>
                    {coop.nombre}
                  </option>
                ))
              )}
            </select>
          </label>
        </div>
      </header>

      {rol === "comprador" ? (
        <div className={styles.layoutComprador}>
          <Catalogo
            cooperativaId={cooperativaActivaId}
            onAgregarAlCarrito={(producto) =>
              dispatch(agregarAlCarrito(producto))
            }
          />
          <PanelCarrito cooperativaId={cooperativaActivaId} />
        </div>
      ) : (
        <PanelCooperativa cooperativaId={cooperativaActivaId} />
      )}
    </main>
  );
}
