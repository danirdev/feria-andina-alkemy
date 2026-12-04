import {
  CrearPedidoInput,
  ErrorHttp,
  EstadoPedido,
  ItemPedidoEntrada,
} from "../types/dominio.js";

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

export function validarCrearPedido(body: unknown): CrearPedidoInput {
  if (!esObjeto(body)) {
    throw new ErrorHttp(400, "El cuerpo del pedido es inválido");
  }

  const { cooperativaId, compradorNombre, items } = body;

  if (typeof cooperativaId !== "string" || cooperativaId.trim() === "") {
    throw new ErrorHttp(400, "cooperativaId es obligatorio");
  }

  if (typeof compradorNombre !== "string" || compradorNombre.trim() === "") {
    throw new ErrorHttp(400, "compradorNombre es obligatorio");
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw new ErrorHttp(400, "El pedido debe incluir al menos un producto");
  }

  const itemsValidados: ItemPedidoEntrada[] = [];

  for (const item of items) {
    if (!esObjeto(item)) {
      throw new ErrorHttp(400, "Cada item del pedido debe ser un objeto válido");
    }

    const { productoId, cantidad } = item;

    if (typeof productoId !== "string" || productoId.trim() === "") {
      throw new ErrorHttp(400, "Cada item debe indicar productoId");
    }

    if (
      typeof cantidad !== "number" ||
      !Number.isInteger(cantidad) ||
      cantidad <= 0
    ) {
      throw new ErrorHttp(
        400,
        "La cantidad debe ser un número entero mayor a 0"
      );
    }

    itemsValidados.push({
      productoId: productoId.trim(),
      cantidad,
    });
  }

  return {
    cooperativaId: cooperativaId.trim(),
    compradorNombre: compradorNombre.trim(),
    items: itemsValidados,
  };
}

export function validarHeaderCooperativa(cooperativaHeader: unknown): string {
  if (typeof cooperativaHeader !== "string" || cooperativaHeader.trim() === "") {
    throw new ErrorHttp(400, "El header x-cooperativa-id es obligatorio");
  }
  return cooperativaHeader.trim();
}

export function validarCambioEstado(
  body: unknown,
  cooperativaHeader: unknown
): { estado: EstadoPedido; cooperativaId: string } {
  const cooperativaId = validarHeaderCooperativa(cooperativaHeader);

  if (!esObjeto(body)) {
    throw new ErrorHttp(400, "El cuerpo debe indicar el nuevo estado");
  }

  const { estado } = body;
  if (estado !== "preparado" && estado !== "entregado") {
    throw new ErrorHttp(400, "Estado inválido. Valores permitidos: preparado, entregado");
  }

  return {
    estado,
    cooperativaId,
  };
}

