import pg from "pg";
import {
  Cooperativa,
  EstadoPedido,
  ItemPedido,
  Pedido,
  Producto,
  ProductoCatalogo,
} from "../types/dominio.js";

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

function crearCooperativasIniciales(): Cooperativa[] {
  return [
    {
      id: "coop-1",
      nombre: "Manos de la Quebrada",
      region: "Quebrada de Humahuaca, Jujuy",
      descripcion:
        "Productores y artesanos de textiles en telar y alimentos regionales.",
    },
    {
      id: "coop-2",
      nombre: "Cooperativa Textil Puna",
      region: "Abra Pampa, Jujuy",
      descripcion:
        "Tejedoras artesanales de fibra de llama y oveja con tintes naturales.",
    },
  ];
}

function crearProductosIniciales(): Producto[] {
  return [
    {
      id: "prod-1",
      cooperativaId: "coop-1",
      nombre: "Poncho tejido en telar",
      categoria: "Textiles",
      precio: 38500,
      descuento: 0.1,
      stock: 5,
      unidad: "unidad",
    },
    {
      id: "prod-2",
      cooperativaId: "coop-1",
      nombre: "Quinua real orgánica",
      categoria: "Granos Andinos",
      precio: 4200,
      descuento: 0,
      stock: 12,
      unidad: "kg",
    },
    {
      id: "prod-3",
      cooperativaId: "coop-1",
      nombre: "Cerámica pintada a mano",
      categoria: "Cerámica",
      precio: 9500,
      descuento: 0.05,
      stock: 0,
      unidad: "unidad",
    },
    {
      id: "prod-4",
      cooperativaId: "coop-2",
      nombre: "Gorrito de lana de llama",
      categoria: "Textiles",
      precio: 12400,
      descuento: 0,
      stock: 8,
      unidad: "unidad",
    },
  ];
}

let cooperativasMemoria: Cooperativa[] = crearCooperativasIniciales();
let productosMemoria: Producto[] = crearProductosIniciales();
let pedidosMemoria: Pedido[] = [];
let secuenciaPedido = 1;

export function reiniciarDatosMemoria(): void {
  cooperativasMemoria = crearCooperativasIniciales();
  productosMemoria = crearProductosIniciales();
  pedidosMemoria = [];
  secuenciaPedido = 1;
}

function usarPostgres(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export async function buscarCooperativaPorId(
  id: string
): Promise<Cooperativa | null> {
  if (!usarPostgres()) {
    return cooperativasMemoria.find((c) => c.id === id) ?? null;
  }

  const resultado = await pool.query<Cooperativa>(
    "SELECT id, nombre, region, descripcion FROM cooperativas WHERE id = $1",
    [id]
  );
  return resultado.rows[0] ?? null;
}

export async function buscarProductosPorIds(ids: string[]): Promise<Producto[]> {
  if (ids.length === 0) {
    return [];
  }

  if (!usarPostgres()) {
    return productosMemoria
      .filter((p) => ids.includes(p.id))
      .map((p) => ({ ...p }));
  }

  const resultado = await pool.query<Producto>(
    `SELECT id,
            cooperativa_id AS "cooperativaId",
            nombre,
            categoria,
            precio::float8 AS precio,
            descuento::float8 AS descuento,
            stock,
            unidad
     FROM productos
     WHERE id = ANY($1::text[])`,
    [ids]
  );
  return resultado.rows;
}

/**
 * Consulta los productos de una cooperativa con paginación usando SQL parametrizado.
 * Trae únicamente las columnas que necesita el catálogo del frontend.
 */
export async function listarProductosPorCooperativaRepositorio(
  cooperativaId: string,
  pagina: number,
  limite: number
): Promise<{ items: ProductoCatalogo[]; total: number }> {
  const offset = (pagina - 1) * limite;

  if (!usarPostgres()) {
    const filtrados = productosMemoria
      .filter((p) => p.cooperativaId === cooperativaId)
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

    const paginados: ProductoCatalogo[] = filtrados
      .slice(offset, offset + limite)
      .map((p) => ({
        id: p.id,
        nombre: p.nombre,
        precio: p.precio,
        stock: p.stock,
        unidad: p.unidad,
        cooperativaId: p.cooperativaId,
      }));

    return { items: paginados, total: filtrados.length };
  }

  const resultadoItems = await pool.query<ProductoCatalogo>(
    `SELECT id,
            nombre,
            precio::float8 AS precio,
            stock,
            unidad,
            cooperativa_id AS "cooperativaId"
     FROM productos
     WHERE cooperativa_id = $1
     ORDER BY nombre ASC
     LIMIT $2 OFFSET $3`,
    [cooperativaId, limite, offset]
  );

  const resultadoTotal = await pool.query<{ total: number }>(
    "SELECT COUNT(*)::int AS total FROM productos WHERE cooperativa_id = $1",
    [cooperativaId]
  );

  return {
    items: resultadoItems.rows,
    total: resultadoTotal.rows[0]?.total ?? 0,
  };
}

export async function guardarPedidoConDescuentoDeStock(datos: {
  cooperativaId: string;
  compradorNombre: string;
  items: ItemPedido[];
  total: number;
}): Promise<Pedido> {
  const ahora = new Date().toISOString();

  if (!usarPostgres()) {
    for (const item of datos.items) {
      const producto = productosMemoria.find((p) => p.id === item.productoId);
      if (producto) {
        producto.stock -= item.cantidad;
      }
    }

    const pedido: Pedido = {
      id: `PED-${secuenciaPedido++}`,
      cooperativaId: datos.cooperativaId,
      compradorNombre: datos.compradorNombre,
      estado: "recibido",
      items: datos.items.map((item) => ({ ...item })),
      total: datos.total,
      creadoEn: ahora,
      actualizadoEn: ahora,
    };

    pedidosMemoria.unshift(pedido);
    return pedido;
  }

  const cliente = await pool.connect();
  try {
    await cliente.query("BEGIN");

    const idPedido = `PED-${Date.now()}`;
    await cliente.query(
      `INSERT INTO pedidos (id, cooperativa_id, comprador_nombre, estado, total, creado_en, actualizado_en)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        idPedido,
        datos.cooperativaId,
        datos.compradorNombre,
        "recibido",
        datos.total,
        ahora,
        ahora,
      ]
    );

    for (const item of datos.items) {
      await cliente.query(
        `INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario, descuento)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          idPedido,
          item.productoId,
          item.cantidad,
          item.precioUnitario,
          item.descuento,
        ]
      );

      await cliente.query(
        "UPDATE productos SET stock = stock - $1 WHERE id = $2",
        [item.cantidad, item.productoId]
      );
    }

    await cliente.query("COMMIT");

    return {
      id: idPedido,
      cooperativaId: datos.cooperativaId,
      compradorNombre: datos.compradorNombre,
      estado: "recibido",
      items: datos.items,
      total: datos.total,
      creadoEn: ahora,
      actualizadoEn: ahora,
    };
  } catch (error) {
    await cliente.query("ROLLBACK");
    throw error;
  } finally {
    cliente.release();
  }
}

