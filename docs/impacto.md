# Medición de impacto de la IA · Feria Andina

Medición honesta de 6 tareas reales del proyecto comparando tiempo estimado sin IA, tiempo real con IA (incluyendo revisión y correcciones), errores detectados y retrabajo.

| Tarea | Estimado sin IA | Real con IA | Errores encontrados | Retrabajo | ¿Valió la pena? |
|---|---|---|---|---|---|
| 1. Setup repo, `AGENTS.md`, `calcularTotal` y tests (M1) | 1,5 h | 0,5 h | 1 (test de descuento de Codex daba entero `17` sin probar redondeo) | 1 ajuste en comparativa y caso decimal | Sí |
| 2. Diseño incremental de API + 3 skills (M2) | 2,5 h | 1,0 h | 2 (IA sugería `zod` y pedidos multi-cooperativa fuera del MVP) | 2 descartes en revisión de diseño | Sí |
| 3. Endpoint `GET /productos` + `Catalogo` React/Redux (M3) | 4,0 h | 1,5 h | 2 (`err.mensaje` en lugar de `err.message` en `errorHandler`; estado `'idle'` renderizaba lista vacía) | 1 corrección tras `tsc --noEmit` | Sí |
| 4. `POST /pedidos`, bordes, refactors y fix OWASP A01 (M4) | 4,0 h | 1,5 h | 1 (`GET /pedidos/:id` inicial sin verificación de dueño/IDOR) | 1 ciclo rojo → verde de seguridad | Sí |
| 5. README en limpio, OpenAPI y pipeline CI en GitHub Actions (M5) | 2,5 h | 1,5 h | 2 (`npm ci` en raíz inexistente en README; diferencias de rutas `/api/` entre diseño M2 e implementación) | 2 correcciones (README + workflow `push` a `main`) | Sí (con revisión en limpio) |
| 6. Unificación SQLite (`node:sqlite`) + UI RF1–RF5 en Vite/React | 5,0 h | 2,5 h | 3 (conflicto peer Vite 8 vs Vitest 3; filas `null-prototype` en `node:sqlite`; estados `pendiente` vs `recibido`) | 2 ajustes de versiones y contratos | Sí |

## Conclusión
- **Total estimado sin IA:** ~19,5 horas · **Total real con IA:** ~8,5 horas (ahorro neto cercano al **56%**).
- **Dónde aportó más valor:** generación de esqueletos tipados (`Express` + `Redux Toolkit` + `CSS Modules`), enumeración sistemática de casos borde (`stock === 0`, descuentos fuera de rango, transiciones `409`) y redacción estructurada de documentación (`OpenAPI`, `CHANGELOG`, descripción de PR).
- **Dónde hubo que frenar y corregir:** la IA tiende a introducir dependencias no pedidas (`zod`, `vite@8`), cometer inconsistencias sutiles entre documentos viejos y código nuevo (`/api/pedidos` vs `/pedidos`, `pendiente` vs `recibido`), y escribir tests que compilan pero no ejercitan el caso real (como el `17` entero en M1) o READMEs con pasos no probados (`npm ci` en raíz). La ganancia real vino de combinar la velocidad de generación con validación automática (`lint`, `typecheck`, tests que fallan al mutar el código y prueba en copia limpia).
