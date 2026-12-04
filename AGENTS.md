# Feria Andina · instrucciones para agentes de IA

## Stack

- Front: React + TypeScript + Redux Toolkit (carpeta /web)
- Back: Node + Express + PostgreSQL (carpeta /api)

## Comandos

- Instalar dependencias: npm install
- Correr tests: npm test
- Revisar estilo: npm run lint

## Convenciones

- TypeScript estricto: no usar `any`.
- Nombres del dominio en español: producto, pedido, cooperativa.
- Commits con Conventional Commits (feat:, fix:, docs:, test:).
- En /api usar solo consultas SQL parametrizadas ($1, $2...), validar entradas antes de consultar y responder errores como { error } sin exponer detalles internos.
- En /web usar hooks tipados de Redux (useAppSelector, useAppDispatch), CSS Modules y keys estables por id (nunca index).

## No hacer

- No agregar dependencias nuevas sin avisar.
- No leer ni modificar archivos .env.
- No cambiar la estructura de carpetas.