export async function listarPedidosRepositorio(
  cooperativaId?: string
): Promise<Pedido[]> {
  if (!usarPostgres()) {
    const filtrados = cooperativaId
      ? pedidosMemoria.filter((p) => p.cooperativaId === cooperativaId)
      : pedidosMemoria;
    return filtrados.map((p) => ({
      ...p,
      items: p.items.map((item) => ({ ...item })),
    }));
  }

  const resultadoPedidos = cooperativaId
    ? await pool.query<Omit<Pedido, "items">>(
        `SELECT id,
                cooperativa_id AS "cooperativaId",
                comprador_nombre AS "compradorNombre",
                estado,
                total::float8 AS total,
                creado_en AS "creadoEn",
                actualizado_en AS "actualizadoEn"
         FROM pedidos
         WHERE cooperativa_id = $1
         ORDER BY creado_en DESC`,
        [cooperativaId]
      )
    : await pool.query<Omit<Pedido, "items">>(
        `SELECT id,
                cooperativa_id AS "cooperativaId",
                comprador_nombre AS "compradorNombre",
                estado,
                total::float8 AS total,
                creado_en AS "creadoEn",
                actualizado_en AS "actualizadoEn"
         FROM pedidos
         ORDER BY creado_en DESC`
      );

  const ids = resultadoPedidos.rows.map((p) => p.id);
  if (ids.length === 0) {
    return [];
  }

  const resultadoItems = await pool.query<ItemPedido & { pedidoId: string }>(
    `SELECT pedido_id AS "pedidoId",
            producto_id AS "productoId",
            cantidad,
            precio_unitario::float8 AS "precioUnitario",
            descuento::float8 AS descuento
     FROM pedido_items
     WHERE pedido_id = ANY($1::text[])`,
    [ids]
  );

  return resultadoPedidos.rows.map((pedido) => ({
    ...pedido,
    items: resultadoItems.rows
      .filter((item) => item.pedidoId === pedido.id)
      .map(({ productoId, cantidad, precioUnitario, descuento }) => ({
        productoId,
        cantidad,
        precioUnitario,
        descuento,
      })),
  }));
}

export async function buscarPedidoPorIdRepositorio(
  id: string
): Promise<Pedido | null> {
  if (!usarPostgres()) {
    const pedido = pedidosMemoria.find((p) => p.id === id);
    if (!pedido) {
      return null;
    }
    return {
      ...pedido,
      items: pedido.items.map((item) => ({ ...item })),
    };
  }

  const resultadoPedido = await pool.query<Omit<Pedido, "items">>(
    `SELECT id,
            cooperativa_id AS "cooperativaId",
            comprador_nombre AS "compradorNombre",
            estado,
            total::float8 AS total,
            creado_en AS "creadoEn",
            actualizado_en AS "actualizadoEn"
     FROM pedidos
     WHERE id = $1`,
    [id]
  );

  const pedido = resultadoPedido.rows[0];
  if (!pedido) {
    return null;
  }

  const resultadoItems = await pool.query<ItemPedido>(
    `SELECT producto_id AS "productoId",
            cantidad,
            precio_unitario::float8 AS "precioUnitario",
            descuento::float8 AS descuento
     FROM pedido_items
     WHERE pedido_id = $1`,
    [id]
  );

  return {
    ...pedido,
    items: resultadoItems.rows,
  };
}

export async function actualizarEstadoPedidoRepositorio(
  id: string,
  nuevoEstado: EstadoPedido
): Promise<Pedido | null> {
  const ahora = new Date().toISOString();

  if (!usarPostgres()) {
    const pedido = pedidosMemoria.find((p) => p.id === id);
    if (!pedido) {
      return null;
    }
    pedido.estado = nuevoEstado;
    pedido.actualizadoEn = ahora;
    return {
      ...pedido,
      items: pedido.items.map((item) => ({ ...item })),
    };
  }

  await pool.query(
    "UPDATE pedidos SET estado = $1, actualizado_en = $2 WHERE id = $3",
    [nuevoEstado, ahora, id]
  );
  return buscarPedidoPorIdRepositorio(id);
}

