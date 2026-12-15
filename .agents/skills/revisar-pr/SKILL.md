---
name: revisar-pr
description: >-
  Analiza en modo solo lectura el diff de un pull request frente a su rama base
  y reporta hallazgos verificables de lógica, errores, regresiones y casos límite.
  Incluye revisión de seguridad condicional cuando corresponda.
---

# Revisar pull requests

## Alcance y reglas

Revisar el diff del PR contra su rama base y el contexto estrictamente necesario
para validar el comportamiento afectado. Mantener la revisión en modo solo lectura:
no editar archivos, publicar comentarios, aprobar, cambiar el estado ni fusionar
el PR. Analizar cambios introducidos por el diff, no señalar problemas preexistentes
o preferencias de estilo como defectos.

## Procedimiento

1. Confirmar el PR, la rama base, la rama origen y el estado del diff. Enumerar los
   archivos cambiados y leer el diff completo.
2. Seguir las rutas de ejecución y consultar implementaciones relacionadas, usos,
   configuración y pruebas existentes para comprobar el impacto real.
3. Buscar errores de lógica, comportamiento incorrecto, regresiones, manejo de
   errores y casos límite. Reportar solo hallazgos sustentados por el diff y el
   contexto; descartar riesgos especulativos.
4. Hacer revisión de seguridad cuando el cambio involucre acceso o permisos,
   entradas externas, datos sensibles, configuración o dependencias. Comprobar
   las validaciones, límites de confianza, exposición y efectos de esos cambios;
   describir solo riesgos demostrables. Nunca incluir secretos, valores reales de
   credenciales ni datos sensibles en el informe.
5. Para cada hallazgo, dar el archivo y la línea del cambio, severidad, evidencia
   concreta y pasos de reproducción o verificación. Diferenciar una comprobación
   estática de una prueba ejecutada y no inventar comandos ni resultados.
6. Si no hay hallazgos confirmables, indicarlo expresamente y resumir el alcance
   revisado y cualquier limitación relevante.

## Severidad

- **bloqueante:** defecto demostrado que causa fallo funcional, regresión,
  exposición, pérdida de datos o impide integrar el cambio con seguridad.
- **sugerencia:** problema real de menor impacto o mejora directamente sustentada
  por el cambio, que no impide integrar el PR.

No usar una severidad distinta. No elevar una sospecha a hallazgo para llenar el
informe; si falta evidencia o una reproducción/verificación concreta, excluirla.

## Formato de hallazgo

```markdown
### [bloqueante|sugerencia] <resumen del problema>
- Archivo y línea: `ruta/al/archivo:línea`
- Evidencia: <comportamiento concreto y cómo lo causa el cambio>
- Reproducción/verificación:
  1. <paso verificable>
  2. <resultado observado o esperado que demuestra el problema>
```

Ordenar primero los hallazgos bloqueantes. Al final, indicar las pruebas que se
ejecutaron y sus resultados; si no se ejecutaron, decirlo. En una revisión sin
hallazgos, no fabricar problemas ni presentar ausencia de pruebas como aprobación.
