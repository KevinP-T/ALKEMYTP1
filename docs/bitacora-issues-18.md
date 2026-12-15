# Bitácora · Issue #18

## 2026-12-15 · Mostrar descuento en catálogo y carrito (#18)
- Quién: Daniel Ramos
- Herramienta: Antigravity
- Prompt (resumido o link a la skill): Resolver issue #18 agregando `descuento` a `ProductoCatalogo`, mostrando precio tachado, precio final y `% OFF` en `TarjetaProducto` y pasando `descuento` a `calcularTotal` en `CarritoPanel`.
- Qué propuso la IA: Actualizar `catalogo.types.ts`, `TarjetaProducto` (y su CSS Module), `carritoSlice.ts`, `CarritoPanel.tsx` y los tests de catálogo y carrito en `web/tests/`, alineando redondeo a 2 decimales con el backend.
- Decisión: 🟢 aceptado
- Por qué: Aprobada porque cubre exactamente lo pedido en la issue #18, alinea el cálculo y redondeo de descuentos del frontend con el backend sin agregar dependencias ni tocar api/, y actualiza los tests de catálogo y carrito.
- Cómo lo verificamos: test (`npm run lint`, `npm run typecheck`, `npm run build` y `npm test` en `web/`: 5 archivos, 24/24 tests en verde).
