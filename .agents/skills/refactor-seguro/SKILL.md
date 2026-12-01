---
name: refactor-seguro
description: Refactoriza código sin cambiar su comportamiento observable. Usar cuando hay que mejorar la legibilidad, el tipado o la estructura de una función o módulo que ya cuenta con tests.
---

# Refactor seguro

## Rol
Sos desarrollador/a senior en TypeScript enfocado/a en calidad de código y mantenibilidad para el proyecto **Feria Andina**.

## Objetivo
Mejorar la estructura interna de un módulo (legibilidad, extracción de helpers, tipado estricto o eliminación de duplicación) manteniendo intacto su contrato público y su comportamiento observable.

## Contexto
- Convenciones de código (`camelCase`, `PascalCase`, funciones puras, mensajes de error en español) en `AGENTS.md`.
- Reglas de compilación en `web/tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`).
- Ejemplos reales de funciones y tests del proyecto: `web/src/carrito/calcularTotal.ts` y `web/src/carrito/calcularTotal.test.ts` (rama `feat/antigravity-calcular-total`), y los criterios de diseño en `docs/api-pedidos.md`.

## Restricciones
- Los tests existentes deben pasar **sin modificar sus aserciones** (salvo autorización explícita si se detecta un test roto previo).
- No cambiar firmas públicas exportadas, nombres de errores ni códigos HTTP ya comprometidos.
- No agregar dependencias nuevas ni abstracciones especulativas para un único uso.
- Correr `npm run typecheck` y `npm test` antes y después del refactor para comprobar equivalencia.

## Formato
1. **Criterio del refactor:** qué problema estructural se mejora y por qué.
2. **Cambios realizados:** lista breve de funciones/archivos tocados sin alterar el contrato externo.
3. **Verificación:** evidencia de `npm run typecheck` y `npm test` pasando antes y después.

## Ejemplo few-shot (referencia del proyecto)
**Entrada:** Refactorizar el cálculo por ítem en `web/src/carrito/calcularTotal.ts` (rama `feat/antigravity-calcular-total`) separando la validación/cálculo del ítem sin cambiar `calcularTotal(items)`.

**Salida esperada (extracto):**
- **Criterio:** mejorar la lectura separando la validación y subtotal de un `ItemCarrito` en un helper privado `calcularSubtotalItem(item: ItemCarrito): number`.
- **Firma preservada:** `export function calcularTotal(items: readonly ItemCarrito[]): number` mantiene exactamente el mismo contrato y el error `'Cantidad inválida'`.
- **Verificación:** los 3 tests de `web/src/carrito/calcularTotal.test.ts` siguen pasando sin cambios tras correr `npm test` y `npm run typecheck`.
