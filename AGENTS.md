# AGENTS.md — Feria Andina (Cardón Software)

Guía común para cualquier asistente de IA que trabaje en este repositorio.

## Estructura y stack
- `web/`: Frontend en TypeScript (ESM), tests con **Vitest**.
- `api/`: Backend en Node.js + TypeScript (ESM).
- Lenguaje: TypeScript en modo `strict`.

## Comandos
Ejecutar dentro de `web/` (y en `api/` cuando tenga scripts):
- Instalar dependencias: `npm install`
- Correr tests: `npm test`
- Verificar tipos: `npm run typecheck`

## Convenciones
- Código fuente en `src/` organizado por dominio/feature (ej. `web/src/carrito/`).
- Tests junto al módulo que prueban con sufijo `.test.ts` (ej. `calcularTotal.test.ts`).
- Nombres en `camelCase` para funciones y variables, `PascalCase` para tipos e interfaces.
- Funciones puras, tipado explícito en parámetros y retornos públicos, y mensajes de error claros en español.
- Commits chicos y descriptivos (ej. `feat(carrito): agrega calcularTotal y tests`).

## Lo que la IA NO debe hacer
- No inventar librerías ni instalar dependencias nuevas sin justificación ni pedido explícito.
- No usar `any` ni desactivar reglas de TypeScript (`@ts-ignore`, `@ts-expect-error`).
- No incluir secretos, tokens ni archivos `.env` en el repositorio.
- No modificar archivos fuera del alcance pedido ni romper convenciones existentes.
- No dar por terminada una tarea sin correr `npm test` y `npm run typecheck`.
