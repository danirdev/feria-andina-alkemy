import express, { NextFunction, Request, Response } from "express";
import { cooperativasRouter } from "./rutas/cooperativas.rutas.js";
import { pedidosRouter } from "./rutas/pedidos.rutas.js";
import { productosRouter } from "./rutas/productos.rutas.js";
import { ventasRouter } from "./rutas/ventas.rutas.js";

export const app = express();

app.use(express.json());

app.use("/api/cooperativas", cooperativasRouter);
app.use("/api/pedidos", pedidosRouter);
app.use("/api/productos", productosRouter);
app.use("/api/ventas", ventasRouter);

app.use(
  (error: unknown, _req: Request, res: Response, _next: NextFunction): void => {
    if (error instanceof SyntaxError) {
      res.status(400).json({ error: "JSON inválido en el cuerpo de la solicitud" });
      return;
    }

    res.status(500).json({ error: "Error interno del servidor" });
  }
);

