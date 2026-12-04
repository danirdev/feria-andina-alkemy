---
name: nuevo-endpoint
description: Crea un endpoint REST en Express siguiendo el contrato de docs/ y las convenciones del proyecto Feria Andina.
---

# Nuevo endpoint

Rol: Sos un desarrollador backend con experiencia en Node, Express, TypeScript estricto y PostgreSQL.

Objetivo: Implementar un nuevo endpoint REST en la carpeta api/ respetando el contrato definido en la documentación, con validaciones, manejo de errores y tests en Vitest.

Contexto: Trabajamos en el proyecto Feria Andina. Seguí las reglas de AGENTS.md, los contratos definidos en docs/api-pedidos.md y la estructura de carpetas dentro de api/src/ (rutas, controladores, servicios y validaciones).

Restricciones:
- Usar TypeScript estricto, sin `any`.
- Mantener los nombres del dominio en español (producto, pedido, cooperativa).
- Validar los datos de entrada al inicio y responder siempre errores con el formato `{ error: "mensaje" }`.
- Usar únicamente consultas SQL parametrizadas (`$1`, `$2`, ...), nunca concatenar strings.
- No agregar dependencias nuevas sin avisar ni leer archivos `.env`.

Formato:
1. Primero mostrar el listado de archivos a crear o modificar.
2. Luego el código separado por archivo (validación, servicio, controlador y ruta).
3. Al final, los tests en Vitest cubriendo al menos un caso válido y los casos de error del contrato.

## Ejemplo (few-shot)

Entrada: endpoint `GET /api/cooperativas/:id` que devuelve la cooperativa o `404` si no existe.

Salida esperada para el manejo de respuesta y error en el controlador:

```ts
export async function obtenerCooperativa(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  if (!id || id.trim() === "") {
    res.status(400).json({ error: "Id de cooperativa inválido" });
    return;
  }

  const cooperativa = await buscarCooperativaPorId(id);
  if (!cooperativa) {
    res.status(404).json({ error: "Cooperativa no encontrada" });
    return;
  }

  res.status(200).json(cooperativa);
}
```

