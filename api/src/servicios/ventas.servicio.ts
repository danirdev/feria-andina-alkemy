import {
  buscarCooperativaPorId,
  obtenerResumenVentasRepositorio,
} from "../db/repositorio.js";
import { ErrorHttp, ResumenVentas } from "../types/dominio.js";

/**
 * Obtiene el resumen de ventas por producto y por mes para una cooperativa.
 */
export async function obtenerResumenVentasServicio(
  cooperativaId: string
): Promise<ResumenVentas> {
  const cooperativa = await buscarCooperativaPorId(cooperativaId);
  if (!cooperativa) {
    throw new ErrorHttp(404, "Cooperativa no encontrada");
  }
  return obtenerResumenVentasRepositorio(cooperativaId);
}

