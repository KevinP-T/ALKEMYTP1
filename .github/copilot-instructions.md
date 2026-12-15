# Instrucciones para GitHub Copilot — Feria Andina

Estas reglas complementan a `AGENTS.md` y mantienen exactamente los mismos criterios para todo el proyecto.

## Stack y estructura
- Monorepo con carpetas `web/` (frontend TypeScript + Vitest) y `api/` (backend Node.js + TypeScript).
- TypeScript configurado con `"strict": true`.

## Comandos habituales
- Ejecutar dentro de `api/` o `web/`, según el área modificada.
- `npm run check` corre lint, verificación de tipos y tests en ambos paquetes.
- En `web/`, ejecutar también `npm run build`, tal como hace CI.
- En `api/`, `npm run test:coverage` permite revisar cobertura cuando sea pertinente.

## Convenciones de código y pruebas
- Seguir la organización vigente de cada paquete y sus instrucciones: `api/AGENTS.md` y `web/AGENTS.md`.
- Mantener las pruebas en `api/tests/` y `web/tests/`; no trasladarlas junto al código fuente.
- Usar `.test.ts` en pruebas de API y `.test.tsx` cuando las pruebas de web rendericen componentes.
- Tipar explícitamente parámetros y valores de retorno en funciones exportadas; evitar `any`.
- Mantener funciones simples y puras cuando sea posible, validando entradas inválidas con errores claros en español.
- Respetar commits pequeños y enfocados.

## Restricciones
- No agregar dependencias externas salvo que se soliciten explícitamente.
- Nunca exponer credenciales, claves ni archivos `.env` en el código o commits.
- Verificar siempre con `npm test` y `npm run typecheck` antes de cerrar un cambio.
- Registrar cada decisión en la bitácora del área afectada (`docs/bitacora-api.md` o `docs/bitacora-web.md`); conservar el historial previo de `docs/bitacora.md`.

## Flujo asistido por IA
Seguir el procedimiento detallado en `AGENTS.md` y `.agents/skills/flujo-cambio/SKILL.md`:
- Antes de editar, analizar la solicitud vinculada y proponer alcance, archivos, verificaciones y riesgos; esperar la aprobación explícita del plan.
- Aplicar las instrucciones locales de `api/AGENTS.md` o `web/AGENTS.md`; implementar solo el alcance aprobado, sin reubicar código ni tests ni agregar dependencias no autorizadas.
- Mantener bitácoras separadas por paquete y registrar solo decisiones relevantes y resultados comprobables.
- Revisar el diff contra la rama base acordada y diferenciar con claridad verificaciones ejecutadas, pendientes y fallidas; no inventar evidencia.
- Publicar o abrir una PR solo con autorización explícita. Usar la rama base solicitada; no aprobar ni fusionar PRs.
