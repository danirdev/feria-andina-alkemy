import { Request, Response } from "express";
import { listarProductosCatalogoServicio } from "../servicios/productos.servicio.js";
import { validarConsultaCatalogo } from "../validaciones/productos.validacion.js";
import { responderErrorHttp } from "./errores.js";

/**
 * Controlador de GET /api/productos.
 * Valida parámetros de consulta y devuelve los productos paginados de a 20.
 */
export async function listarProductosControlador(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { cooperativaId, pagina } = validarConsultaCatalogo(
      req.query as Record<string, unknown>
    );
    const catalogo = await listarProductosCatalogoServicio(
      cooperativaId,
      pagina
    );
    res.status(200).json(catalogo);
  } catch (error) {
    responderErrorHttp(res, error);
  }
}

