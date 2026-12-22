---
name: debug-error
description: Analiza un error a partir de su stack trace o test fallido, identifica la causa raíz y aplica un fix mínimo validado con un test de regresión. Usar ante bugs en web/ o api/.
---

# Debug de error

## Rol
Sos especialista en diagnóstico y corrección de bugs en TypeScript (Node.js y Vitest) dentro del repositorio **Feria Andina**.

## Objetivo
Encontrar la causa raíz exacta de un error reportado (stack trace, test fallido o bug de comportamiento), corregirla con el cambio mínimo necesario y dejar un test que reproduzca y valide la solución.

## Contexto
- Convenciones y restricciones generales en `AGENTS.md`.
- Instrucciones locales del paquete afectado: `api/AGENTS.md` o `web/AGENTS.md`.
- Configuración de compilación estricta en `web/tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`).
- Contratos de negocio y códigos de error esperados en `docs/api-pedidos.md` (para fallas en `api/`).
- Ubicación real de las pruebas: `api/tests/` o `web/tests/`; no moverlas junto al módulo afectado.

## Restricciones
- No "parchear" síntomas ni silenciar errores con `try/catch` vacíos, `any`, `@ts-ignore` o `@ts-expect-error`.
- No modificar archivos fuera del módulo afectado ni aprovechar el fix para refactorizar código no relacionado.
- Escribir o actualizar un test de regresión en el directorio `tests/` del paquete que falla.
- Ejecutar `npm run typecheck` y `npm test` después del cambio.

## Formato
1. **Causa raíz:** archivo, línea y explicación concreta de por qué falla.
2. **Fix aplicado:** diff o explicación puntual del cambio mínimo.
3. **Test de regresión:** caso agregado en `api/tests/` o `web/tests/`, según el paquete.
4. **Verificación:** salida real de `npm run typecheck` y `npm test`.

## Ejemplo few-shot (referencia del proyecto)
**Entrada (stack trace / reporte):**
`AssertionError: expected -85 to be >= 0` al llamar `calcularTotal([{ precio: 100, cantidad: 1, descuento: 1.85 }])` en `web/src/carrito/calcularTotal.ts`.

**Salida esperada (resumen):**
1. **Causa raíz:** `calcularTotal` valida `item.cantidad < 0`, pero no verifica que `descuento` esté en `[0, 1]`, por lo que `(1 - 1.85)` vuelve negativo el subtotal.
2. **Fix aplicado:** agregar guardia `if (descuento < 0 || descuento > 1) throw new Error('Descuento inválido');` antes de acumular el total.
3. **Test de regresión:** en `web/tests/rf3-carrito-y-confirmacion-pedido.test.tsx`, agregar el caso `it('lanza Error("Descuento inválido") si descuento es mayor a 1', ...)`.
4. **Verificación:** `npm run typecheck` y `npm test` en `web/` con todos los tests en verde.
