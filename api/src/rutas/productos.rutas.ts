import { Router } from "express";
import {
  actualizarProductoControlador,
  crearProductoControlador,
  eliminarProductoControlador,
  listarProductosControlador,
} from "../controladores/productos.controlador.js";

export const productosRouter = Router();

productosRouter.get("/", listarProductosControlador);
productosRouter.post("/", crearProductoControlador);
productosRouter.patch("/:id", actualizarProductoControlador);
productosRouter.delete("/:id", eliminarProductoControlador);

