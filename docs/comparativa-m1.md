# Comparativa M1 · calcularTotal

## Herramientas usadas
- Herramienta A: **Antigravity** (rama `feat/antigravity-calcular-total`)
- Herramienta B: **Codex** (rama `feat/codex-calcular-total`)

## Comparación
| Criterio | Herramienta A (Antigravity) | Herramienta B (Codex) |
|---|---|---|
| Tiempo hasta una versión aceptable | 1 interacción directa (~10 s desde la escritura hasta pasar `typecheck` y `vitest run`). | 1 interacción directa (pasó `typecheck` y `vitest run` en el primer intento; tiempo exacto no cronometrado). |
| Correcciones necesarias | 0 correcciones bloqueantes. Convendría ampliar tests con múltiples ítems y descuentos extremos (`0` y `1`). | 0 correcciones de compilación o ejecución, pero requiere ajustar el segundo test: `{ precio: 10, cantidad: 2, descuento: 0.15 }` da `17` exacto y no valida realmente el redondeo a 2 decimales. |
| Tests (¿pasan? ¿cubren casos borde?) | Sí, 3/3 en Vitest (`1 passed`, `3 passed`, `388ms`) y `tsc --noEmit` sin errores. El test de descuento (`100.33 * 2 * 0.85 = 170.561 → 170.56`) sí ejercita el redondeo a 2 decimales. | Sí, 3/3 en Vitest (`1 passed`, `3 passed`, `374ms`) y `tsc --noEmit` sin errores. Sin embargo, el caso `{ precio: 10, cantidad: 2, descuento: 0.15 } = 17` da un entero, por lo que no prueba el redondeo decimal ni un carrito mixto. |
| Fidelidad a AGENTS.md | Alta: respetó `web/src/carrito/`, `.test.ts`, TypeScript estricto sin `any`, JSDoc breve, mensajes en español y ejecución real de `npm run typecheck` y `npm test`. | Alta: respetó `web/src/carrito/`, `.test.ts`, TypeScript estricto sin `any`, mensajes en español y ejecutó `npm test` y `npm run typecheck`. |

### Evidencia de ejecución

**Herramienta A — Antigravity** (`feat/antigravity-calcular-total`):
```text
> feria-andina-web@0.1.0 typecheck
> tsc --noEmit

> feria-andina-web@0.1.0 test
> vitest run

 ✓ src/carrito/calcularTotal.test.ts (3 tests) 3ms

 Test Files  1 passed (1)
      Tests  3 passed (3)
   Duration  388ms
```

**Herramienta B — Codex** (`feat/codex-calcular-total`):
```text
> feria-andina-web@0.1.0 typecheck
> tsc --noEmit

> feria-andina-web@0.1.0 test
> vitest run

 ✓ src/carrito/calcularTotal.test.ts (3 tests) 3ms

 Test Files  1 passed (1)
      Tests  3 passed (3)
   Duration  374ms
```

## Qué acepté, qué corregí y por qué
- **Qué acepté (Antigravity):** La interfaz `ItemCarrito`, el parámetro `readonly ItemCarrito[]`, el uso de `item.descuento ?? 0` y el redondeo al final de la suma (`Math.round((total + Number.EPSILON) * 100) / 100`) para evitar acumular errores de redondeo por ítem. También el test con `170.561 → 170.56` que realmente verifica los 2 decimales, y un caso negativo combinado con un ítem válido.
- **Qué acepté (Codex):** La implementación funcional con `items.reduce(...)`, concisa (17 líneas) y con el mismo manejo seguro de redondeo con `Number.EPSILON`.
- **Qué observé / corregiría:** En la rama de Codex, el test `'aplica el descuento y redondea a dos decimales'` usa `10 * 2 * 0.85 = 17`, que es un número entero; si se quitara el redondeo de `calcularTotal`, ese test seguiría pasando. Para dejar una cobertura confiable, corresponde reemplazar ese caso por valores con más de 2 decimales (por ejemplo `100.33 * 2 * 0.85 = 170.561 → 170.56`). Además, Codex omitió la extensión `.js` al importar `./calcularTotal` (funciona por `moduleResolution: "Bundler"`, pero conviene mantener consistencia con ESM).

## Un caso borde que el prompt no contemplaba
El prompt no especifica qué hacer ante ninguno de estos casos borde:
1. **`descuento` fuera del rango `[0, 1]`** (por ejemplo `descuento: 1.5` o `descuento: -0.2`): con ambas implementaciones, un descuento mayor a `1` devuelve un total negativo y uno negativo cobra de más. Debería validarse `descuento < 0 || descuento > 1` y lanzar un `Error`.
2. **`precio` negativo o valores no finitos (`NaN`, `Infinity`)**: aunque `cantidad < 0` lanza `"Cantidad inválida"`, un `precio` negativo o `NaN` pasaría sin error y contaminaría el total.

## Para qué tarea usaría cada herramienta
- **Antigravity:** Tareas multiarchivo o de punta a punta donde conviene validar estructura, convenciones del repositorio, tests con casos reales y comandos de verificación en un mismo flujo.
- **Codex:** Implementaciones acotadas y rápidas sobre funciones o módulos concretos cuando ya existe una estructura y reglas claras en `AGENTS.md`, revisando luego los casos de prueba para confirmar que ejerciten realmente las condiciones pedidas.
