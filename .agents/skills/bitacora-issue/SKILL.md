---
name: bitacora-issue
description: >-
  Registra automáticamente cada iteración del flujo pair programming en
  docs/bitacora-issues-<id>.md. Usar de forma obligatoria al validar, ajustar o
  rechazar una propuesta, cambio o entrega en los pasos 3, 5, 6 y 7 de AGENTS.md.
---

# Bitácora de iteraciones por issue

## 1. Precondiciones y resolución de metadatos

1. **Verificar rama activa:** ejecutar `git branch --show-current`.
   - Prohibido operar en `main`.
   - Extraer `<id>` desde el patrón `<tipo>/<id>-<descripcion>`.
   - Si la rama no cumple el patrón, verificar la issue vinculada vía `gh` o consultar al usuario antes de escribir.
2. **Archivo destino:** `docs/bitacora-issues-<id>.md` (autónomo por cada issue o sub-issue).
   - Si no existe, crear `docs/` y el archivo con el encabezado `# Bitácora · Issue #<id>`.
3. **Detectar campos automáticos:**
   - `Quién`: ejecutar `git config user.name` (respaldo: `gh api user --jq .login`).
   - `Herramienta`: indicar el entorno activo (`Copilot`, `Cursor` o `Antigravity`).

## 2. Máquina de estados y reglas de cierre

Registrar las decisiones únicamente al recibir la respuesta del usuario (pasos 3, 5, 6 o 7 de `AGENTS.md`). Cuando el usuario pida un refinamiento, primero cerrar la iteración anterior como `🟡 ajustado` y después añadir una entrada separada para la nueva petición, sin decisión, antes de presentar la propuesta. Esta entrada pendiente registra una solicitud explícita; no es una decisión ni se modifica después.

- **`🟢 aceptado`:** el usuario valida la propuesta o los cambios, cierra la iteración o inicia una nueva petición independiente. Registrar solo después de recibir su justificación explícita.
- **`🟡 ajustado`:** el usuario acepta parcialmente los cambios o propuesta, pero solicita refinarlos. Cerrar la iteración actual como `🟡 ajustado` **antes** de proponer o ejecutar el ajuste; después registrar la petición de refinamiento en una entrada pendiente sin decisión.
- **`🔴 descartado`:** el usuario rechaza por completo la propuesta o los cambios realizados.

### Regla de bloqueo por falta de justificación

- En todos los estados (`🟢 aceptado`, `🟡 ajustado` y `🔴 descartado`), el campo `Por qué` debe contener la justificación explícita del usuario.
- Si el usuario valida, rechaza o solicita ajustes sin justificar, o su motivo no es claro, **detener el cierre del registro** y preguntarle el porqué antes de escribir la bitácora y continuar. Prohibido inferir o inventar el motivo.

## 3. Escritura escalable (`O(1)` append-only)

1. No leer el archivo completo para agregar un registro.
2. Verificar solo si el archivo existe; si se necesita contexto inmediato anterior, leer únicamente las últimas 15 líneas.
3. Añadir siempre la nueva entrada al final del archivo (`append`), conservando intactos los registros previos.
4. Mantener `Prompt`, `Qué propuso la IA` y `Por qué` en 1–3 líneas concretas (sin pegar bloques de código ni logs).

## 4. Política de commits y reversiones

1. **Commits independientes:** commitear cada actualización de `docs/bitacora-issues-<id>.md` en su propio commit (`docs(bitacora): registrar iteración #<id>`), separado de los commits funcionales.
2. **Orden estricto ante `🔴 descartado` con cambios en código:**
   - Primero revertir únicamente los archivos afectados por el cambio rechazado (sin tocar ni revertir `docs/bitacora-issues-<id>.md`).
   - Después escribir el registro `🔴 descartado` en `docs/bitacora-issues-<id>.md` y crear su commit independiente.

## 5. Plantillas obligatorias

Para una decisión del usuario, usar exactamente esta estructura dejando en cada campo solo el valor aplicable a la iteración:

```markdown
## YYYY-MM-DD · <título corto de la iteración> (#<id>)
- Quién: <nombre>
- Herramienta: <Copilot | Cursor | Antigravity>
- Prompt (resumido o link a la skill): <resumen de la petición o link a skill>
- Qué propuso la IA: <resumen breve de la propuesta o cambio>
- Decisión: <🟢 aceptado | 🟡 ajustado | 🔴 descartado>
- Por qué: <justificación explícita confirmada por el usuario>
- Cómo lo verificamos: <test | review | prueba manual | n/a>
```

Para registrar una nueva petición de refinamiento después de cerrar la iteración anterior como `🟡 ajustado`, añadir esta entrada antes de presentar la propuesta. No incluir campos `Decisión` ni `Por qué`, porque todavía no existe una decisión que cerrar:

```markdown
## YYYY-MM-DD · Petición pendiente: <título corto> (#<id>)
- Quién: <nombre>
- Herramienta: <Copilot | Cursor | Antigravity>
- Prompt (resumido o link a la skill): <resumen de la nueva petición>
- Qué propuso la IA: Pendiente de propuesta.
```

Cuando el usuario responda a la propuesta, añadir una entrada de decisión independiente con su estado y justificación explícita. No editar la entrada pendiente ni los registros anteriores.
