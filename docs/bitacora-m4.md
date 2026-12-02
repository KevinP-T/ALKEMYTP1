# Bitácora M4 · Calidad antes del deploy

## Tests
- **Regla elegida:** Reglas de stock, límites de descuento y validación de pertenencia por cooperativa al crear pedidos (`POST /pedidos` y `api/src/services/pedidos.service.ts`).
- **Casos borde de la IA (✅ validados / ❌ descartados):**
  - ✅ Cantidad exactamente igual al stock disponible (`cantidad === stock`) → debe permitirse y dejar el stock en `0`.
  - ✅ Producto sin stock (`stock === 0`) y exceso de stock (`cantidad === stock + 1`) → deben lanzar `409 STOCK_INSUFICIENTE` sin descontar otros ítems del pedido.
  - ✅ Límites válidos de descuento (`descuento = 0` sin rebaja y `descuento = 1` dando subtotal `0`) y valores fuera de rango (`-0.01`, `1.01`) → `422 DESCUENTO_INVALIDO`.
  - ✅ Redondeo a 2 decimales con centavos reales (`100.33 * 2 * 0.85 = 170.56`) y producto de otra cooperativa (`422 PRODUCTO_OTRA_COOPERATIVA`).
  - ❌ Descartado: probar `cantidad = 0.5` dentro del servicio unitario, porque el validador HTTP (`validarCrearPedido`) ya exige `Number.isInteger(cantidad) && cantidad >= 1` con `400 ITEMS_INVALIDOS` en la capa de entrada.
  - **Tests de integración con Supertest y base de prueba (`api/src/routes/pedidos.routes.test.ts`):** caso válido (`201 Created` verificando descuento de stock en `crearPedidosMemoriaRepository`), payload inválido (`400` con `items: []` y `cantidad: 0`) y producto sin stock (`409 STOCK_INSUFICIENTE`).
- **Qué mostró la cobertura (`npx vitest run --coverage` en `api/`):**
  - Primera corrida tras implementar `POST /pedidos` (14/14 tests pasando): **67.13% Stmts / 81.57% Branch / 78.57% Funcs / 67.13% Lines**.
  - **Qué no estaba probado todavía:** `obtenerPorId` en `pedidos.controller.ts` (líneas 22-29), `obtenerPedidoPorId` en `pedidos.service.ts` (85-90), `buscarPedidoPorId` en `pedidos.repository.ts` (60-61), ramas de cooperativa/producto inexistentes o inactivos y validaciones de email/duplicados en `pedidos.validator.ts` (`63.46%`).
  - Tras sumar los tests de `GET /pedidos/:id` (Paso 4, 17/17 tests pasando), la cobertura subió a **72.02% Stmts / 83.33% Branch / 93.54% Funcs / 72.02% Lines**, alcanzando **100%** en `app.ts`, `controllers/`, `errors/`, `middlewares/`, `repositories/` y `routes/`.

## Refactors
Archivo diagnosticado sin cambios previos: `api/src/services/pedidos.service.ts`. Se detectaron 3 *code smells*:
1. **Fórmula de redondeo duplicada** (`Math.round((... + Number.EPSILON) * 100) / 100` repetida en subtotal y total).
2. **Método largo con responsabilidades mezcladas** (`crearPedido` validaba cooperativa, productos, descuentos, stock, calculaba precios y persistía el pedido).
3. **Anidamiento dentro del bucle principal** de ítems.

Se aplicaron 2 refactors en commits separados con todos los tests en verde (14/14):

| Smell | Archivo | Commit |
|---|---|---|
| Fórmula de redondeo monetario duplicada en subtotal y total (extraído `redondearMoneda`) | `api/src/services/pedidos.service.ts` | `9d4fa41` |
| Método largo y anidamiento en bucle de ítems (extraídos `validarCooperativaActiva` y `procesarItemPedido`) | `api/src/services/pedidos.service.ts` | `9bf34e4` |

