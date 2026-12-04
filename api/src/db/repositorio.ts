import pg from "pg";
import {
  ActualizarProductoInput,
  Cooperativa,
  EstadoPedido,
  ItemPedido,
  Pedido,
  Producto,
  ProductoCatalogo,
  ResumenVentas,
  VentaPorMes,
  VentaPorProducto,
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

function crearPedidosIniciales(): Pedido[] {
  return [
    {
      id: "PED-2",
      cooperativaId: "coop-1",
      compradorNombre: "Laura Méndez",
      estado: "recibido",
      items: [
        {
          productoId: "prod-1",
          cantidad: 1,
          precioUnitario: 38500,
          descuento: 0.1,
        },
        {
          productoId: "prod-2",
          cantidad: 2,
          precioUnitario: 4200,
          descuento: 0,
        },
      ],
      total: 43050,
      creadoEn: "2026-12-02T15:30:00.000Z",
      actualizadoEn: "2026-12-02T15:30:00.000Z",
    },
    {
      id: "PED-1",
      cooperativaId: "coop-1",
      compradorNombre: "Martín Sosa",
      estado: "entregado",
      items: [
        {
          productoId: "prod-2",
          cantidad: 3,
          precioUnitario: 4200,
          descuento: 0,
        },
      ],
      total: 12600,
      creadoEn: "2026-11-18T11:15:00.000Z",
      actualizadoEn: "2026-11-20T18:00:00.000Z",
    },
    {
      id: "PED-3",
      cooperativaId: "coop-2",
      compradorNombre: "Clara Benítez",
      estado: "preparado",
      items: [
        {
          productoId: "prod-4",
          cantidad: 2,
          precioUnitario: 12400,
          descuento: 0,
        },
      ],
      total: 24800,
      creadoEn: "2026-11-25T10:00:00.000Z",
      actualizadoEn: "2026-11-26T09:00:00.000Z",
    },
  ];
}

let cooperativasMemoria: Cooperativa[] = crearCooperativasIniciales();
let productosMemoria: Producto[] = crearProductosIniciales();
let pedidosMemoria: Pedido[] = crearPedidosIniciales();
let secuenciaPedido = 4;
let secuenciaProducto = 5;

export function reiniciarDatosMemoria(opciones?: {
  conPedidosIniciales?: boolean;
}): void {
  cooperativasMemoria = crearCooperativasIniciales();
  productosMemoria = crearProductosIniciales();
  if (opciones?.conPedidosIniciales) {
    pedidosMemoria = crearPedidosIniciales();
    secuenciaPedido = 4;
  } else {
    pedidosMemoria = [];
    secuenciaPedido = 1;
  }
  secuenciaProducto = 5;
}

function redondearDosDecimales(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

function usarPostgres(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export async function listarCooperativasRepositorio(): Promise<Cooperativa[]> {
  if (!usarPostgres()) {
    return cooperativasMemoria.map((c) => ({ ...c }));
  }

  const resultado = await pool.query<Cooperativa>(
    "SELECT id, nombre, region, descripcion FROM cooperativas ORDER BY nombre ASC"
  );
  return resultado.rows;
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

export async function buscarProductoPorIdRepositorio(
  id: string
): Promise<Producto | null> {
  if (!usarPostgres()) {
    const producto = productosMemoria.find((p) => p.id === id);
    return producto ? { ...producto } : null;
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
     WHERE id = $1`,
    [id]
  );
  return resultado.rows[0] ?? null;
}

export async function crearProductoRepositorio(
  cooperativaId: string,
  datos: {
    nombre: string;
    categoria: string;
    precio: number;
    descuento: number;
    stock: number;
    unidad: string;
  }
): Promise<Producto> {
  if (!usarPostgres()) {
    const nuevo: Producto = {
      id: `prod-${secuenciaProducto++}`,
      cooperativaId,
      ...datos,
    };
    productosMemoria.push(nuevo);
    return { ...nuevo };
  }

  const id = `prod-${Date.now()}`;
  const resultado = await pool.query<Producto>(
    `INSERT INTO productos (id, cooperativa_id, nombre, categoria, precio, descuento, stock, unidad)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id,
               cooperativa_id AS "cooperativaId",
               nombre,
               categoria,
               precio::float8 AS precio,
               descuento::float8 AS descuento,
               stock,
               unidad`,
    [
      id,
      cooperativaId,
      datos.nombre,
      datos.categoria,
      datos.precio,
      datos.descuento,
      datos.stock,
      datos.unidad,
    ]
  );
  return resultado.rows[0];
}

export async function actualizarProductoRepositorio(
  id: string,
  cambios: ActualizarProductoInput
): Promise<Producto | null> {
  if (!usarPostgres()) {
    const producto = productosMemoria.find((p) => p.id === id);
    if (!producto) {
      return null;
    }

    if (cambios.nombre !== undefined) producto.nombre = cambios.nombre;
    if (cambios.categoria !== undefined) producto.categoria = cambios.categoria;
    if (cambios.precio !== undefined) producto.precio = cambios.precio;
    if (cambios.descuento !== undefined) producto.descuento = cambios.descuento;
    if (cambios.stock !== undefined) producto.stock = cambios.stock;
    if (cambios.unidad !== undefined) producto.unidad = cambios.unidad;

    return { ...producto };
  }

  const actual = await buscarProductoPorIdRepositorio(id);
  if (!actual) {
    return null;
  }

  const resultado = await pool.query<Producto>(
    `UPDATE productos
     SET nombre = $1,
         categoria = $2,
         precio = $3,
         descuento = $4,
         stock = $5,
         unidad = $6
     WHERE id = $7
     RETURNING id,
               cooperativa_id AS "cooperativaId",
               nombre,
               categoria,
               precio::float8 AS precio,
               descuento::float8 AS descuento,
               stock,
               unidad`,
    [
      cambios.nombre ?? actual.nombre,
      cambios.categoria ?? actual.categoria,
      cambios.precio ?? actual.precio,
      cambios.descuento ?? actual.descuento,
      cambios.stock ?? actual.stock,
      cambios.unidad ?? actual.unidad,
      id,
    ]
  );
  return resultado.rows[0] ?? null;
}

export async function eliminarProductoRepositorio(id: string): Promise<boolean> {
  if (!usarPostgres()) {
    const indice = productosMemoria.findIndex((p) => p.id === id);
    if (indice === -1) {
      return false;
    }
    productosMemoria.splice(indice, 1);
    return true;
  }

  const resultado = await pool.query("DELETE FROM productos WHERE id = $1", [id]);
  return (resultado.rowCount ?? 0) > 0;
}

/**
 * Calcula las ventas agrupadas por producto y por mes (YYYY-MM) para una cooperativa.
 */
export async function obtenerResumenVentasRepositorio(
  cooperativaId: string
): Promise<ResumenVentas> {
  if (!usarPostgres()) {
    const pedidosCoop = pedidosMemoria.filter(
      (p) => p.cooperativaId === cooperativaId
    );
    const nombresProductos = new Map(
      productosMemoria.map((p) => [p.id, p.nombre])
    );

    const mapaProductos = new Map<string, VentaPorProducto>();
    const mapaMeses = new Map<string, VentaPorMes>();
    let totalRecaudado = 0;

    for (const pedido of pedidosCoop) {
      totalRecaudado += pedido.total;

      const mes = pedido.creadoEn.slice(0, 7);
      const acumuladoMes = mapaMeses.get(mes) ?? {
        mes,
        cantidadPedidos: 0,
        totalVendido: 0,
      };
      acumuladoMes.cantidadPedidos += 1;
      acumuladoMes.totalVendido = redondearDosDecimales(
        acumuladoMes.totalVendido + pedido.total
      );
      mapaMeses.set(mes, acumuladoMes);

      for (const item of pedido.items) {
        const subtotal = redondearDosDecimales(
          item.precioUnitario * item.cantidad * (1 - item.descuento)
        );
        const acumuladoProd = mapaProductos.get(item.productoId) ?? {
          productoId: item.productoId,
          nombre: nombresProductos.get(item.productoId) ?? item.productoId,
          unidadesVendidas: 0,
          totalVendido: 0,
        };
        acumuladoProd.unidadesVendidas += item.cantidad;
        acumuladoProd.totalVendido = redondearDosDecimales(
          acumuladoProd.totalVendido + subtotal
        );
        mapaProductos.set(item.productoId, acumuladoProd);
      }
    }

    return {
      cooperativaId,
      totalRecaudado: redondearDosDecimales(totalRecaudado),
      cantidadPedidos: pedidosCoop.length,
      porProducto: Array.from(mapaProductos.values()).sort(
        (a, b) => b.totalVendido - a.totalVendido
      ),
      porMes: Array.from(mapaMeses.values()).sort((a, b) =>
        a.mes.localeCompare(b.mes)
      ),
    };
  }

  const resTotales = await pool.query<{
    totalRecaudado: number;
    cantidadPedidos: number;
  }>(
    `SELECT COALESCE(SUM(total), 0)::float8 AS "totalRecaudado",
            COUNT(*)::int AS "cantidadPedidos"
     FROM pedidos
     WHERE cooperativa_id = $1`,
    [cooperativaId]
  );

  const resProductos = await pool.query<VentaPorProducto>(
    `SELECT pi.producto_id AS "productoId",
            COALESCE(pr.nombre, pi.producto_id) AS nombre,
            SUM(pi.cantidad)::int AS "unidadesVendidas",
            ROUND(SUM(pi.precio_unitario * pi.cantidad * (1 - pi.descuento)), 2)::float8 AS "totalVendido"
     FROM pedido_items pi
     INNER JOIN pedidos p ON p.id = pi.pedido_id
     LEFT JOIN productos pr ON pr.id = pi.producto_id
     WHERE p.cooperativa_id = $1
     GROUP BY pi.producto_id, pr.nombre
     ORDER BY "totalVendido" DESC`,
    [cooperativaId]
  );

  const resMeses = await pool.query<VentaPorMes>(
    `SELECT TO_CHAR(creado_en AT TIME ZONE 'UTC', 'YYYY-MM') AS mes,
            COUNT(*)::int AS "cantidadPedidos",
            ROUND(SUM(total), 2)::float8 AS "totalVendido"
     FROM pedidos
     WHERE cooperativa_id = $1
     GROUP BY mes
     ORDER BY mes ASC`,
    [cooperativaId]
  );

  return {
    cooperativaId,
    totalRecaudado: resTotales.rows[0]?.totalRecaudado ?? 0,
    cantidadPedidos: resTotales.rows[0]?.cantidadPedidos ?? 0,
    porProducto: resProductos.rows,
    porMes: resMeses.rows,
  };
}

