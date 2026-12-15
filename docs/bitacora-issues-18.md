# Bitácora · Issue #18

## 2026-12-15 · Mostrar descuento en catálogo y carrito (#18)
- Quién: Daniel Ramos
- Herramienta: Antigravity
- Prompt (resumido o link a la skill): Resolver issue #18 agregando `descuento` a `ProductoCatalogo`, mostrando precio tachado, precio final y `% OFF` en `TarjetaProducto` y pasando `descuento` a `calcularTotal` en `CarritoPanel`.
- Qué propuso la IA: Actualizar `catalogo.types.ts`, `TarjetaProducto` (y su CSS Module), `carritoSlice.ts`, `CarritoPanel.tsx` y los tests de catálogo y carrito en `web/tests/`, alineando redondeo a 2 decimales con el backend.
- Decisión: 🟢 aceptado
- Por qué: Aprobada porque cubre exactamente lo pedido en la issue #18, alinea el cálculo y redondeo de descuentos del frontend con el backend sin agregar dependencias ni tocar api/, y actualiza los tests de catálogo y carrito.
- Cómo lo verificamos: test (`npm run lint`, `npm run typecheck`, `npm run build` y `npm test` en `web/`: 5 archivos, 24/24 tests en verde).

## 2026-12-15 · Ajuste tras feedback de revisión en PR #21 (#18)
- Quién: Daniel Ramos
- Herramienta: Antigravity
- Prompt (resumido o link a la skill): Revisar el feedback con `CHANGES_REQUESTED` de `jesus-dev-rodriguez` en el PR #21.
- Qué propuso la IA: Corregir los dos hallazgos detectados (`carritoSlice.ts` y `calcularTotal.ts`) aplicando TDD (tests en rojo primero y luego fixes).
- Decisión: 🟡 ajustado
- Por qué: La revisión del PR #21 detectó datos obsoletos/límite de stock al re-agregar un ítem existente en `carritoSlice` y una diferencia de redondeo por subtotal frente al backend en `calcularTotal`.
- Cómo lo verificamos: review

## 2026-12-15 · Petición pendiente: corregir sincronización de carrito y redondeo por subtotal (#18)
- Quién: Daniel Ramos
- Herramienta: Antigravity
- Prompt (resumido o link a la skill): Aplicar las correcciones pedidas en la revisión del PR #21 en `carritoSlice.ts` y `calcularTotal.ts` comenzando con tests de regresión en rojo.
- Qué propuso la IA: Pendiente de propuesta.

## 2026-12-15 · Corregir sincronización de carrito y redondeo por subtotal (#18)
- Quién: Daniel Ramos
- Herramienta: Antigravity
- Prompt (resumido o link a la skill): Corregir `carritoSlice.ts` y `calcularTotal.ts` siguiendo la estrategia TDD solicitada en la revisión del PR #21.
- Qué propuso la IA: Agregar 5 tests de regresión en rojo en `rf3-carrito-y-confirmacion-pedido.test.tsx`, sincronizar datos/stock (y retiro con stock 0) en `agregarProductoAlCarrito` y redondear cada subtotal a 2 decimales en `calcularTotal`.
- Decisión: 🟢 aceptado
- Por qué: Aprobada para corregir los dos defectos confirmados en la revisión del PR #21: sincronizar precio, descuento, nombre y límites de stock al re-agregar un producto en el carrito, y redondear cada subtotal en calcularTotal para que coincida exactamente con el backend, validando primero con tests en rojo (TDD).
- Cómo lo verificamos: test (TDD rojo: 5 nuevos tests fallando en `vitest run`; TDD verde: `npm run lint`, `npm run typecheck`, `npm run build` y `npm test` en `web/` con 5 archivos y 29/29 tests en verde).

## 2026-12-15 · Ajuste tras re-revisión del PR #21 (#18)
- Quién: Daniel Ramos
- Herramienta: Antigravity
- Prompt (resumido o link a la skill): Analizar el hallazgo pendiente de la re-revisión de `jesus-dev-rodriguez` en el PR #21 sobre `CarritoPanel.tsx`.
- Qué propuso la IA: Reemplazar el precio unitario redondeado por el subtotal redondeado de cada línea reutilizando `calcularTotal` y agregar el test de UI para `10.01 × 2` al `50% OFF`.
- Decisión: 🟡 ajustado
- Por qué: La re-revisión del PR #21 detectó que mostrar el precio unitario redondeado (`$ 5,01`) contradice el subtotal/total (`$ 10,01`) en casos con cantidad mayor a `1` como `10.01 × 2` al `50% OFF`.
- Cómo lo verificamos: review

## 2026-12-15 · Petición pendiente: mostrar subtotal redondeado por línea en CarritoPanel (#18)
- Quién: Daniel Ramos
- Herramienta: Antigravity
- Prompt (resumido o link a la skill): Alinear el monto mostrado por línea en `CarritoPanel` con el subtotal redondeado del total y del backend y cubrir el caso `10.01 × 2` al `50%` con un test de UI.
- Qué propuso la IA: Pendiente de propuesta.

## 2026-12-15 · Mostrar subtotal redondeado por línea en CarritoPanel (#18)
- Quién: Daniel Ramos
- Herramienta: Antigravity
- Prompt (resumido o link a la skill): Actualizar `CarritoPanel.tsx` para mostrar el subtotal redondeado por línea y validar en UI el caso `10.01 × 2` al `50% OFF`.
- Qué propuso la IA: Calcular el subtotal de cada ítem con `calcularTotal`, mostrar `Subtotal: $ <monto>` en `.itemMeta` y agregar el test de UI (TDD rojo → verde) en `rf3-carrito-y-confirmacion-pedido.test.tsx`.
- Decisión: 🟢 aceptado
- Por qué: Aprobada para alinear el monto mostrado por línea en CarritoPanel con el subtotal redondeado del total y del backend, eliminando la inconsistencia con 10.01 × 2 al 50% y cubriéndolo con un test de UI.
- Cómo lo verificamos: test (TDD rojo: 2 tests de UI fallando en `vitest run`; TDD verde: `npm run lint`, `npm run typecheck`, `npm run build` y `npm test` en `web/` con 5 archivos y 30/30 tests en verde).
