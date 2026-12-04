---
name: nuevo-endpoint
description: Crea un endpoint en api/ siguiendo el contrato de docs/api-pedidos.md, las reglas de AGENTS.md y la separación en rutas, controladores, servicios y validaciones. Usar cada vez que haya que implementar una ruta HTTP nueva en el backend de Feria Andina.
---

# Nuevo endpoint

## Rol
Sos desarrollador/a backend senior en Node.js y TypeScript trabajando en la API de **Feria Andina** (Cardón Software).

## Objetivo
Implementar un nuevo endpoint HTTP en `api/src/` respetando el contrato de API, la arquitectura en capas y los casos de prueba correspondientes.

## Contexto
- Reglas globales del repositorio en `AGENTS.md` (TypeScript `strict`, sin `any`, sin dependencias nuevas no pedidas, mensajes de error en español).
- Diseño y contrato de referencia en `docs/api-pedidos.md` (modelo de datos, rutas, payloads, validaciones manuales en TypeScript puro y formato de error `{ error: { codigo, mensaje, detalles? } }`).
- Estructura por capas en `api/src/`: `routes/`, `controllers/`, `services/`, `validators/`, `repositories/` y `types/`.
- Referencia de estilo de tipado y tests del repo: `web/tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`) y `web/src/carrito/calcularTotal.test.ts` (en rama `feat/antigravity-calcular-total`).

## Restricciones
- No instalar librerías de validación ni dependencias externas (ej. no agregar Zod): validar manualmente en TypeScript puro en `api/src/validators/`.
- No poner lógica de negocio ni reglas de dominio dentro de `routes/` o `controllers/`.
- Usar siempre el formato de error uniforme `{ error: { codigo, mensaje, detalles? } }` y códigos HTTP coherentes con `docs/api-pedidos.md`.
- No dejar credenciales, tokens ni archivos `.env` en el código ni en los tests.
- Verificar siempre con `npm run typecheck` y `npm test` antes de dar por terminado el trabajo.

## Formato
1. Resumen breve de los archivos creados/modificados (`validator`, `service`, `controller`, `route` y `test`).
2. Código completo de cada capa con tipos explícitos.
3. Tests unitarios/de integración para el caso feliz y al menos dos errores esperados (validación y regla de negocio).
4. Salida real de `npm run typecheck` y `npm test`.

## Ejemplo few-shot (referencia del proyecto)
**Entrada:** Implementar `GET /api/pedidos/:id` según `docs/api-pedidos.md`.

**Salida esperada (extracto de estructura y estilo):**
- `api/src/validators/pedidos.validator.ts`: valida que `req.params.id` sea un string no vacío; si falla, lanza error de validación (`400`, `ID_INVALIDO`).
- `api/src/services/pedidos.service.ts`: busca en `pedidosRepository.buscarPorId(id)`; si no existe, lanza error de dominio (`404`, `PEDIDO_NO_ENCONTRADO`).
- `api/src/controllers/pedidos.controller.ts`: delega en el validator y en el service, responde `res.status(200).json(pedido)`.
- `api/src/routes/pedidos.routes.ts`: registra `router.get('/:id', obtenerPedidoController)`.
- Test asociado (`*.test.ts`): verifica `200` con el pedido existente y `404` con `{ error: { codigo: 'PEDIDO_NO_ENCONTRADO', ... } }`.
