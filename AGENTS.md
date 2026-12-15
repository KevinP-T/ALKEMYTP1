# AGENTS.md — Feria Andina (Cardón Software)

Guía común para cualquier asistente de IA que trabaje en este repositorio.

## Estructura y stack
- `web/`: Frontend en TypeScript (ESM), tests con **Vitest**.
- `api/`: Backend en Node.js + TypeScript (ESM).
- Lenguaje: TypeScript en modo `strict`.

## Comandos
Ejecutar desde `api/` o `web/`, según el área modificada:
- Instalar dependencias según el lockfile: `npm ci`
- Verificar lint, tipos y tests: `npm run check`
- En `web/`, validar también la compilación con `npm run build`, como en CI.
- En `api/`, `npm run test:coverage` está disponible para revisar cobertura cuando sea pertinente.

## Convenciones
- Respetar la arquitectura y ubicación actuales de cada paquete, detalladas en `api/AGENTS.md` y `web/AGENTS.md`; no mover código ni tests para ajustarlos a una regla general.
- Las pruebas de API viven en `api/tests/` y las de web en `web/tests/`; usar los sufijos y formatos ya existentes (`.test.ts` y `.test.tsx`).
- Nombres en `camelCase` para funciones y variables, `PascalCase` para tipos e interfaces.
- Funciones puras, tipado explícito en parámetros y retornos públicos, y mensajes de error claros en español.
- Commits chicos y descriptivos (ej. `feat(carrito): agrega calcularTotal y tests`).

## Lo que la IA NO debe hacer
- No inventar librerías ni instalar dependencias nuevas sin justificación ni pedido explícito.
- No usar `any` ni desactivar reglas de TypeScript (`@ts-ignore`, `@ts-expect-error`).
- No incluir secretos, tokens ni archivos `.env` en el repositorio.
- No modificar archivos fuera del alcance pedido ni romper convenciones existentes.
- No dar por terminada una tarea sin correr `npm test` y `npm run typecheck`.
- Registrar resultados en la bitácora del paquete afectado: `docs/bitacora-api.md` o `docs/bitacora-web.md`. Si se modifican ambos, registrar en cada una solo lo que corresponda a ese paquete; conservar `docs/bitacora.md` como historial existente.

## Flujo de trabajo asistido por IA
1. **Solicitud y contexto:** identificar la incidencia o solicitud vinculada, leer su descripción y comentarios, revisar los archivos y convenciones pertinentes y confirmar la rama de trabajo y la rama base solicitada. Crear ramas `feature/*` o `feat/*` desde `main` cuando corresponda; no cambiar una rama o base ya definida sin autorización.
2. **Análisis y aprobación:** antes de editar, explicar el alcance, los archivos previstos, las verificaciones y los riesgos. Esperar la aprobación explícita del usuario al plan; una solicitud de resultado no sustituye la aprobación del plan.
3. **Implementación acotada:** trabajar solo dentro del alcance aprobado, mantener cambios pequeños y reutilizar las skills existentes (`debug-error`, `nuevo-endpoint`, `refactor-seguro`) cuando apliquen. Separar cambios independientes en commits pequeños con mensajes Conventional Commits; no agregar dependencias sin autorización.
4. **Registro:** agregar decisiones técnicas relevantes y resultados de validación a la bitácora específica del paquete (`docs/bitacora-api.md` o `docs/bitacora-web.md`). Si el cambio afecta ambos paquetes, separar los resultados por área y no duplicar entradas completas. La bitácora correspondiente es acumulativa: agregar entradas al final sin reescribir ni borrar las anteriores; conservar `docs/bitacora.md` como historial existente.
5. **Verificación y revisión:** consultar los scripts reales en `api/package.json`, `web/package.json` y `.github/workflows/ci.yml`; informar por separado qué verificaciones se ejecutaron, cuáles pasaron, fallaron o quedaron pendientes. Revisar la PR en modo solo lectura, contra la rama base acordada; respaldar cada hallazgo con evidencia concreta y no inventar defectos. Hacer revisión de seguridad cuando el alcance o el riesgo del cambio lo justifique.
6. **Publicación y cierre:** describir en la PR el alcance, pruebas ejecutadas y pendientes y riesgos observables. No publicar cambios ni abrir una PR sin autorización explícita; no aprobar ni fusionar PRs. La rama base debe ser la solicitada, no asumir que es `main`.

La skill `.agents/skills/flujo-cambio/SKILL.md` detalla este procedimiento. `.github/copilot-instructions.md` debe mantener las mismas aprobaciones y límites.
