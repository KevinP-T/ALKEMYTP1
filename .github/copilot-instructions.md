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

## Flujo de trabajo
`AGENTS.md` es la fuente de verdad para el flujo obligatorio de issues, ramas, pair programming, bitácora, commits y PRs. Leerlo junto con el `AGENTS.md` local de `api/` o `web/` antes de trabajar en ese paquete; las instrucciones locales no reemplazan las reglas globales.
