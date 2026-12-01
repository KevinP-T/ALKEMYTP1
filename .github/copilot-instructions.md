# Instrucciones para GitHub Copilot — Feria Andina

Estas reglas complementan a `AGENTS.md` y mantienen exactamente los mismos criterios para todo el proyecto.

## Stack y estructura
- Monorepo con carpetas `web/` (frontend TypeScript + Vitest) y `api/` (backend Node.js + TypeScript).
- TypeScript configurado con `"strict": true`.

## Comandos habituales (en `web/`)
- `npm test` para ejecutar la suite de Vitest (`vitest run`).
- `npm run typecheck` para validar tipos con `tsc --noEmit`.

## Convenciones de código y pruebas
- Ubicar código por dominio dentro de `src/` y los tests al lado con extensión `.test.ts`.
- Tipar explícitamente parámetros y valores de retorno en funciones exportadas; evitar `any`.
- Mantener funciones simples y puras cuando sea posible, validando entradas inválidas con errores claros en español.
- Respetar commits pequeños y enfocados.

## Restricciones
- No agregar dependencias externas salvo que se soliciten explícitamente.
- Nunca exponer credenciales, claves ni archivos `.env` en el código o commits.
- Verificar siempre con `npm test` y `npm run typecheck` antes de cerrar un cambio.
