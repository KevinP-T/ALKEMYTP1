# Feria Andina - API

Backend de Feria Andina en Express + TypeScript (`strict`).

## Comandos (dentro de `api/`)
- `npm install`: instala dependencias.
- `npm run typecheck`: valida tipos con `tsc --noEmit`.
- `npm test`: ejecuta los tests con Vitest y Supertest.

## Endpoint implementado: `GET /productos`
Lista los productos activos de una cooperativa paginados de a 20 elementos.

- **Query params:**
  - `cooperativaId` (**obligatorio**, string no vacío): filtra productos por cooperativa.
  - `pagina` (opcional, entero `>= 1`, por defecto `1`): página a consultar (`LIMIT 20 OFFSET (pagina - 1) * 20`).
- **Respuesta `200 OK`:**
  ```json
  {
    "productos": [
      { "id": "prod-1", "nombre": "Quinua orgánica 1kg", "precio": 2500, "descuento": 0.1, "stock": 12 }
    ],
    "pagina": 1,
    "porPagina": 20
  }
  ```
- **Errores:**
  - `400 Bad Request` (`{ error: { codigo, mensaje } }`): falta `cooperativaId` o `pagina` inválida.
  - `500 Internal Server Error`: error genérico sin exponer detalles internos ni SQL.
- **Seguridad SQL:** consulta parametrizada (`$1`, `$2`, `$3`) trayendo solo `id, nombre, precio, descuento, stock`, respaldada en desarrollo/tests por un mock de `pg` (`crearPgMock`).
