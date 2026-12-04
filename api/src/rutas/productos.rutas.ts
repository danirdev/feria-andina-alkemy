import { Router } from "express";
import { listarProductosControlador } from "../controladores/productos.controlador.js";

export const productosRouter = Router();

productosRouter.get("/", listarProductosControlador);

