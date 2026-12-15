# AGENTS.md — Feria Andina (Cardón Software)

Reglas transversales para colaboración humano–IA en este monorepo.

## 1. Estructura del monorepo

- El proyecto se divide en `api/` y `web/`.
- Cada paquete tiene su propio `AGENTS.md` con stack, comandos y convenciones locales.
- **Precedencia:** las reglas locales especializan cómo trabajar en su carpeta, pero no pueden anular ni relajar estas reglas globales.
- Respetar la arquitectura existente de cada paquete. No mover código ni pruebas para ajustarlos a una regla general.
- La API está organizada por capas; la web, por módulos de `src/`. Las pruebas permanecen en `api/tests/` y `web/tests/`.

## 2. Flujo obligatorio en GitHub

- **No trabajar directamente en `main`:** todo cambio del proyecto se realiza desde una issue y su rama correspondiente.
- **Precondición antes de analizar, proponer, documentar o implementar una tarea ligada a una issue:** la issue debe tener una persona asignada y una rama vinculada en la sección **Development**, con nombre `<tipo>/<num-issue>-<descripcion-corta>` en *kebab-case*.
- Si falta la asignación o la rama vinculada, no comenzar el trabajo. Primero presentar la propuesta; después de su aprobación, usar `gh` para asignar la issue y crear/vincular su rama desde GitHub.
- **Jerarquía de ramas y PRs:**
  - Issues padre: rama desde `main` y PR hacia `main`.
  - Sub-issues: rama desde la rama de su issue padre y PR hacia esa rama.
- **Preparación y revisión de PRs:** las skills `.agents/skills/describir-pr/SKILL.md` y `.agents/skills/revisar-pr/SKILL.md` se usan al preparar o revisar una PR; no son requisitos durante el desarrollo. Sus resultados son insumos: las personas deciden si aprueban, solicitan cambios o fusionan.
- **Commits:** antes de ejecutar cualquier `git commit`, leer y aplicar `.agents/skills/commits-granulares/SKILL.md`.
- Los commits, revisiones y pruebas se realizan localmente en la rama asignada.
- Hacer `git push` y abrir una PR únicamente al final de las iteraciones, cuando el usuario confirme explícitamente que está satisfecho.
- El agente nunca fusiona una PR. No usar `git push --force` ni reescribir historial remoto sin autorización explícita.

## 3. Modalidad obligatoria de pair programming

Las preguntas que no modifican el proyecto pueden responderse directamente. Toda petición que cambie código, documentación o gestión en GitHub sigue este proceso:

0. **Precondición de issue y rama:** antes de analizar, proponer o documentar una tarea de issue, confirmar que está asignada y que la rama correspondiente está vinculada en **Development**. Se exceptúan las solicitudes para crear o vincular esa misma issue.
1. **Solicitud (usuario):** pedir contexto suficiente. Si no aplica una skill existente, solicitar un prompt con **Rol, Objetivo, Contexto, Restricciones y Formato**.
2. **Propuesta (IA):** analizar en modo de solo lectura y presentar el plan, cambio o borrador antes de ejecutarlo.
3. **Validación de propuesta (usuario):** esperar que el usuario valide, ajuste o rechace. Si acepta, registrar la decisión y su justificación. Si pide ajustes, cerrar la iteración como `🟡 ajustado` con su motivo y añadir una entrada separada pendiente, sin decisión, para la nueva petición; luego presentar la propuesta revisada. Si rechaza, registrar el rechazo con su motivo y detener la implementación.
4. **Ejecución (IA):** tras la aprobación, completar con `gh` la asignación y vinculación de rama que falten, si aplica, y ejecutar los cambios localmente en la rama asignada.
5. **Revisión (usuario):** revisar los cambios locales o el artefacto. Si pide modificaciones, cerrar la iteración como ajustada, añadir una entrada pendiente para la nueva petición y volver al paso 2. Si rechaza, revertir únicamente los archivos de esa iteración, preservar la bitácora y el trabajo ajeno, y registrar el rechazo. Nunca reescribir historial publicado.
6. **Prueba/verificación (usuario):** el usuario prueba manualmente o verifica criterios y resultados. Si pide cambios, seguir el paso 5; si rechaza, revertir solo los archivos de esta iteración y registrar el rechazo; si valida, registrar la aceptación.
7. **Cierre/siguiente iteración (usuario):** después de validar, el usuario puede iniciar otra iteración o autorizar explícitamente el `git push` y la apertura de la PR para su posterior fusión manual.

### Bitácora obligatoria

Al cerrar una iteración, leer y aplicar `.agents/skills/bitacora-issue/SKILL.md`. Registrar decisiones por issue en `docs/bitacora-issues-<id>.md`, con el estado (`aceptado`, `ajustado` o `descartado`) y el motivo explícito del usuario, en un commit independiente.

Cuando el usuario pida un refinamiento, cerrar primero la iteración anterior como `🟡 ajustado`; luego añadir una entrada *append-only* para la nueva petición, sin decisión ni motivo, antes de presentar la propuesta. Después de recibir la decisión sobre esa propuesta, añadir una entrada de decisión separada, sin editar la petición pendiente ni los registros anteriores. Si la justificación no está clara, preguntarla antes de registrar la decisión.

## 4. Convenciones técnicas generales

- TypeScript en modo `strict`; respetar la organización actual de API y web indicada en sus archivos locales.
- Mantener nombres `camelCase` para funciones y variables, `PascalCase` para tipos e interfaces, funciones simples cuando sea posible y mensajes de error claros en español.
- No agregar dependencias sin justificación y autorización explícita.
- No usar `any`, `@ts-ignore` ni `@ts-expect-error`.
- No incluir credenciales, tokens ni archivos `.env`.
- Ejecutar los comandos de verificación definidos por el paquete afectado y no afirmar resultados que no se hayan observado.
