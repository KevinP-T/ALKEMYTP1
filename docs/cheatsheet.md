# Cheatsheet del equipo · Feria Andina (Cardón Software)

Guía rápida de 1 página para cualquier integrante que se sume al repositorio.

## 1. Los 5 prompts / skills que más usamos
1. **`nuevo-endpoint`** (`.agents/skills/nuevo-endpoint/SKILL.md`): crear rutas en `api/src/` respetando `docs/openapi.yaml`, validación manual sin `zod` y formato `{ error: { codigo, mensaje } }`.
2. **`debug-error`** (`.agents/skills/debug-error/SKILL.md`): diagnosticar causa raíz a partir de stack trace o test fallido en Vitest y agregar test de regresión mínimo.
3. **`refactor-seguro`** (`.agents/skills/refactor-seguro/SKILL.md`): extraer helpers puros (como `redondearMoneda` y `procesarItemPedido`) manteniendo tests y contratos intactos.
4. **`/describir-pr`** (`.agents/commands/describir-pr.md`): redactar descripción de PR desde `git diff main...HEAD` con qué cambia, por qué, cómo probarlo y riesgos.
5. **Comparación OpenAPI vs. código:** *"Compará `docs/openapi.yaml` con las rutas de `api/src/routes/` y listá cada diferencia sin cambiar nada todavía."*

## 2. Comandos del proyecto
- **Backend (`cd api`):**
  - `npm ci` → instala dependencias exactas del lockfile.
  - `npm run dev` → levanta Express + SQLite en `http://localhost:3000`.
  - `npm run check` → ejecuta `eslint src`, `tsc --noEmit` y `vitest run`.
  - `npm run test:coverage` → reporte de cobertura con `@vitest/coverage-v8`.
- **Frontend (`cd web`):**
  - `npm ci` → instala dependencias exactas.
  - `npm run dev` → levanta Vite en `http://localhost:5173` (con proxy hacia `:3000`).
  - `npm run check` → ejecuta `eslint src`, `tsc --noEmit` y `vitest run` (Testing Library).
  - `npm run build` → compila la app de producción en `web/dist/`.

## 3. Reglas clave del `AGENTS.md`
- TypeScript `strict` (`noUncheckedIndexedAccess: true`): **prohibido usar `any`**, `@ts-ignore` o `@ts-expect-error`.
- **SQL parametrizado siempre** (`?` o `$1, $2`): prohibido concatenar variables en queries y prohibido `SELECT *`.
- **Sin dependencias nuevas** sin justificación (validación manual en TS puro, sin `zod`).
- **Aislamiento por cooperativa:** cada cooperativa solo ve y modifica sus productos, pedidos y ventas (`401`/`403`).
- Nunca subir `.env`, archivos `.db` ni credenciales; verificar con `npm run check` antes de cada commit.

## 4. Errores típicos de la IA en este proyecto (y cómo detectarlos)
- **Tests "verdes" que no prueban la regla:** ej. usar valores redondos (`10 * 2 * 0.85 = 17`) que pasan sin redondeo. *Detección:* romper la regla a propósito y confirmar que el test falle.
- **Inconsistencias entre diseño y código:** ej. estados `pendiente/confirmado` de M2 vs `recibido/preparado/entregado` de RF4, o `err.mensaje` en vez de `err.message`. *Detección:* correr `npm run typecheck` y comparar `docs/openapi.yaml` contra `api/src/routes/`.
- **Incompatibilidades de versiones y comandos inventados:** ej. sugerir `vite@8` con `vitest@3` o `npm ci` en la raíz del monorepo. *Detección:* clonar en una carpeta vacía y seguir el `README.md` de cero.

## 5. Cuándo NO conviene usar la IA
- Para decidir el alcance del MVP, permisos de negocio o criterios de aceptación (los define el equipo).
- Para "arreglar" un CI en rojo ocultando tests o agregando `|| true` / `any`.
- Para hacer *merge* a `main` o publicar versiones SemVer sin revisión humana del diff.
