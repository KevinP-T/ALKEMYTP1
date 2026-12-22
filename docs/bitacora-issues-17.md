# Bitácora · Issue #17

## 2026-12-15 · Devolver descuento en catálogo GET /productos (#17)
- Quién: KevinP-T
- Herramienta: Antigravity
- Prompt (resumido o link a la skill): Resolver issue #17 agregando `descuento` al SELECT de catálogo (mock y SQLite) y a `docs/openapi.yaml`.
- Qué propuso la IA: Sumar `descuento` a `ProductoCatalogo`, `SQL_LISTAR_PRODUCTOS`, `crearPgMock`, `crearDbClientSqlite`, `docs/openapi.yaml` y pruebas RF2.
- Decisión: 🟢 aceptado
- Por qué: Cubre exactamente los cambios pedidos en la issue #17 (SELECT en mock y SQLite, tipos y OpenAPI) sin tocar capas innecesarias ni agregar dependencias, y destraba la issue #18 del frontend manteniendo compatibilidad con el esquema y las pruebas actuales.
- Cómo lo verificamos: test (`npm run check` en `api/`: eslint, `tsc --noEmit` y 28/28 tests de Vitest en verde).

## 2026-12-15 · Actualizar api/README.md tras revisión del PR #20 (#17)
- Quién: KevinP-T
- Herramienta: Antigravity
- Prompt (resumido o link a la skill): Solucionar el comentario de revisión en PR #20 actualizando `api/README.md` con el campo `descuento`.
- Qué propuso la IA: Actualizar el ejemplo JSON `200 OK` y la lista de columnas en Seguridad SQL de `api/README.md` para incluir `descuento`.
- Decisión: 🟢 aceptado
- Por qué: Alinear `api/README.md` con el contrato actualizado de `GET /productos` según la revisión del PR #20.
- Cómo lo verificamos: review
