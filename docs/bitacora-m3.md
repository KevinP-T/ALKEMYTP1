# Bitácora M3 · Catálogo de Feria Andina

## Herramienta usada
- **Antigravity** (rama `feat/m3-catalogo`, definida mediante decisiones técnicas previas con `/grill-me` y revisión antes de cada commit).

## Decisiones sobre el código de la IA

### 1. Motor SQL y consultas parametrizadas en `GET /productos`
- **Decisión:** 🔴 descartar base de datos real o driver nativo en esta etapa / 🟡 ajustar a mock de `pg` inyectable
- **Por qué:** La propuesta inicial sugería levantar SQLite nativo (`node:sqlite`) con tabla en memoria, pero el equipo eligió mantener el contrato compatible con PostgreSQL (`pg`) sin depender de una instancia de base de datos en ejecución durante el desarrollo y los tests.
- **Qué cambié:** Se definió la interfaz `DbClient` (`query(sql, params)`) y `crearPgMock` en `api/src/repositories/productos.repository.ts`, conservando la consulta SQL parametrizada (`SELECT id, nombre, precio, stock ... WHERE cooperativa_id = $1 AND activo = true ORDER BY id ASC LIMIT $2 OFFSET $3`) y verificando en Supertest con `vi.spyOn` que ningún parámetro se interpole en el string SQL.

### 2. Validación de `pagina`, formato `{ error }` y corrección de `errorHandler`
- **Decisión:** 🟡 ajustar
- **Por qué:** Al ejecutar `npm run typecheck` y `npm test` por primera vez tras generar el middleware, `errorHandler` falló porque intentaba leer `err.mensaje` sobre `AppError` (que extiende `Error` y guarda el texto en `err.message`), devolviendo `error.mensaje` como `undefined`. Además, una validación laxa con `Number(pagina)` aceptaría decimales como `"1.5"`.
- **Qué cambié:** En `api/src/middlewares/error-handler.middleware.ts` se corrigió `err.mensaje` por `err.message`, y en `api/src/validators/productos.validator.ts` se usó la expresión regular `/^[1-9]\d*$/` para rechazar `0`, negativos, decimales y texto con `400`, manteniendo respuestas `500` genéricas sin filtrar errores internos.

### 3. Formato de precio en `TarjetaProducto` y estado en Redux Toolkit
- **Decisión:** 🟢 aceptar estructura Redux + CSS Modules / 🟡 ajustar formato de moneda
- **Por qué:** Para `Catalogo` y `TarjetaProducto` se aceptó manejar los estados `loading`, `succeeded` y `failed` exclusivamente en `catalogoSlice` (`createAsyncThunk`), usar `useAppSelector` / `useAppDispatch`, CSS Modules (`*.module.css`) y `key={producto.id}` estable sin `any`. En el precio se prefirió evitar `Intl.NumberFormat(..., { style: 'currency' })` porque inserta espacios no separables y decimales `,00` que complican la lectura de precios enteros en el MVP.
- **Qué cambié:** En `web/src/catalogo/TarjetaProducto.tsx` se formateó el precio como `` `$ ${producto.precio.toLocaleString('es-AR')}` `` y se agregó `web/src/types/css-modules.d.ts` para tipar `*.module.css` en TypeScript `strict`.

## Prueba de los tests

Se ejecutaron dos mutaciones intencionales temporales para comprobar que los tests detectan regresiones reales y luego se restauró el código original:

1. **Mutación en `api/` (`api/src/validators/productos.validator.ts`):** se eliminó temporalmente la validación `/^[1-9]\d*$/` que lanza `AppError(400, 'PAGINA_INVALIDA', ...)` dejando pasar `pagina=0` como `1`.
   - **Resultado observado al correr `npm test` en `api/`:** falló el test `GET /productos > responde 400 con { error } cuando pagina es inválida (0 o no numérica)` con `AssertionError: expected 200 to be 400` (`1 failed | 4 passed`).
2. **Mutación en `web/` (`web/src/catalogo/TarjetaProducto.tsx`):** se quitó temporalmente la rama condicional `producto.stock === 0` para que mostrara siempre `Stock: 0` en lugar de `Sin stock`.
   - **Resultado observado al correr `npm test` en `web/`:** fallaron dos tests — `TarjetaProducto > muestra "Sin stock" cuando el stock es 0` y `Catalogo > muestra el estado de carga y luego renderiza los productos obtenidos desde la API` — ambos con `TestingLibraryElementError: Unable to find an element with the text: Sin stock` (`2 failed | 2 passed`).

Tras restaurar ambos archivos con `git checkout --`, volvieron a pasar todos los chequeos: `tsc --noEmit` sin errores y `vitest run` en verde en `api/` (`5/5 passed`) y en `web/` (`4/4 passed`).

## Lo que sumaría al AGENTS.md
- **Reglas de SQL en `api/`:** prohibir `SELECT *` y la interpolación de variables en strings SQL; exigir consultas parametrizadas (`$1, $2...`) seleccionando únicamente las columnas consumidas por el cliente y ocultando detalles internos en errores `500`.
- **Reglas de UI y tests en `web/`:** exigir `useAppSelector`/`useAppDispatch` para estado compartido en Redux (sin duplicar en `useState`), CSS Modules para estilos, `key` estable basada en `id` y verificación de que los tests fallen al mutar un caso borde antes de hacer commit.
