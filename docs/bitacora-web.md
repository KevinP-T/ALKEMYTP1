# Bitácora de IA — Web

Registro acumulativo de decisiones y verificaciones que corresponden al paquete `web/`. Las decisiones de API se documentan en `docs/bitacora-api.md`.

## 2026-12-15 · Instrucciones locales y flujo asistido (issue #16)
- **Alcance:** Alinear las reglas del flujo común con la organización actual de web, sin exigir que sus pruebas vivan junto al código fuente.
- **Ajuste:** Se incorporó `web/AGENTS.md` con los módulos actuales de `web/src/` y las pruebas en `web/tests/`. El registro de web queda separado del historial general.
- **CI:** Se conservaron los pasos existentes y se habilitó su ejecución en `desarrollo`, destino de esta PR.
- **Validación del flujo:** Se contrastó la issue #16 y el diff real de la PR #1, junto con los comandos reales de CI del paquete.
- **Verificación:** `npm run check` en `web/`: lint, tipos y 21 pruebas pasaron; `npm run build` también pasó.
