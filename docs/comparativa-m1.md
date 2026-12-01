# Comparativa M1 · calcularTotal

## Herramientas usadas
- Herramienta A: **Antigravity** (rama `feat/antigravity-calcular-total`)
- Herramienta B: **[PENDIENTE: ej. GitHub Copilot o Cursor]** (rama `feat/herramienta-b-calcular-total`)

## Comparación
| Criterio | Herramienta A (Antigravity) | Herramienta B ([PENDIENTE]) |
|---|---|---|
| Tiempo hasta una versión aceptable | ~10 segundos desde la escritura de los archivos hasta pasar `typecheck` y `vitest run` sin errores en el primer intento. | [Completar tras ejecutar el prompt en `feat/herramienta-b-calcular-total`] |
| Correcciones necesarias | 0 correcciones manuales: generó `ItemCarrito`, `calcularTotal` con tipado estricto y los 3 tests pedidos en `web/src/carrito/`. | [Completar] |
| Tests (¿pasan? ¿cubren casos borde?) | Sí, pasan 3/3 en Vitest (`1 passed`, `3 passed`, duración `388ms`) y `tsc --noEmit` sin errores. Cubren exactamente los 3 casos del prompt (carrito vacío, descuento con redondeo a 2 decimales y cantidad negativa). | [Completar y pegar salida real o captura] |
| Fidelidad a AGENTS.md | Alta: respetó `web/src/carrito/`, sufijo `.test.ts`, TypeScript estricto sin `any`, JSDoc breve, mensajes en español y ejecución real de `npm run typecheck` y `npm test`. | [Completar] |

### Evidencia de ejecución · Herramienta A (Antigravity)
Salida real de `npm run typecheck` y `npm test` en `web/` sobre la rama `feat/antigravity-calcular-total`:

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

## Qué acepté, qué corregí y por qué
- **Qué acepté (Herramienta A):** Se aceptó la interfaz explícita `ItemCarrito`, el uso de `item.descuento ?? 0` y el redondeo final con `Math.round((total + Number.EPSILON) * 100) / 100` al cierre de la suma (en lugar de redondear cada ítem por separado, evitando acumular errores de redondeo). También se aceptó la importación con extensión `.js` en `calcularTotal.test.ts`, compatible con `"moduleResolution": "Bundler"` y ESM.
- **Qué corregí / ajustaría:** En una etapa siguiente convendría ampliar los tests unitarios para validar múltiples ítems combinados y verificar qué sucede ante descuentos extremos (`0` y `1`).
- **Herramienta B:** [Completar qué aceptaste, qué corregiste y por qué tras correr el mismo prompt en la rama `feat/herramienta-b-calcular-total`].

## Un caso borde que el prompt no contemplaba
El prompt no especifica qué debe ocurrir en ninguno de estos casos borde:
1. **`descuento` fuera del rango `[0, 1]`** (por ejemplo, `descuento: 1.5` o `descuento: -0.2`): con la implementación actual, un descuento de `1.5` produciría un total negativo y un descuento negativo encarecería el producto. Debería validarse `descuento < 0 || descuento > 1` y lanzar un `Error`.
2. **`precio` negativo o valores no finitos (`NaN`, `Infinity`)**: aunque `cantidad` negativa lanza `"Cantidad inválida"`, un `precio` negativo o un `NaN` propagaría un total inválido.

## Para qué tarea usaría cada herramienta
- **Antigravity:** Ideal para tareas que requieren crear o modificar varios archivos respetando convenciones del repositorio y verificar automáticamente con terminal (`typecheck`, tests, commits).
- **[Herramienta B]:** [Completar según tu experiencia real al ejecutar el prompt en Copilot o Cursor].
