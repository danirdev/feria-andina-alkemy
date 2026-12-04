import { Request, Response } from "express";
import {
  actualizarProductoServicio,
  crearProductoServicio,
  eliminarProductoServicio,
  listarProductosCatalogoServicio,
} from "../servicios/productos.servicio.js";
import { validarHeaderCooperativa } from "../validaciones/pedidos.validacion.js";
import {
  validarActualizarProducto,
  validarConsultaCatalogo,
  validarCrearProducto,
} from "../validaciones/productos.validacion.js";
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

export async function crearProductoControlador(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const cooperativaId = validarHeaderCooperativa(
      req.header("x-cooperativa-id")
    );
    const datos = validarCrearProducto(req.body);
    const producto = await crearProductoServicio(cooperativaId, datos);
    res.status(201).json(producto);
  } catch (error) {
    responderErrorHttp(res, error);
  }
}

export async function actualizarProductoControlador(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const cooperativaId = validarHeaderCooperativa(
      req.header("x-cooperativa-id")
    );
    const cambios = validarActualizarProducto(req.body);
    const producto = await actualizarProductoServicio(
      req.params.id,
      cooperativaId,
      cambios
    );
    res.status(200).json(producto);
  } catch (error) {
    responderErrorHttp(res, error);
  }
}

export async function eliminarProductoControlador(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const cooperativaId = validarHeaderCooperativa(
      req.header("x-cooperativa-id")
    );
    await eliminarProductoServicio(req.params.id, cooperativaId);
    res.status(204).send();
  } catch (error) {
    responderErrorHttp(res, error);
  }
}

