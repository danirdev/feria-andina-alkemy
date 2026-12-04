import { ErrorHttp } from "../types/dominio.js";

export interface ConsultaCatalogoValidada {
  cooperativaId: string;
  pagina: number;
}

/**
 * Valida los parámetros de consulta de GET /api/productos.
 * Requiere cooperativaId y acepta pagina entera mayor o igual a 1 (por defecto 1).
 */
export function validarConsultaCatalogo(
  query: Record<string, unknown>
): ConsultaCatalogoValidada {
  const { cooperativaId, pagina } = query;

  if (typeof cooperativaId !== "string" || cooperativaId.trim() === "") {
    throw new ErrorHttp(400, "El parámetro cooperativaId es obligatorio");
  }

  if (pagina === undefined || pagina === "") {
    return {
      cooperativaId: cooperativaId.trim(),
      pagina: 1,
    };
  }

  if (typeof pagina !== "string" || !/^\d+$/.test(pagina.trim())) {
    throw new ErrorHttp(400, "El parámetro pagina debe ser un entero mayor o igual a 1");
  }

  const numeroPagina = Number(pagina.trim());
  if (!Number.isSafeInteger(numeroPagina) || numeroPagina < 1) {
    throw new ErrorHttp(400, "El parámetro pagina debe ser un entero mayor o igual a 1");
  }

  return {
    cooperativaId: cooperativaId.trim(),
    pagina: numeroPagina,
  };
}

