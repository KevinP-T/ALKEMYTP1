# Bitácora de uso de IA · Feria Andina

Registro consolidado de decisiones técnicas relevantes tomadas junto a la IA desde la base del proyecto hasta el MVP (`RF1`–`RF5`), incluyendo propuestas aceptadas, ajustadas y descartadas.

## 2026-12-01 · Comparación de herramientas en `calcularTotal` (M1)
- **Quién:** KevinP-T
- **Herramienta:** Antigravity vs. Codex
- **Prompt (resumido):** Implementar `calcularTotal(items)` en `web/src/carrito/calcularTotal.ts` con redondeo a 2 decimales, error `"Cantidad inválida"` y 3 tests en Vitest.
- **Qué propuso la IA:** Ambas generaron la función en el primer intento; Codex escribió un test de descuento (`10 * 2 * 0.85 = 17`) que daba un número entero.
- **Decisión:** 🟡 ajustado / documentado en `docs/comparativa-m1.md`
- **Por qué:** El caso `17` no ejercitaba realmente el redondeo decimal (si se quitaba `Math.round`, el test seguía pasando). Se adoptó la variante con centavos reales (`100.33 * 2 * 0.85 = 170.56`) en la integración final de `web/src/carrito/calcularTotal.ts`.
- **Cómo lo verificamos:** Ejecución de `npm run typecheck` y `npm test` en `web/` (`3/3` tests en verde).

## 2026-12-01 · Validación de API sin dependencias externas (M2)
- **Quién:** KevinP-T
- **Herramienta:** Antigravity (con skill `.agents/skills/nuevo-endpoint/SKILL.md`)
- **Prompt (resumido):** Cadena de 4 pasos para diseñar modelo de datos, endpoints, estructura Express y validaciones de pedidos.
- **Qué propuso la IA:** Instalar `zod` para validar requests y soportar pedidos multi-cooperativa con base de datos externa desde el primer día.
- **Decisión:** 🔴 descartado (`zod` y multi-cooperativa) / 🟡 ajustado a validación manual en TypeScript puro
- **Por qué:** `AGENTS.md` restringe agregar dependencias no justificadas y el MVP necesitaba reglas simples y predecibles (un pedido por cooperativa).
- **Cómo lo verificamos:** Revisión cruzada de `docs/api-pedidos.md` y posterior implementación en `api/src/validators/pedidos.validator.ts` validada con tests `400`.

## 2026-12-02 · Middleware de errores y SQL parametrizado en `GET /productos` (M3)
- **Quién:** KevinP-T
- **Herramienta:** Antigravity
- **Prompt (resumido):** Implementar `GET /productos?cooperativaId=...&pagina=...` con SQL parametrizado y componente `Catalogo` en React + Redux.
- **Qué propuso la IA:** En `error-handler.middleware.ts`, la primera versión leyó `err.mensaje` en lugar de `err.message` sobre `AppError`; además usó `$1, $2, $3` sobre un mock de `pg`.
- **Decisión:** 🟡 ajustado (`err.message`) y 🟢 aceptado SQL parametrizado
- **Por qué:** Al correr los tests de Supertest, `error.mensaje` llegaba `undefined`. Corregir a `err.message` devolvió la respuesta `{ error: { codigo, mensaje } }` esperada. Además se validaron los tests rompiendo a propósito la validación de `pagina=0` y `"Sin stock"` en `TarjetaProducto`.
- **Cómo lo verificamos:** `npm run typecheck` y `npm test` (`5/5` en `api/`, `4/4` en `web/`) más prueba intencional de fallo en rojo.

## 2026-12-02 · Control de acceso A01 (IDOR) en `GET /pedidos/:id` (M4)
- **Quién:** KevinP-T
- **Herramienta:** Antigravity
- **Prompt (resumido):** Revisar endpoints contra OWASP Top 10:2025 empezando por control de acceso y escribir un test que falle antes del fix.
- **Qué propuso la IA:** `GET /pedidos/:id` devolvía cualquier pedido por ID sin validar identidad, exponiendo `compradorEmail` y montos a terceros.
- **Decisión:** 🟢 aceptado el diagnóstico y agregado control de acceso (`401` / `403`)
- **Por qué:** Se escribió primero el test negativo en `api/src/routes/pedidos.routes.test.ts` (falló devolviendo `200` en lugar de `401`/`403`) y luego se validó `x-usuario-email` / `x-cooperativa-id` en `obtenerPedidoPorId`.
- **Cómo lo verificamos:** Ejecución de Supertest antes (rojo) y después del fix (`17/17` en verde) y `npm audit --omit=dev` (`0` vulnerabilidades).

