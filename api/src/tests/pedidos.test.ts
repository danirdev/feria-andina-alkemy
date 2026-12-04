import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../app.js";
import { reiniciarDatosMemoria } from "../db/repositorio.js";
import { Pedido } from "../types/dominio.js";

describe("API de pedidos (integración con Supertest)", () => {
  beforeEach(() => {
    reiniciarDatosMemoria();
  });

  it("crea un pedido válido con estado recibido, calcula el total y descuenta stock (201)", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send({
        cooperativaId: "coop-1",
        compradorNombre: "María López",
        items: [{ productoId: "prod-1", cantidad: 2 }],
      });

    expect(respuesta.status).toBe(201);
    const pedido = respuesta.body as Pedido;
    expect(pedido.estado).toBe("recibido");
    expect(pedido.cooperativaId).toBe("coop-1");
    expect(pedido.total).toBe(69300);
    expect(pedido.items).toHaveLength(1);

    // Quedan 3 unidades de prod-1 (arrancaba con 5); pedir 4 debe dar 409
    const segundoIntento = await request(app)
      .post("/api/pedidos")
      .send({
        cooperativaId: "coop-1",
        compradorNombre: "Carlos Díaz",
        items: [{ productoId: "prod-1", cantidad: 4 }],
      });

    expect(segundoIntento.status).toBe(409);
  });

  it("devuelve 400 si faltan datos o items está vacío", async () => {
    const respuesta = await request(app).post("/api/pedidos").send({
      cooperativaId: "coop-1",
      compradorNombre: "María López",
      items: [],
    });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toHaveProperty("error");
  });

  it("devuelve 400 si un producto pertenece a otra cooperativa", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send({
        cooperativaId: "coop-1",
        compradorNombre: "María López",
        items: [{ productoId: "prod-4", cantidad: 1 }],
      });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error).toContain("otra cooperativa");
  });

  it("devuelve 404 si el producto o la cooperativa no existen", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send({
        cooperativaId: "coop-1",
        compradorNombre: "María López",
        items: [{ productoId: "prod-999", cantidad: 1 }],
      });

    expect(respuesta.status).toBe(404);
    expect(respuesta.body.error).toContain("no encontrado");
  });

  it("devuelve 409 si no hay stock suficiente o si items repetidos superan el stock", async () => {
    const sinStock = await request(app)
      .post("/api/pedidos")
      .send({
        cooperativaId: "coop-1",
        compradorNombre: "María López",
        items: [{ productoId: "prod-3", cantidad: 1 }],
      });

    expect(sinStock.status).toBe(409);
    expect(sinStock.body.error).toContain("Stock insuficiente");

    const repetidosSuperanStock = await request(app)
      .post("/api/pedidos")
      .send({
        cooperativaId: "coop-1",
        compradorNombre: "María López",
        items: [
          { productoId: "prod-1", cantidad: 3 },
          { productoId: "prod-1", cantidad: 3 },
        ],
      });

    expect(repetidosSuperanStock.status).toBe(409);
  });

  it("permite consultar un pedido existente de la cooperativa (200) y devuelve 404 si no existe", async () => {
    const creacion = await request(app)
      .post("/api/pedidos")
      .send({
        cooperativaId: "coop-1",
        compradorNombre: "Ana Ruiz",
        items: [{ productoId: "prod-2", cantidad: 1 }],
      });
    const pedidoCreado = creacion.body as Pedido;

    const ok = await request(app)
      .get(`/api/pedidos/${pedidoCreado.id}`)
      .set("x-cooperativa-id", "coop-1");
    expect(ok.status).toBe(200);

    const noExiste = await request(app)
      .get("/api/pedidos/PED-999")
      .set("x-cooperativa-id", "coop-1");
    expect(noExiste.status).toBe(404);
  });

  it("bloquea consultar un pedido ajeno (404) o sin x-cooperativa-id (400)", async () => {
    const creacion = await request(app)
      .post("/api/pedidos")
      .send({
        cooperativaId: "coop-1",
        compradorNombre: "Ana Ruiz",
        items: [{ productoId: "prod-2", cantidad: 1 }],
      });
    const pedido = creacion.body as Pedido;

    const sinHeader = await request(app).get(`/api/pedidos/${pedido.id}`);
    expect(sinHeader.status).toBe(400);

    const otraCooperativa = await request(app)
      .get(`/api/pedidos/${pedido.id}`)
      .set("x-cooperativa-id", "coop-2");
    expect(otraCooperativa.status).toBe(404);
  });

  it("cambia estado en orden válido y bloquea saltos (400) u otra cooperativa (404)", async () => {
    const creacion = await request(app)
      .post("/api/pedidos")
      .send({
        cooperativaId: "coop-1",
        compradorNombre: "Ana Ruiz",
        items: [{ productoId: "prod-2", cantidad: 1 }],
      });
    const pedido = creacion.body as Pedido;

    const saltoInvalido = await request(app)
      .patch(`/api/pedidos/${pedido.id}/estado`)
      .set("x-cooperativa-id", "coop-1")
      .send({ estado: "entregado" });
    expect(saltoInvalido.status).toBe(400);

    const otraCooperativa = await request(app)
      .patch(`/api/pedidos/${pedido.id}/estado`)
      .set("x-cooperativa-id", "coop-2")
      .send({ estado: "preparado" });
    expect(otraCooperativa.status).toBe(404);

    const preparado = await request(app)
      .patch(`/api/pedidos/${pedido.id}/estado`)
      .set("x-cooperativa-id", "coop-1")
      .send({ estado: "preparado" });
    expect(preparado.status).toBe(200);
    expect((preparado.body as Pedido).estado).toBe("preparado");
  });
});
