import { Router } from "express";
import { listarCooperativasControlador } from "../controladores/cooperativas.controlador.js";

export const cooperativasRouter = Router();

cooperativasRouter.get("/", listarCooperativasControlador);

