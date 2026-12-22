---
name: describir-pr
description: >-
  Prepara o actualiza descripciones de pull requests con cambios, motivación,
  pruebas y riesgos basados en evidencia. Usar al preparar o revisar el texto
  de un PR, no como requisito durante el desarrollo.
---

# Describir pull requests

## Objetivo

Redactar una descripción clara y verificable del pull request, basada en el diff,
el contexto del issue y las comprobaciones realmente realizadas.

## Procedimiento

1. Identificar el PR, su rama base, su rama origen y el issue relacionado, si existe.
2. Leer el diff completo y consultar el contexto necesario para explicar el cambio.
   Revisar también el texto actual y las plantillas del repositorio cuando se vaya
   a actualizar una descripción.
3. Resumir qué cambió y por qué, distinguiendo hechos del diff de contexto
   confirmado. No inferir motivaciones ni alcance que no estén respaldados.
4. Documentar cómo probarlo usando solo comandos confirmados en el repositorio o
   proporcionados por el usuario. Separar claramente:
   - **Ejecutadas:** comando exacto y resultado observado.
   - **Pendientes/no ejecutadas:** comandos conocidos que aún deben ejecutarse,
     o indicar que no se ejecutaron pruebas cuando no se ejecutó ninguna.
5. Incluir riesgos concretos que se desprendan del cambio, su impacto y mitigación
   cuando exista evidencia. No presentar posibilidades hipotéticas como riesgos
   confirmados ni inventar mitigaciones.
6. Si se solicita actualizar el PR, comprobar que siga abierto antes de escribir.
   Conservar las secciones, comentarios, checklists y contenido existente que no
   contradigan el cambio; no publicar, aprobar ni fusionar el PR.

## Formato sugerido

```markdown
## Cambios
- <Qué cambió, con alcance verificable>

## Motivo
- <Por qué se realiza, con contexto confirmado>

## Pruebas
- Ejecutadas: <comando exacto y resultado observado, o "No se ejecutaron pruebas">
- Pendientes: <comando confirmado y por ejecutar, o "Ninguna">

## Riesgos
- <Riesgo concreto, evidencia y mitigación; o aspecto relevante aún no verificado>
```

Adapta el formato a la plantilla del repositorio y evita repetir información.
Nunca afirmes que una prueba pasó si no se ejecutó y verificó; no inventes comandos,
resultados, riesgos ni datos sensibles.
