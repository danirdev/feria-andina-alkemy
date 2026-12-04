import {
  ActualizarProductoInput,
  CrearProductoInput,
  ErrorHttp,
} from "../types/dominio.js";

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

export interface ConsultaCatalogoValidada {
  cooperativaId: string;
  pagina: number;
}

/**
 * Valida los parámetros de consulta de GET /api/productos.
 * Requiere cooperativaId y acepta pagina entera mayor o igual a 1 (por defecto 1).
 */
export function validarConsultaCatalogo(
  query: Record<string, unknown>
): ConsultaCatalogoValidada {
  const { cooperativaId, pagina } = query;

  if (typeof cooperativaId !== "string" || cooperativaId.trim() === "") {
    throw new ErrorHttp(400, "El parámetro cooperativaId es obligatorio");
  }

  if (pagina === undefined || pagina === "") {
    return {
      cooperativaId: cooperativaId.trim(),
      pagina: 1,
    };
  }

  if (typeof pagina !== "string" || !/^\d+$/.test(pagina.trim())) {
    throw new ErrorHttp(400, "El parámetro pagina debe ser un entero mayor o igual a 1");
  }

  const numeroPagina = Number(pagina.trim());
  if (!Number.isSafeInteger(numeroPagina) || numeroPagina < 1) {
    throw new ErrorHttp(400, "El parámetro pagina debe ser un entero mayor o igual a 1");
  }

  return {
    cooperativaId: cooperativaId.trim(),
    pagina: numeroPagina,
  };
}

export function validarCrearProducto(body: unknown): CrearProductoInput {
  if (!esObjeto(body)) {
    throw new ErrorHttp(400, "Los datos del producto son inválidos");
  }

  const { nombre, categoria, precio, descuento, stock, unidad } = body;

  if (typeof nombre !== "string" || nombre.trim() === "") {
    throw new ErrorHttp(400, "El nombre del producto es obligatorio");
  }
  if (typeof categoria !== "string" || categoria.trim() === "") {
    throw new ErrorHttp(400, "La categoría del producto es obligatoria");
  }
  if (typeof precio !== "number" || !Number.isFinite(precio) || precio < 0) {
    throw new ErrorHttp(400, "El precio debe ser un número mayor o igual a 0");
  }

  const descuentoFinal = descuento === undefined ? 0 : descuento;
  if (
    typeof descuentoFinal !== "number" ||
    !Number.isFinite(descuentoFinal) ||
    descuentoFinal < 0 ||
    descuentoFinal > 1
  ) {
    throw new ErrorHttp(400, "El descuento debe estar entre 0 y 1");
  }

  if (typeof stock !== "number" || !Number.isInteger(stock) || stock < 0) {
    throw new ErrorHttp(400, "El stock debe ser un entero mayor o igual a 0");
  }
  if (typeof unidad !== "string" || unidad.trim() === "") {
    throw new ErrorHttp(400, "La unidad es obligatoria");
  }

  return {
    nombre: nombre.trim(),
    categoria: categoria.trim(),
    precio,
    descuento: descuentoFinal,
    stock,
    unidad: unidad.trim(),
  };
}

export function validarActualizarProducto(
  body: unknown
): ActualizarProductoInput {
  if (!esObjeto(body)) {
    throw new ErrorHttp(400, "Los datos de actualización son inválidos");
  }

  const cambios: ActualizarProductoInput = {};

  if (body.nombre !== undefined) {
    if (typeof body.nombre !== "string" || body.nombre.trim() === "") {
      throw new ErrorHttp(400, "El nombre del producto no puede estar vacío");
    }
    cambios.nombre = body.nombre.trim();
  }

  if (body.categoria !== undefined) {
    if (typeof body.categoria !== "string" || body.categoria.trim() === "") {
      throw new ErrorHttp(400, "La categoría no puede estar vacía");
    }
    cambios.categoria = body.categoria.trim();
  }

  if (body.precio !== undefined) {
    if (
      typeof body.precio !== "number" ||
      !Number.isFinite(body.precio) ||
      body.precio < 0
    ) {
      throw new ErrorHttp(400, "El precio debe ser un número mayor o igual a 0");
    }
    cambios.precio = body.precio;
  }

  if (body.descuento !== undefined) {
    if (
      typeof body.descuento !== "number" ||
      !Number.isFinite(body.descuento) ||
      body.descuento < 0 ||
      body.descuento > 1
    ) {
      throw new ErrorHttp(400, "El descuento debe estar entre 0 y 1");
    }
    cambios.descuento = body.descuento;
  }

  if (body.stock !== undefined) {
    if (
      typeof body.stock !== "number" ||
      !Number.isInteger(body.stock) ||
      body.stock < 0
    ) {
      throw new ErrorHttp(400, "El stock debe ser un entero mayor o igual a 0");
    }
    cambios.stock = body.stock;
  }

  if (body.unidad !== undefined) {
    if (typeof body.unidad !== "string" || body.unidad.trim() === "") {
      throw new ErrorHttp(400, "La unidad no puede estar vacía");
    }
    cambios.unidad = body.unidad.trim();
  }

  if (Object.keys(cambios).length === 0) {
    throw new ErrorHttp(400, "Indicá al menos un campo para actualizar");
  }

  return cambios;
}

