# AGENTS.md — Web

Estas reglas aplican a `web/` y especializan el `AGENTS.md` de la raíz. No pueden anular ni relajar sus reglas globales.

## Stack y estructura
- React, TypeScript estricto, Vite, Redux Toolkit, React Router y CSS Modules.
- Conservar la organización actual por módulos en `src/`, como `auth/`, `catalogo/`, `carrito/`, `cooperativa/`, `pedidos/` y `store/`; el código compartido de API está en `src/api/`.
- Las pruebas viven en `web/tests/` y usan Vitest, Testing Library y jsdom. Los escenarios están organizados por requisito; los helpers compartidos están en `tests/helpers/`.
- No trasladar las pruebas junto a `src/` ni reestructurar módulos para ajustarlos a una regla genérica.

## Comandos
Ejecutar desde `web/`:
- `npm ci`: instalar las dependencias fijadas por el lockfile.
- `npm run lint`: revisar `src/` y `tests/`.
- `npm run typecheck`: validar tipos.
- `npm test`: ejecutar las pruebas.
- `npm run check`: ejecutar lint, tipos y pruebas.
- `npm run build`: validar tipos y generar la compilación, como en CI.

CI ejecuta `npm ci`, `npm run lint`, `npm run typecheck`, `npm run build` y `npm test` en este paquete.

## Restricciones
- No agregar dependencias sin autorización explícita.
- Mantener accesibilidad y los contratos visibles existentes; evitar cambios no solicitados al comportamiento de la interfaz.
- No usar `any`, desactivar verificaciones de TypeScript ni incluir secretos o archivos `.env`.
- Para decisiones de una issue, seguir `.agents/skills/bitacora-issue/SKILL.md` desde la raíz y registrar en `../docs/bitacora-issues-<id>.md`.
