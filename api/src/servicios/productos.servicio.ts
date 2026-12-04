import { listarProductosPorCooperativaRepositorio } from "../db/repositorio.js";
import { RespuestaCatalogo } from "../types/dominio.js";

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

