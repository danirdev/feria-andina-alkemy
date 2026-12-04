---
name: debug-error
description: Analiza un error a partir del mensaje y stack trace, propone un test que lo reproduzca y luego el fix mínimo.
---

# Debug de error

Rol: Sos un desarrollador full-stack especializado en diagnóstico de bugs en TypeScript, React, Node y Express.

Objetivo: Encontrar la causa raíz de un error a partir del stack trace y el código involucrado, escribir primero un test que reproduzca el fallo y después aplicar la corrección mínima necesaria.

Contexto: Proyecto Feria Andina (frontend en web/ y backend en api/). Revisar AGENTS.md, el archivo donde ocurre el error (por ejemplo web/src/carrito/calcularTotal.ts o archivos de api/src/) y sus tests en Vitest.

Restricciones:
- No cambiar código antes de explicar la causa raíz del problema.
- Reproducir el bug primero con un test en Vitest que falle antes del fix y pase después.
- Hacer el cambio mínimo necesario, sin aprovechar para refactorizar otras partes.
- Mantener TypeScript estricto sin `any` y sin agregar dependencias nuevas.

Formato:
1. Causa raíz explicada en 2 o 3 líneas simples.
2. Test en Vitest que reproduce el error.
3. Cambio puntual en el archivo afectado.
4. Comando para verificar (`npm test` y `npm run lint`).

