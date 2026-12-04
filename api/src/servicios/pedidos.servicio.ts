import {
  actualizarEstadoPedidoRepositorio,
  buscarCooperativaPorId,
  buscarPedidoPorIdRepositorio,
  buscarProductosPorIds,
  guardarPedidoConDescuentoDeStock,
  listarPedidosRepositorio,
} from "../db/repositorio.js";
import {
  CrearPedidoInput,
  ErrorHttp,
  EstadoPedido,
  ItemPedido,
  Pedido,
} from "../types/dominio.js";

const transicionesPermitidas: Record<EstadoPedido, EstadoPedido | null> = {
  recibido: "preparado",
  preparado: "entregado",
  entregado: null,
};

function redondearDosDecimales(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

export async function crearPedidoServicio(
  entrada: CrearPedidoInput
): Promise<Pedido> {
  const cooperativa = await buscarCooperativaPorId(entrada.cooperativaId);
  if (!cooperativa) {
    throw new ErrorHttp(404, "Cooperativa no encontrada");
  }

  // Agrupa cantidades si el mismo producto viene repetido en el pedido
  const cantidadesPorProducto = new Map<string, number>();
  for (const item of entrada.items) {
    const actual = cantidadesPorProducto.get(item.productoId) ?? 0;
    cantidadesPorProducto.set(item.productoId, actual + item.cantidad);
  }

  const idsUnicos = Array.from(cantidadesPorProducto.keys());
  const productos = await buscarProductosPorIds(idsUnicos);
  const productosPorId = new Map(productos.map((p) => [p.id, p]));

  const itemsConfirmados: ItemPedido[] = [];
  let totalSinRedondear = 0;

  for (const [productoId, cantidadSolicitada] of cantidadesPorProducto.entries()) {
    const producto = productosPorId.get(productoId);
    if (!producto) {
      throw new ErrorHttp(404, `Producto no encontrado: ${productoId}`);
    }

    if (producto.cooperativaId !== entrada.cooperativaId) {
      throw new ErrorHttp(
        400,
        `El producto ${producto.nombre} pertenece a otra cooperativa`
      );
    }

    if (producto.stock < cantidadSolicitada) {
      throw new ErrorHttp(
        409,
        `Stock insuficiente para ${producto.nombre} (disponible: ${producto.stock})`
      );
    }

    totalSinRedondear +=
      producto.precio * cantidadSolicitada * (1 - producto.descuento);

    itemsConfirmados.push({
      productoId: producto.id,
      cantidad: cantidadSolicitada,
      precioUnitario: producto.precio,
      descuento: producto.descuento,
    });
  }

  const total = redondearDosDecimales(totalSinRedondear);

  return guardarPedidoConDescuentoDeStock({
    cooperativaId: entrada.cooperativaId,
    compradorNombre: entrada.compradorNombre,
    items: itemsConfirmados,
    total,
  });
}

export async function listarPedidosServicio(
  cooperativaId?: string
): Promise<Pedido[]> {
  return listarPedidosRepositorio(cooperativaId);
}

export async function obtenerPedidoPorIdServicio(id: string): Promise<Pedido> {
  const pedido = await buscarPedidoPorIdRepositorio(id);
  if (!pedido) {
    throw new ErrorHttp(404, "Pedido no encontrado");
  }
  return pedido;
}

export async function cambiarEstadoPedidoServicio(
  id: string,
  cooperativaId: string,
  nuevoEstado: EstadoPedido
): Promise<Pedido> {
  const pedido = await buscarPedidoPorIdRepositorio(id);
  if (!pedido || pedido.cooperativaId !== cooperativaId) {
    throw new ErrorHttp(404, "Pedido no encontrado");
  }

  const siguienteEsperado = transicionesPermitidas[pedido.estado];
  if (siguienteEsperado !== nuevoEstado) {
    throw new ErrorHttp(
      400,
      `No se puede pasar un pedido de ${pedido.estado} a ${nuevoEstado}`
    );
  }

  const actualizado = await actualizarEstadoPedidoRepositorio(id, nuevoEstado);
  if (!actualizado) {
    throw new ErrorHttp(404, "Pedido no encontrado");
  }
  return actualizado;
}

