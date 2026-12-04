import { Response } from "express";
import { ErrorHttp } from "../types/dominio.js";

/**
 * Envía una respuesta de error HTTP consistente en formato { error }
 * sin exponer detalles internos en fallos inesperados.
 */
export function responderErrorHttp(res: Response, error: unknown): void {
  if (error instanceof ErrorHttp) {
    res.status(error.status).json({ error: error.message });
    return;
  }

  res.status(500).json({ error: "Error interno del servidor" });
}

