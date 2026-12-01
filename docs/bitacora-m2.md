# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada
- **Antigravity** (mediante cadena incremental de 4 pasos y entrevista de decisiones técnicas sobre la rama `feat/m2-skills-api-pedidos`).

## Cadena de prompts

### Paso 1 · Modelo de datos
- **Prompt:** A partir de las reglas de `AGENTS.md` y el dominio de Feria Andina, definí el modelo de datos en TypeScript (`Cooperativa`, `Producto`, `Pedido`, `ItemPedido` y `EstadoPedido`) indicando relaciones y tipos.
- **Qué revisé:** Que un pedido no mezclara ítems de distintas cooperativas, que guardara un snapshot de `precioUnitario` y `descuento` al momento de la compra, y que los estados cubrieran el flujo mínimo del MVP sin estados innecesarios.
- **Qué corregí y por qué:** Se restringió el modelo a **un pedido por cooperativa** (para simplificar stock, despacho y validaciones en el MVP) y se definió **almacenamiento en memoria con datos hardcodeados** en lugar de agregar base de datos externa (como PostgreSQL o SQLite) en esta etapa.

### Paso 2 · Contrato de endpoints
- **Prompt:** Usando el modelo aprobado en el Paso 1 (`Cooperativa`, `Producto`, `Pedido` ligado a una única cooperativa y estados `pendiente | confirmado | entregado | cancelado`), definí el contrato de los endpoints de pedidos (método, ruta, body, respuestas exitosas y códigos de error) para crear, consultar y cambiar estado.
- **Qué revisé:** Que el frontend no pudiera enviar precios o totales manipulados en `POST /api/pedidos`, que las transiciones de estado fueran explícitas y que todas las respuestas de error compartieran una misma estructura JSON.
- **Qué corregí y por qué:** Se fijó que el cliente envíe únicamente `cooperativaId`, datos del comprador y `{ productoId, cantidad }` en `items` (calculando el total en el backend), se restringieron las transiciones a `pendiente -> confirmado -> entregado` y `pendiente -> cancelado`, y se estandarizó el cuerpo de error en `{ error: { codigo, mensaje, detalles? } }`.

### Paso 3 · Estructura en Express
- **Prompt:** Tomando el modelo del Paso 1 y el contrato aprobado en el Paso 2, diseñá la estructura de carpetas en `api/src/` con Express y TypeScript estricto separando rutas, controladores, servicios, validaciones y almacenamiento en memoria.
- **Qué revisé:** Que no hubiera lógica de negocio dentro de los controladores ni dependencias externas no aprobadas en `AGENTS.md`, y que los tests vivieran junto a cada módulo (`*.test.ts`).
- **Qué corregí y por qué:** Se separó explícitamente `validators/` de `services/` y se incluyó `repositories/memoria.repository.ts` para aislar los datos hardcodeados en memoria, dejando clara la frontera entre validación sintáctica (`400`) y reglas de dominio (`404`, `409`, `422`).

### Paso 4 · Validaciones y errores
- **Prompt:** Con la estructura de `api/src/` del Paso 3 y el contrato del Paso 2, detallá qué valida cada endpoint, en qué capa se ejecuta y qué código HTTP y código interno responde en cada caso de fallo.
- **Qué revisé:** Coherencia entre validaciones de entrada (`400`), recursos inexistentes (`404`), conflictos de stock o máquina de estados (`409`) y reglas de negocio como producto inactivo o de otra cooperativa (`422`), además de evitar `items` repetidos o cantidades no enteras.
- **Qué corregí y por qué:** Se descartó instalar `zod` (opción sugerida inicialmente por la IA) y se decidió hacer **validación manual en TypeScript puro** en `api/src/validators/pedidos.validator.ts` para no sumar dependencias externas innecesarias y mantener alineación estricta con `AGENTS.md`. También se agregó la validación explícita de `productoId` duplicados en el mismo pedido.

## Una decisión que tomó el equipo (y no la IA)
El equipo tomó tres decisiones concretas por sobre las sugerencias por defecto de la IA:
1. **Validación manual en TypeScript puro (sin Zod):** la IA recomendaba sumar `zod` para validar `body` y `params`, pero el equipo eligió validación manual en `pedidos.validator.ts` para respetar la regla de `AGENTS.md` de evitar dependencias nuevas en el MVP.
2. **Datos hardcodeados en memoria:** en lugar de diseñar migraciones o ORM desde cero, se definió usar un repositorio en memoria hardcodeado para avanzar directo con la lógica de pedidos.
3. **Un pedido = una sola cooperativa:** se acotó el alcance del MVP para evitar pedidos multi-cooperativa y mantener simple el flujo de estados y stock.

## Qué skill usaría más y por qué
La skill que más usaría en la etapa siguiente es **`nuevo-endpoint`** (`.agents/skills/nuevo-endpoint/SKILL.md`), porque el próximo paso concreto del proyecto es convertir `docs/api-pedidos.md` en código dentro de `api/src/`. Tener ya definidas ahí las capas (`routes/`, `controllers/`, `services/`, `validators/`), la restricción de no agregar Zod y el formato uniforme de errores evita repetir el contexto en cada prompt y reduce errores de consistencia entre endpoints.
