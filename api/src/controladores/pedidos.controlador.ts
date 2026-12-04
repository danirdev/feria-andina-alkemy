import { Request, Response } from "express";
import {
  cambiarEstadoPedidoServicio,
  crearPedidoServicio,
  listarPedidosServicio,
  obtenerPedidoPorIdServicio,
} from "../servicios/pedidos.servicio.js";
import {
  validarCambioEstado,
  validarCrearPedido,
  validarHeaderCooperativa,
} from "../validaciones/pedidos.validacion.js";
import { responderErrorHttp } from "./errores.js";

export async function crearPedidoControlador(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const datos = validarCrearPedido(req.body);
    const pedido = await crearPedidoServicio(datos);
    res.status(201).json(pedido);
  } catch (error) {
    responderErrorHttp(res, error);
  }
}

export async function listarPedidosControlador(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const cooperativaId =
      typeof req.query.cooperativaId === "string" &&
      req.query.cooperativaId.trim() !== ""
        ? req.query.cooperativaId.trim()
        : undefined;

    const pedidos = await listarPedidosServicio(cooperativaId);
    res.status(200).json(pedidos);
  } catch (error) {
    responderErrorHttp(res, error);
  }
}

export async function obtenerPedidoPorIdControlador(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const cooperativaId = validarHeaderCooperativa(
      req.header("x-cooperativa-id")
    );
    const pedido = await obtenerPedidoPorIdServicio(
      req.params.id,
      cooperativaId
    );
    res.status(200).json(pedido);
  } catch (error) {
    responderErrorHttp(res, error);
  }
}

export async function cambiarEstadoPedidoControlador(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { estado, cooperativaId } = validarCambioEstado(
      req.body,
      req.header("x-cooperativa-id")
    );
    const pedido = await cambiarEstadoPedidoServicio(
      req.params.id,
      cooperativaId,
      estado
    );
    res.status(200).json(pedido);
  } catch (error) {
    responderErrorHttp(res, error);
  }
}

