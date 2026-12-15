# AGENTS.md — API

Estas reglas aplican a `api/` y especializan el `AGENTS.md` de la raíz. No pueden anular ni relajar sus reglas globales.

## Stack y estructura
- Node.js 24, TypeScript estricto, módulos ESM, Express 5 y Vitest con Supertest.
- Conservar la estructura actual: `src/server.ts`, `src/app.ts` y módulos en `src/routes/`, `src/controllers/`, `src/services/`, `src/repositories/`, `src/validators/`, `src/middlewares/`, `src/errors/`, `src/types/` y `src/db/`.
- Mantener las responsabilidades actuales por capa: rutas para registrar endpoints, controladores para HTTP, servicios para reglas de negocio, repositorios para persistencia y validadores para entradas.
- Las pruebas viven en `tests/`, no junto a los módulos de `src/`. No reorganizar la arquitectura para ajustarla a reglas genéricas.
- Consultar `../docs/api-pedidos.md` para los contratos de la API cuando aplique.

## Comandos
Ejecutar desde `api/`:
- `npm ci`: instalar las dependencias fijadas por el lockfile.
- `npm run lint`: revisar `src/` y `tests/`.
- `npm run typecheck`: validar tipos.
- `npm test`: ejecutar las pruebas.
- `npm run check`: ejecutar lint, tipos y pruebas.
- `npm run test:coverage`: medir cobertura cuando sea pertinente.

CI ejecuta `npm ci`, `npm run lint`, `npm run typecheck` y `npm test` en este paquete.

## Restricciones
- No agregar dependencias sin autorización explícita.
- Mantener validaciones y contratos de error existentes; no mover lógica de negocio a rutas o controladores.
- No usar `any`, desactivar verificaciones de TypeScript ni incluir secretos o archivos `.env`.
- Para decisiones de una issue, seguir `.agents/skills/bitacora-issue/SKILL.md` desde la raíz y registrar en `../docs/bitacora-issues-<id>.md`.
