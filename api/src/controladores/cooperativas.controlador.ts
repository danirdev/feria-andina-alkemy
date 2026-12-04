import { Request, Response } from "express";
import { listarCooperativasRepositorio } from "../db/repositorio.js";
import { responderErrorHttp } from "./errores.js";

export async function listarCooperativasControlador(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const cooperativas = await listarCooperativasRepositorio();
    res.status(200).json(cooperativas);
  } catch (error) {
    responderErrorHttp(res, error);
  }
}

