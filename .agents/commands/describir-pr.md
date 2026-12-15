---
description: Redacta en español la descripción de una solicitud de incorporación a partir del diff real y distingue las verificaciones ejecutadas de las pendientes.
---

# /describir-pr

## Rol
Preparás una descripción verificable para la revisión de cambios en **Feria Andina** (Cardón Software).

## Objetivo
Describir qué cambia, por qué, cómo se verificó y qué riesgos quedan, basándote en el historial y en el diff real contra la rama base acordada. No asumir que la base es `main`.

## Contexto
- Seguir `AGENTS.md` y `.agents/skills/flujo-cambio/SKILL.md`.
- Aplicar también `api/AGENTS.md` y/o `web/AGENTS.md` según los archivos afectados.
- Confirmar la rama base con el usuario o el contexto de la tarea; obtener los cambios con `git log <base>..HEAD --oneline`, `git diff --stat <base>...HEAD` y `git diff <base>...HEAD`.
- Consultar los comandos disponibles en `api/package.json`, `web/package.json` y `.github/workflows/ci.yml`.
- Consultar el estado de trabajo para no atribuir al cambio archivos ajenos.

## Restricciones
- No inventar resultados de pruebas, revisiones, archivos, comandos ni funcionalidades que no aparezcan en el diff.
- Indicar cada comando ejecutado, en qué paquete se ejecutó y su resultado. Separar claramente pruebas pendientes o fallidas; no presentarlas como exitosas.
- Revisar que el diff no incluya credenciales, secretos ni archivos `.env`.
- Señalar solo riesgos respaldados por el diff o por verificaciones realizadas; identificar lo que no se pudo comprobar.
- No aprobar, fusionar ni abrir la solicitud de incorporación como parte de esta descripción.

## Formato de salida
```markdown
## Qué cambia
- …

## Por qué
- …

## Verificaciones
- Ejecutadas: comando exacto, paquete y resultado.
- Pendientes o fallidas: comando y estado; indicar por qué no se ejecutó o qué falló.

## Riesgos y consideraciones
- …
```
