import {
  actualizarProductoRepositorio,
  buscarCooperativaPorId,
  buscarProductoPorIdRepositorio,
  crearProductoRepositorio,
  eliminarProductoRepositorio,
  listarProductosPorCooperativaRepositorio,
} from "../db/repositorio.js";
import {
  ActualizarProductoInput,
  CrearProductoInput,
  ErrorHttp,
  Producto,
  RespuestaCatalogo,
} from "../types/dominio.js";

export const LIMITE_CATALOGO = 20;

/**
 * Obtiene una página del catálogo de productos para la cooperativa indicada.
 */
export async function listarProductosCatalogoServicio(
  cooperativaId: string,
  pagina: number
): Promise<RespuestaCatalogo> {
  const { items, total } = await listarProductosPorCooperativaRepositorio(
    cooperativaId,
    pagina,
    LIMITE_CATALOGO
  );

  return {
    items,
    pagina,
    limite: LIMITE_CATALOGO,
    total,
  };
}

export async function crearProductoServicio(
  cooperativaId: string,
  datos: CrearProductoInput
): Promise<Producto> {
  const cooperativa = await buscarCooperativaPorId(cooperativaId);
  if (!cooperativa) {
    throw new ErrorHttp(404, "Cooperativa no encontrada");
  }
  return crearProductoRepositorio(cooperativaId, datos);
}

export async function actualizarProductoServicio(
  id: string,
  cooperativaId: string,
  cambios: ActualizarProductoInput
): Promise<Producto> {
  const existente = await buscarProductoPorIdRepositorio(id);
  if (!existente || existente.cooperativaId !== cooperativaId) {
    throw new ErrorHttp(404, "Producto no encontrado");
  }

  const actualizado = await actualizarProductoRepositorio(id, cambios);
  if (!actualizado) {
    throw new ErrorHttp(404, "Producto no encontrado");
  }
  return actualizado;
}

export async function eliminarProductoServicio(
  id: string,
  cooperativaId: string
): Promise<void> {
  const existente = await buscarProductoPorIdRepositorio(id);
  if (!existente || existente.cooperativaId !== cooperativaId) {
    throw new ErrorHttp(404, "Producto no encontrado");
  }

  await eliminarProductoRepositorio(id);
}

