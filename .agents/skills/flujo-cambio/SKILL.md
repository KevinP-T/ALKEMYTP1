---
name: flujo-cambio
description: Guía el trabajo asistido por IA desde una solicitud vinculada a una incidencia hasta la revisión y cierre, con aprobación humana antes de editar y publicar.
---

# Flujo de cambio

## Objetivo
Aplicar un proceso común, verificable y bajo control humano para los cambios de Feria Andina. Las reglas generales están en `AGENTS.md` y `.github/copilot-instructions.md`; esta guía explica cómo llevarlas a cabo.

## Etapas

1. **Entender la solicitud**
   - Identificar la incidencia o solicitud relacionada y leer su descripción, comentarios y artefactos pertinentes.
   - Inspeccionar `AGENTS.md` y las instrucciones locales pertinentes (`api/AGENTS.md` o `web/AGENTS.md`) antes de explorar el código.
   - Respetar la estructura actual de cada paquete; no mover archivos para hacer cumplir una regla global. Consultar los scripts reales en los `package.json` y `.github/workflows/ci.yml`.
   - Confirmar la rama de trabajo y la rama base de la futura PR. Usar `feature/*` o `feat/*` desde `main` al crear una rama cuando corresponda; respetar la base explícitamente solicitada y no inferir que toda PR apunta a `main`.

2. **Analizar y pedir aprobación**
   - Resumir el problema, el alcance incluido y excluido, los archivos previstos, las verificaciones y los riesgos.
   - Presentar un plan concreto antes de modificar archivos y esperar que el usuario lo apruebe.
   - Si hay una decisión relevante sin resolver, preguntar antes de editar; no tomar el silencio como aprobación.

3. **Implementar lo aprobado**
   - Cambiar solo lo aprobado y mantener el diff enfocado.
   - Reutilizar la guía pertinente: `debug-error` para errores, `nuevo-endpoint` para nuevas rutas HTTP y `refactor-seguro` para refactors que preservan comportamiento.
   - No añadir dependencias sin autorización. Mantener commits pequeños, coherentes y con mensajes Conventional Commits.

4. **Registrar decisiones**
   - Registrar las decisiones y verificaciones de API en `docs/bitacora-api.md` y las de web en `docs/bitacora-web.md`.
   - Si el cambio toca ambos paquetes, separar los resultados por área y no copiar la misma entrada completa en ambas bitácoras.
   - Conservar `docs/bitacora.md` y sus entradas como historial existente; no usarla como registro único de todo el proyecto ni convertir las nuevas bitácoras en registros de cada interacción.
   - Omitir información sensible y decisiones que el usuario haya indicado que no deben registrarse.

5. **Verificar y revisar**
   - Seguir los comandos de `api/AGENTS.md` o `web/AGENTS.md`. En ambos paquetes `npm run check` ejecuta lint, verificación de tipos y tests; en `web/`, CI también ejecuta `npm run build`.
   - Revisar la PR en modo solo lectura: inspeccionar el diff completo contra la rama base acordada y comprobar cambios, pruebas, secretos y riesgos sin modificar el código revisado. Respaldar cada hallazgo con evidencia concreta.
   - Si la naturaleza o el riesgo del cambio lo amerita, hacer además una revisión de seguridad.
   - Informar resultados reales y separar las comprobaciones ejecutadas y exitosas de las fallidas o pendientes. No inventar pruebas, hallazgos ni resultados.

6. **Describir y cerrar**
   - Usar `/describir-pr` para redactar la descripción a partir del diff y del estado real de las verificaciones.
   - No publicar cambios ni abrir una PR sin autorización explícita del usuario; respetar la base solicitada. El usuario conserva el control de la aprobación y fusión: el agente no aprueba ni fusiona la PR.
