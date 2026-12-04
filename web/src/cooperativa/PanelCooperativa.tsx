import React, { useCallback, useEffect, useState } from "react";
import { cargarCatalogo } from "../store/catalogoSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { EstadoPedido, Pedido, ResumenVentas } from "../types/feria";
import styles from "./PanelCooperativa.module.css";

type PestanaCooperativa = "productos" | "pedidos" | "ventas";

export interface PanelCooperativaProps {
  cooperativaId: string;
}

function formatearPesos(valor: number): string {
  return `$${valor.toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function siguienteEstado(estado: EstadoPedido): EstadoPedido | null {
  if (estado === "recibido") return "preparado";
  if (estado === "preparado") return "entregado";
  return null;
}

/**
 * Panel de gestión para el rol cooperativa:
 * ABM de productos con stock, cambio de estado de pedidos y resumen de ventas.
 */
export function PanelCooperativa({
  cooperativaId,
}: PanelCooperativaProps): React.ReactElement {
  const dispatch = useAppDispatch();
  const { items: productos } = useAppSelector((state) => state.catalogo);

  const [pestana, setPestana] = useState<PestanaCooperativa>("productos");
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [ventas, setVentas] = useState<ResumenVentas | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [nombre, setNombre] = useState<string>("");
  const [categoria, setCategoria] = useState<string>("Textiles");
  const [precio, setPrecio] = useState<string>("");
  const [stock, setStock] = useState<string>("5");
  const [unidad, setUnidad] = useState<string>("unidad");

  const cargarPedidos = useCallback(async (): Promise<void> => {
    const res = await fetch(
      `/api/pedidos?cooperativaId=${encodeURIComponent(cooperativaId)}`
    );
    if (res.ok) {
      setPedidos((await res.json()) as Pedido[]);
    }
  }, [cooperativaId]);

  const cargarVentas = useCallback(async (): Promise<void> => {
    const res = await fetch("/api/ventas/resumen", {
      headers: { "x-cooperativa-id": cooperativaId },
    });
    if (res.ok) {
      setVentas((await res.json()) as ResumenVentas);
    }
  }, [cooperativaId]);

  useEffect(() => {
    setMensaje(null);
    setError(null);
    void dispatch(cargarCatalogo({ cooperativaId }));
    void cargarPedidos();
    void cargarVentas();
  }, [dispatch, cooperativaId, cargarPedidos, cargarVentas]);

  const manejarCrearProducto = async (
    evento: React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    evento.preventDefault();
    setMensaje(null);
    setError(null);

    const res = await fetch("/api/productos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-cooperativa-id": cooperativaId,
      },
      body: JSON.stringify({
        nombre,
        categoria,
        precio: Number(precio),
        descuento: 0,
        stock: Number(stock),
        unidad,
      }),
    });

    if (!res.ok) {
      const cuerpo = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      setError(cuerpo?.error ?? "No se pudo crear el producto");
      return;
    }

    setNombre("");
    setPrecio("");
    setStock("5");
    setMensaje("Producto publicado correctamente.");
    void dispatch(cargarCatalogo({ cooperativaId }));
  };

  const manejarAjustarStock = async (
    productoId: string,
    nuevoStock: number
  ): Promise<void> => {
    if (nuevoStock < 0) return;
    setError(null);
    const res = await fetch(`/api/productos/${productoId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-cooperativa-id": cooperativaId,
      },
      body: JSON.stringify({ stock: nuevoStock }),
    });
    if (!res.ok) {
      setError("No se pudo actualizar el stock");
      return;
    }
    void dispatch(cargarCatalogo({ cooperativaId }));
  };

  const manejarEliminarProducto = async (productoId: string): Promise<void> => {
    setError(null);
    const res = await fetch(`/api/productos/${productoId}`, {
      method: "DELETE",
      headers: { "x-cooperativa-id": cooperativaId },
    });
    if (!res.ok) {
      setError("No se pudo eliminar el producto");
      return;
    }
    setMensaje("Producto eliminado.");
    void dispatch(cargarCatalogo({ cooperativaId }));
  };

  const manejarAvanzarEstado = async (
    pedidoId: string,
    proximo: EstadoPedido
  ): Promise<void> => {
    setError(null);
    setMensaje(null);
    const res = await fetch(`/api/pedidos/${pedidoId}/estado`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-cooperativa-id": cooperativaId,
      },
      body: JSON.stringify({ estado: proximo }),
    });

    if (!res.ok) {
      const cuerpo = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      setError(cuerpo?.error ?? "No se pudo actualizar el estado");
      return;
    }

    setMensaje(`Pedido ${pedidoId} marcado como ${proximo}.`);
    await cargarPedidos();
    await cargarVentas();
  };

  return (
    <section className={styles.contenedor} aria-label="Panel de cooperativa">
      <div className={styles.pestanas} role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={pestana === "productos"}
          className={`${styles.pestana} ${
            pestana === "productos" ? styles.pestanaActiva : ""
          }`}
          onClick={() => setPestana("productos")}
        >
          Productos ({productos.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={pestana === "pedidos"}
          className={`${styles.pestana} ${
            pestana === "pedidos" ? styles.pestanaActiva : ""
          }`}
          onClick={() => {
            setPestana("pedidos");
            void cargarPedidos();
          }}
        >
          Pedidos ({pedidos.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={pestana === "ventas"}
          className={`${styles.pestana} ${
            pestana === "ventas" ? styles.pestanaActiva : ""
          }`}
          onClick={() => {
            setPestana("ventas");
            void cargarVentas();
          }}
        >
          Panel de ventas
        </button>
      </div>

      {mensaje && (
        <p className={styles.mensaje} role="status">
          {mensaje}
        </p>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {pestana === "productos" && (
        <>
          <div className={styles.tarjeta}>
            <h3>Publicar producto nuevo</h3>
            <form
              className={styles.formulario}
              onSubmit={(e) => {
                void manejarCrearProducto(e);
              }}
            >
              <label>
                Nombre
                <input
                  type="text"
                  required
                  placeholder="Ej. Manta de telar"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                />
              </label>
              <label>
                Categoría
                <input
                  type="text"
                  required
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                />
              </label>
              <label>
                Precio ($)
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={precio}
                  onChange={(e) => setPrecio(e.target.value)}
                />
              </label>
              <label>
                Stock
                <input
                  type="number"
                  required
                  min="0"
                  step="1"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                />
              </label>
              <label>
                Unidad
                <input
                  type="text"
                  required
                  value={unidad}
                  onChange={(e) => setUnidad(e.target.value)}
                />
              </label>
              <button type="submit" className={styles.botonPrimario}>
                Publicar producto
              </button>
            </form>
          </div>

          <div className={styles.lista}>
            {productos.map((prod) => (
              <div key={prod.id} className={styles.fila}>
                <div>
                  <strong>{prod.nombre}</strong>
                  <div>
                    {formatearPesos(prod.precio)} / {prod.unidad} · Stock:{" "}
                    <strong>{prod.stock}</strong>
                  </div>
                </div>
                <div className={styles.acciones}>
                  <button
                    type="button"
                    className={styles.botonSecundario}
                    onClick={() => {
                      void manejarAjustarStock(prod.id, prod.stock - 1);
                    }}
                  >
                    -1 stock
                  </button>
                  <button
                    type="button"
                    className={styles.botonSecundario}
                    onClick={() => {
                      void manejarAjustarStock(prod.id, prod.stock + 1);
                    }}
                  >
                    +1 stock
                  </button>
                  <button
                    type="button"
                    className={styles.botonPeligro}
                    onClick={() => {
                      void manejarEliminarProducto(prod.id);
                    }}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {pestana === "pedidos" && (
        <div className={styles.lista}>
          {pedidos.length === 0 ? (
            <p>Todavía no hay pedidos para esta cooperativa.</p>
          ) : (
            pedidos.map((pedido) => {
              const proximo = siguienteEstado(pedido.estado);
              return (
                <div key={pedido.id} className={styles.fila}>
                  <div>
                    <strong>{pedido.id}</strong> · {pedido.compradorNombre}{" "}
                    <span className={styles.estado}>{pedido.estado}</span>
                    <div>
                      Total: {formatearPesos(pedido.total)} ·{" "}
                      {pedido.creadoEn.slice(0, 10)}
                    </div>
                  </div>
                  {proximo && (
                    <button
                      type="button"
                      className={styles.botonPrimario}
                      onClick={() => {
                        void manejarAvanzarEstado(pedido.id, proximo);
                      }}
                    >
                      Marcar como {proximo}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {pestana === "ventas" && ventas && (
        <>
          <div className={styles.resumenGrid}>
            <div className={styles.kpi}>
              <span>Total recaudado</span>
              <strong>{formatearPesos(ventas.totalRecaudado)}</strong>
            </div>
            <div className={styles.kpi}>
              <span>Pedidos recibidos</span>
              <strong>{ventas.cantidadPedidos}</strong>
            </div>
          </div>

          <div className={styles.tarjeta}>
            <h3>Ventas por producto</h3>
            <div className={styles.tablaContenedor}>
              <table className={styles.tabla}>
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Unidades</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {ventas.porProducto.map((fila) => (
                    <tr key={fila.productoId}>
                      <td>{fila.nombre}</td>
                      <td>{fila.unidadesVendidas}</td>
                      <td>{formatearPesos(fila.totalVendido)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className={styles.tarjeta}>
            <h3>Ventas por mes</h3>
            <div className={styles.tablaContenedor}>
              <table className={styles.tabla}>
                <thead>
                  <tr>
                    <th>Mes</th>
                    <th>Pedidos</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {ventas.porMes.map((fila) => (
                    <tr key={fila.mes}>
                      <td>{fila.mes}</td>
                      <td>{fila.cantidadPedidos}</td>
                      <td>{formatearPesos(fila.totalVendido)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

