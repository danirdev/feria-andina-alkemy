import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../app.js";
import { reiniciarDatosMemoria } from "../db/repositorio.js";
import { Cooperativa, Producto, ResumenVentas } from "../types/dominio.js";

describe("MVP Backend · Cooperativas, ABM de productos y Ventas", () => {
  beforeEach(() => {
    reiniciarDatosMemoria({ conPedidosIniciales: true });
  });

  it("lista las cooperativas disponibles (GET /api/cooperativas)", async () => {
    const respuesta = await request(app).get("/api/cooperativas");
    expect(respuesta.status).toBe(200);
    const cooperativas = respuesta.body as Cooperativa[];
    expect(cooperativas.length).toBeGreaterThanOrEqual(2);
    expect(cooperativas.some((c) => c.nombre === "Manos de la Quebrada")).toBe(
      true
    );
  });

  it("permite crear, editar y eliminar un producto propio y bloquea a otra cooperativa", async () => {
    // Crear producto en coop-1
    const creado = await request(app)
      .post("/api/productos")
      .set("x-cooperativa-id", "coop-1")
      .send({
        nombre: "Dulce de cayote artesanal",
        categoria: "Conservas",
        precio: 5400,
        descuento: 0,
        stock: 10,
        unidad: "frasco",
      });
    expect(creado.status).toBe(201);
    const producto = creado.body as Producto;
    expect(producto.cooperativaId).toBe("coop-1");
    expect(producto.stock).toBe(10);

    // Otra cooperativa intenta editarlo -> 404
    const edicionAjena = await request(app)
      .patch(`/api/productos/${producto.id}`)
      .set("x-cooperativa-id", "coop-2")
      .send({ stock: 99 });
    expect(edicionAjena.status).toBe(404);

    // Su propia cooperativa actualiza stock y precio -> 200
    const edicionPropia = await request(app)
      .patch(`/api/productos/${producto.id}`)
      .set("x-cooperativa-id", "coop-1")
      .send({ stock: 6, precio: 5800 });
    expect(edicionPropia.status).toBe(200);
    expect((edicionPropia.body as Producto).stock).toBe(6);
    expect((edicionPropia.body as Producto).precio).toBe(5800);

    // Otra cooperativa intenta eliminarlo -> 404
    const borradoAjeno = await request(app)
      .delete(`/api/productos/${producto.id}`)
      .set("x-cooperativa-id", "coop-2");
    expect(borradoAjeno.status).toBe(404);

    // Su propia cooperativa lo elimina -> 204
    const borradoPropio = await request(app)
      .delete(`/api/productos/${producto.id}`)
      .set("x-cooperativa-id", "coop-1");
    expect(borradoPropio.status).toBe(204);
  });

  it("valida datos inválidos al crear un producto (400)", async () => {
    const sinHeader = await request(app).post("/api/productos").send({
      nombre: "Prueba",
      categoria: "Textiles",
      precio: 1000,
      stock: 5,
      unidad: "unidad",
    });
    expect(sinHeader.status).toBe(400);

    const precioNegativo = await request(app)
      .post("/api/productos")
      .set("x-cooperativa-id", "coop-1")
      .send({
        nombre: "Prueba",
        categoria: "Textiles",
        precio: -50,
        stock: 5,
        unidad: "unidad",
      });
    expect(precioNegativo.status).toBe(400);
  });

  it("devuelve ventas por producto y por mes aisladas por cooperativa y refleja nuevos pedidos", async () => {
    const sinHeader = await request(app).get("/api/ventas/resumen");
    expect(sinHeader.status).toBe(400);

    const inicial = await request(app)
      .get("/api/ventas/resumen")
      .set("x-cooperativa-id", "coop-1");
    expect(inicial.status).toBe(200);
    const resumenInicial = inicial.body as ResumenVentas;
    expect(resumenInicial.cantidadPedidos).toBe(2);
    expect(resumenInicial.totalRecaudado).toBe(55650);
    expect(resumenInicial.porMes.map((m) => m.mes)).toEqual([
      "2026-11",
      "2026-12",
    ]);
    expect(resumenInicial.porProducto.length).toBe(2);

    // Confirmar un pedido nuevo en coop-1 debe sumarse al resumen
    const nuevoPedido = await request(app)
      .post("/api/pedidos")
      .send({
        cooperativaId: "coop-1",
        compradorNombre: "Sofía Paz",
        items: [{ productoId: "prod-2", cantidad: 2 }],
      });
    expect(nuevoPedido.status).toBe(201);

    const actualizado = await request(app)
      .get("/api/ventas/resumen")
      .set("x-cooperativa-id", "coop-1");
    const resumenActualizado = actualizado.body as ResumenVentas;
    expect(resumenActualizado.cantidadPedidos).toBe(3);
    expect(resumenActualizado.totalRecaudado).toBe(55650 + 8400);
  });
});

