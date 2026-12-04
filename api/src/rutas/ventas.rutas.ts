import { Router } from "express";
import { obtenerResumenVentasControlador } from "../controladores/ventas.controlador.js";

export const ventasRouter = Router();

ventasRouter.get("/resumen", obtenerResumenVentasControlador);