## 2026-12-02 · Verificación del README en copia limpia y CI en GitHub Actions (M5)
- **Quién:** KevinP-T
- **Herramienta:** Antigravity (con `.agents/commands/describir-pr.md`)
- **Prompt (resumido):** Generar `README.md`, `docs/openapi.yaml`, `CHANGELOG.md` y `.github/workflows/ci.yml` verificando en copia limpia.
- **Qué propuso la IA:** El primer `README.md` incluía `npm ci` en la raíz del repositorio antes de entrar a `api/` y `web/`.
- **Decisión:** 🟡 ajustado tras probar en clon limpio
- **Por qué:** Al clonar el repo en una carpeta vacía y seguir el README al pie de la letra, `npm ci` en la raíz falló con `EUSAGE` porque no existe `package-lock.json` raíz. Se corrigió el README y se probó el workflow en PR #1 en rojo (`46993661177`) y en verde (`46993789262`).
- **Cómo lo verificamos:** Clon limpio en carpeta temporal con `npm ci` + `npm run check` en verde y corridas reales de GitHub Actions.

## 2026-12-04 · Unificación con SQLite (`node:sqlite`), RF1, RF4 y RF5 para entrega MVP
- **Quién:** KevinP-T
- **Herramienta:** Antigravity
- **Prompt (resumido):** Completar RF1 (login simple), RF2 (ABM productos), RF4 (`recibido → preparado → entregado`) y RF5 (panel de ventas SQL) en `api/` y `web/` responsive.
- **Qué propuso la IA:** Instalar Vite 8 (`@vitejs/plugin-react` latest) en `web/` y unificar la persistencia con `node:sqlite` nativo de Node 24; además devolvió objetos de prototipo nulo desde SQLite y propuso estados M2 (`pendiente`/`confirmado`) en lugar de `recibido`/`preparado`/`entregado`.
- **Decisión:** 🔴 descartado Vite 8 (conflicto peer con `vitest@3.2.7`), 🟡 ajustado `normalizarFila` + estados RF4 (`recibido → preparado → entregado`), 🟢 aceptado `node:sqlite` + Vitest/Vite 7
- **Por qué:** `vitest@3.2.7` requiere Vite `<=7`, por lo que se fijó `vite@^7.3.0` y `@vitejs/plugin-react@^5.0.0`. Con `node:sqlite` se unificó el catálogo, los pedidos en transacción y las consultas `SUM`/`GROUP BY` de ventas sin dependencias nativas C++.
- **Cómo lo verificamos:** Suite de integración completa (`api/src/routes/mvp.integration.test.ts` + `web/src/carrito/CarritoPanel.test.tsx` + `web/src/cooperativa/GestionPedidos.test.tsx`), `vite build` y prueba en copia limpia.

## 2026-12-15 · Validación del flujo asistido por IA (issue #16)
- **Quién:** Equipo de Feria Andina
- **Herramienta:** GitHub Copilot
- **Solicitud (resumen):** Estandarizar el proceso desde una solicitud vinculada a una incidencia hasta la revisión y cierre, con aprobaciones humanas y evidencia verificable.
- **Qué validamos:** La descripción y los criterios de aceptación de la issue #16 se contrastaron con el diff real y la descripción de la PR #1. La PR #1 incorpora las skills existentes (`debug-error`, `nuevo-endpoint`, `refactor-seguro`), `/describir-pr` y el flujo de CI con lint, verificación de tipos y tests para `api/` y `web/`; esto confirma que el flujo nuevo debe enlazar y reutilizar esos recursos.
- **Resultado:** Se definieron instrucciones comunes en `AGENTS.md` y `.github/copilot-instructions.md`, una skill de flujo completo y ajustes a `/describir-pr` para describir pruebas ejecutadas y pendientes sin inventar evidencia.
- **Cómo lo verificamos:** Lectura de `gh issue view 16 --repo KevinP-T/ALKEMYTP1 --json number,title,body,comments,assignees,labels,state,url`, `gh pr view 1 --repo KevinP-T/ALKEMYTP1 --json number,title,body,files,commits,state,url` y `gh pr diff 1 --repo KevinP-T/ALKEMYTP1`; `npm run check` en `api/` (28 tests) y `web/` (21 tests), y `npm run build` en `web/`, todo en verde.