## Code review (PR: https://github.com/KevinP-T/ALKEMYTP1/compare/feat/m2-skills-api-pedidos...feat/m3-catalogo)
| Comentario de la IA | Veredicto | Motivo |
|---|---|---|
| En `web/src/catalogo/Catalogo.tsx`, el `useEffect` que despacha `cargarCatalogo` no cancela peticiones anteriores si `cooperativaId` o `pagina` cambian rápido (*race condition*). | 🟢 correcto | Si el usuario cambia de cooperativa mientras un `fetch` lento está en curso, la respuesta vieja podría pisar el estado actual; conviene usar `promise.abort()` en el cleanup del `useEffect`. |
| En `api/src/repositories/productos.repository.ts`, `crearPgMock` ignora el texto SQL `_sql` y asume el orden de `params`. | 🟡 discutible | Es válido como mejora futura si el mock creciera a más consultas, pero para el MVP sin DB real mantiene el código simple y ya se valida el SQL parametrizado con `vi.spyOn` en `productos.routes.test.ts`. |
| Guardar `items` y `cargando` con `useState` dentro de `Catalogo.tsx` para simplificar el componente. | 🔴 incorrecto | Duplicaría estado compartido fuera de Redux Toolkit, incumpliendo la arquitectura del slice `catalogo` con `createAsyncThunk` pedida en el Módulo 3. |

- **Mi observación:** En `web/src/catalogo/Catalogo.tsx` (estado inicial `'idle'`), antes de que arranque el `useEffect` se renderiza una `<ul className={styles.grilla}>` vacía; además, en `api/src/routes/productos.routes.test.ts`, `SEED_PRODUCTOS` solo tiene 2 ítems para `coop-1`, por lo que el test de `?pagina=2` recibe `[]` y no verifica un corte real de página con más de 20 productos.

## Seguridad
- **npm audit (`api/` y `web/`):**
  - Producción (`npm audit --omit=dev`): **0 vulnerabilidades** en `api/` y **0 vulnerabilidades** en `web/`.
  - Completo con `devDependencies`: `7 vulnerabilities (5 moderate, 2 critical)` en `api/` y `3 vulnerabilities (1 moderate, 2 critical)` en `web/`, todas pertenecientes a herramientas de test (`vitest`, `@vitest/mocker`, `tinypool`, `glob`, `minimatch`) que requieren actualización mayor (`vitest@5.1.2`).
  - **Revisión de secretos e historial (`git ls-files` y `git log -p --all`):** 0 archivos `.env` trackeados y 0 credenciales o tokens reales en el historial (solo un string ficticio `'password authentication failed for user postgres'` en `productos.routes.test.ts` para probar que el middleware `500` no lo expone).
- **Vulnerabilidad corregida:** `GET /pedidos/:id` permitía a cualquier persona sin autenticación ni vínculo con el pedido consultar órdenes ajenas (incluyendo `compradorNombre`, `compradorEmail` e ítems) con solo adivinar `ped-1`, `ped-2` (**categoría OWASP Top 10:2025: A01 Broken Access Control / IDOR**).
- **Test que lo demuestra:** En `api/src/routes/pedidos.routes.test.ts` (`describe('GET /pedidos/:id · Control de acceso (OWASP A01:2025)')`), se agregaron pruebas exigiendo `401 NO_AUTENTICADO` sin identidad y `403 ACCESO_DENEGADO` para otro comprador (`intruso@example.com`) o cooperativa (`coop-2`):
  - **Antes del fix:** fallaron 2/3 tests nuevos (`expected 200 to be 401` y `expected 200 to be 403`), demostrando el acceso indebido.
  - **Después del fix (commit `fbe0874`):** se agregó validación de solicitante (`x-usuario-email` / `x-cooperativa-id`) en `pedidos.controller.ts` y `obtenerPedidoPorId` en `pedidos.service.ts`; pasaron todos los tests (**17/17 en verde** en `api/`).
