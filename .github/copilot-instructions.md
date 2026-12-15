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
- Ubicar código por dominio dentro de `src/` y los tests al lado con extensión `.test.ts`.
- Tipar explícitamente parámetros y valores de retorno en funciones exportadas; evitar `any`.
- Mantener funciones simples y puras cuando sea posible, validando entradas inválidas con errores claros en español.
- Respetar commits pequeños y enfocados.

## Restricciones
- No agregar dependencias externas salvo que se soliciten explícitamente.
- Nunca exponer credenciales, claves ni archivos `.env` en el código o commits.
- Verificar siempre con `npm test` y `npm run typecheck` antes de cerrar un cambio.

## Flujo asistido por IA
Seguir el procedimiento detallado en `AGENTS.md` y `.agents/skills/flujo-cambio/SKILL.md`:
- Antes de editar, analizar la solicitud vinculada y proponer alcance, archivos, verificaciones y riesgos; esperar la aprobación explícita del plan.
- Implementar solo el alcance aprobado, con cambios y commits acotados, sin dependencias nuevas no autorizadas.
- Mantener `docs/bitacora.md` acumulativa y registrar solo decisiones relevantes y resultados comprobables.
- Revisar el diff contra la rama base acordada y diferenciar con claridad verificaciones ejecutadas, pendientes y fallidas; no inventar evidencia.
- Publicar o abrir una PR solo con autorización explícita. Usar la rama base solicitada; no aprobar ni fusionar PRs.
