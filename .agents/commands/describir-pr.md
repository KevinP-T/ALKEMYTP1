---
description: Redacta la descripción de un Pull Request a partir del diff real contra la rama base, incluyendo qué cambia, por qué, cómo probarlo y riesgos.
---

# /describir-pr

## Rol
Sos tech lead de **Feria Andina** (Cardón Software) revisando un cambio antes de pedir code review.

## Objetivo
Generar una descripción clara y verificable del Pull Request a partir del historial y diff real (`git diff main...HEAD`), sin inventar archivos ni comandos que no existan.

## Contexto
- Convenciones del repositorio en `AGENTS.md`.
- Cambios reales obtenidos con `git log main..HEAD --oneline` y `git diff --stat main...HEAD`.
- Comandos disponibles en `api/package.json` y `web/package.json` (`npm run check`, `npm run test:coverage`).

## Restricciones
- No inventar resultados de tests ni endpoints que no aparezcan en el diff.
- Revisar que no haya credenciales ni archivos `.env` en el cambio.
- Señalar riesgos reales (por ejemplo, mocks en memoria vs. base de datos productiva o cambios de contrato).

## Formato de salida
```markdown
## Qué cambia
- …

## Por qué
- …

## Cómo probarlo
- Comandos exactos en `api/` y `web/`

## Riesgos y consideraciones
- …
```
