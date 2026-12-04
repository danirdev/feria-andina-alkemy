import { Request, Response } from "express";
import { obtenerResumenVentasServicio } from "../servicios/ventas.servicio.js";
import { validarHeaderCooperativa } from "../validaciones/pedidos.validacion.js";
import { responderErrorHttp } from "./errores.js";

export async function obtenerResumenVentasControlador(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const cooperativaId = validarHeaderCooperativa(
      req.header("x-cooperativa-id")
    );
    const resumen = await obtenerResumenVentasServicio(cooperativaId);
    res.status(200).json(resumen);
  } catch (error) {
    responderErrorHttp(res, error);
  }
}

