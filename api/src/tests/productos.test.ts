import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../app.js";
import { reiniciarDatosMemoria } from "../db/repositorio.js";
import { RespuestaCatalogo } from "../types/dominio.js";

describe("GET /api/productos", () => {
  beforeEach(() => {
    reiniciarDatosMemoria();
  });

  it("devuelve los productos de la cooperativa paginados de a 20 (200)", async () => {
    const respuesta = await request(app)
      .get("/api/productos")
      .query({ cooperativaId: "coop-1" });

    expect(respuesta.status).toBe(200);
    const cuerpo = respuesta.body as RespuestaCatalogo;
    expect(cuerpo.pagina).toBe(1);
    expect(cuerpo.limite).toBe(20);
    expect(cuerpo.total).toBe(3);
    expect(cuerpo.items).toHaveLength(3);
    expect(cuerpo.items.every((p) => p.cooperativaId === "coop-1")).toBe(true);
    expect(cuerpo.items[0]).toEqual({
      id: expect.any(String),
      nombre: expect.any(String),
      precio: expect.any(Number),
      stock: expect.any(Number),
      unidad: expect.any(String),
      cooperativaId: "coop-1",
    });
  });

  it("devuelve lista vacía en una página posterior sin resultados (200)", async () => {
    const respuesta = await request(app)
      .get("/api/productos")
      .query({ cooperativaId: "coop-1", pagina: "2" });

    expect(respuesta.status).toBe(200);
    const cuerpo = respuesta.body as RespuestaCatalogo;
    expect(cuerpo.pagina).toBe(2);
    expect(cuerpo.items).toEqual([]);
  });

  it("devuelve 400 si falta cooperativaId", async () => {
    const respuesta = await request(app).get("/api/productos");

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({
      error: "El parámetro cooperativaId es obligatorio",
    });
  });

  it("devuelve 400 si el parámetro pagina no es un entero válido", async () => {
    const respuestaCero = await request(app)
      .get("/api/productos")
      .query({ cooperativaId: "coop-1", pagina: "0" });

    expect(respuestaCero.status).toBe(400);
    expect(respuestaCero.body).toHaveProperty("error");

    const respuestaTexto = await request(app)
      .get("/api/productos")
      .query({ cooperativaId: "coop-1", pagina: "abc" });

    expect(respuestaTexto.status).toBe(400);
    expect(respuestaTexto.body).toHaveProperty("error");
  });
});

