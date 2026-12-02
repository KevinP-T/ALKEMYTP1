# Feria Andina - Web

Frontend en React + TypeScript (`strict`) + Redux Toolkit + CSS Modules.

## Comandos (dentro de `web/`)
- `npm install`: instala dependencias.
- `npm run typecheck`: verifica tipos con `tsc --noEmit`.
- `npm test`: ejecuta los tests con Vitest y Testing Library (`jsdom`).

## Módulo Catálogo (`src/catalogo/`)
- `catalogoSlice.ts`: define `cargarCatalogo` (`createAsyncThunk`) y maneja los estados `loading`, `succeeded` y `failed` contra `GET /productos?cooperativaId=...&pagina=...`.
- `Catalogo.tsx` (`Catalogo.module.css`): consume el store mediante `useAppSelector` y `useAppDispatch`, muestra estados de carga/error/vacío y renderiza la lista con `key={producto.id}`.
- `TarjetaProducto.tsx` (`TarjetaProducto.module.css`): muestra nombre, precio formateado en pesos argentinos (`$ ...`) y stock (o `"Sin stock"` cuando `stock === 0`).
- `store/store.ts` y `store/hooks.ts`: configuran `configureStore` y los hooks tipados `useAppDispatch` / `useAppSelector`.
