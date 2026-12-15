# Bitácora de IA — API

Registro acumulativo de decisiones y verificaciones que corresponden al paquete `api/`. Las decisiones de web se documentan en `docs/bitacora-web.md`.

## 2026-12-15 · Instrucciones locales y flujo asistido (issue #16)
- **Alcance:** Alinear las reglas del flujo común con la arquitectura real de API, sin exigir que sus pruebas vivan junto al código fuente.
- **Ajuste:** Se incorporó `api/AGENTS.md` con las capas existentes y las pruebas ubicadas en `api/tests/`. El registro de API queda separado del historial general.
- **CI:** Se conservaron los pasos existentes y se habilitó su ejecución en `desarrollo`, destino de esta PR.
- **Validación del flujo:** Se contrastó la issue #16 y el diff real de la PR #1, que contiene implementación y pruebas de API, junto con el flujo de CI del paquete.
- **Verificación:** `npm run check` en `api/`: lint y tipos pasaron; 28 pruebas pasaron.
