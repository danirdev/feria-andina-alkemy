import { Server } from "node:http";
import { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../app.js";
import { reiniciarDatosMemoria } from "../db/repositorio.js";
import { Pedido } from "../types/dominio.js";

interface RespuestaError {
  error: string;
}

describe("API de pedidos", () => {
  let servidor: Server;
  let baseUrl: string;

  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      servidor = app.listen(0, () => {
        const direccion = servidor.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${direccion.port}`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      servidor.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
  });

  beforeEach(() => {
    reiniciarDatosMemoria();
  });

  it("crea un pedido válido con estado recibido, calcula el total y descuenta stock (201)", async () => {
    const respuesta = await fetch(`${baseUrl}/api/pedidos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cooperativaId: "coop-1",
        compradorNombre: "María López",
        items: [{ productoId: "prod-1", cantidad: 2 }],
      }),
    });

    expect(respuesta.status).toBe(201);
    const pedido = (await respuesta.json()) as Pedido;
    expect(pedido.estado).toBe("recibido");
    expect(pedido.cooperativaId).toBe("coop-1");
    expect(pedido.total).toBe(69300);
    expect(pedido.items).toHaveLength(1);

    // Quedan 3 unidades de stock de prod-1 (arrancaba con 5); pedir 4 debe dar 409
    const segundoIntento = await fetch(`${baseUrl}/api/pedidos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cooperativaId: "coop-1",
        compradorNombre: "Carlos Díaz",
        items: [{ productoId: "prod-1", cantidad: 4 }],
      }),
    });

    expect(segundoIntento.status).toBe(409);
  });

  it("devuelve 400 si faltan datos o items está vacío", async () => {
    const respuesta = await fetch(`${baseUrl}/api/pedidos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cooperativaId: "coop-1",
        compradorNombre: "María López",
        items: [],
      }),
    });

    expect(respuesta.status).toBe(400);
    const cuerpo = (await respuesta.json()) as RespuestaError;
    expect(cuerpo.error).toBeTruthy();
  });

  it("devuelve 400 si un producto pertenece a otra cooperativa", async () => {
    const respuesta = await fetch(`${baseUrl}/api/pedidos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cooperativaId: "coop-1",
        compradorNombre: "María López",
        items: [{ productoId: "prod-4", cantidad: 1 }],
      }),
    });

    expect(respuesta.status).toBe(400);
    const cuerpo = (await respuesta.json()) as RespuestaError;
    expect(cuerpo.error).toContain("otra cooperativa");
  });

  it("devuelve 404 si el producto o la cooperativa no existen", async () => {
    const respuesta = await fetch(`${baseUrl}/api/pedidos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cooperativaId: "coop-1",
        compradorNombre: "María López",
        items: [{ productoId: "prod-999", cantidad: 1 }],
      }),
    });

    expect(respuesta.status).toBe(404);
    const cuerpo = (await respuesta.json()) as RespuestaError;
    expect(cuerpo.error).toContain("no encontrado");
  });

  it("devuelve 409 si no hay stock suficiente", async () => {
    const respuesta = await fetch(`${baseUrl}/api/pedidos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cooperativaId: "coop-1",
        compradorNombre: "María López",
        items: [{ productoId: "prod-3", cantidad: 1 }],
      }),
    });

    expect(respuesta.status).toBe(409);
    const cuerpo = (await respuesta.json()) as RespuestaError;
    expect(cuerpo.error).toContain("Stock insuficiente");
  });

  it("permite consultar un pedido existente (200) y devuelve 404 si no existe", async () => {
    const creacion = await fetch(`${baseUrl}/api/pedidos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cooperativaId: "coop-1",
        compradorNombre: "Ana Ruiz",
        items: [{ productoId: "prod-2", cantidad: 1 }],
      }),
    });
    const pedidoCreado = (await creacion.json()) as Pedido;

    const ok = await fetch(`${baseUrl}/api/pedidos/${pedidoCreado.id}`);
    expect(ok.status).toBe(200);

    const noExiste = await fetch(`${baseUrl}/api/pedidos/PED-999`);
    expect(noExiste.status).toBe(404);
  });

  it("cambia estado en orden válido y bloquea saltos (400) u otra cooperativa (404)", async () => {
    const creacion = await fetch(`${baseUrl}/api/pedidos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cooperativaId: "coop-1",
        compradorNombre: "Ana Ruiz",
        items: [{ productoId: "prod-2", cantidad: 1 }],
      }),
    });
    const pedido = (await creacion.json()) as Pedido;

    // Salto inválido: recibido -> entregado
    const saltoInvalido = await fetch(
      `${baseUrl}/api/pedidos/${pedido.id}/estado`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-cooperativa-id": "coop-1",
        },
        body: JSON.stringify({ estado: "entregado" }),
      }
    );
    expect(saltoInvalido.status).toBe(400);

    // Otra cooperativa intentando modificarlo -> 404
    const otraCooperativa = await fetch(
      `${baseUrl}/api/pedidos/${pedido.id}/estado`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-cooperativa-id": "coop-2",
        },
        body: JSON.stringify({ estado: "preparado" }),
      }
    );
    expect(otraCooperativa.status).toBe(404);

    // Transición válida: recibido -> preparado
    const preparado = await fetch(
      `${baseUrl}/api/pedidos/${pedido.id}/estado`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-cooperativa-id": "coop-1",
        },
        body: JSON.stringify({ estado: "preparado" }),
      }
    );
    expect(preparado.status).toBe(200);
    const pedidoPreparado = (await preparado.json()) as Pedido;
    expect(pedidoPreparado.estado).toBe("preparado");
  });
});

