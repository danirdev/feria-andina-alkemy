import { Router } from "express";
import {
  cambiarEstadoPedidoControlador,
  crearPedidoControlador,
  listarPedidosControlador,
  obtenerPedidoPorIdControlador,
} from "../controladores/pedidos.controlador.js";

export const pedidosRouter = Router();

pedidosRouter.post("/", crearPedidoControlador);
pedidosRouter.get("/", listarPedidosControlador);
pedidosRouter.get("/:id", obtenerPedidoPorIdControlador);
pedidosRouter.patch("/:id/estado", cambiarEstadoPedidoControlador);

