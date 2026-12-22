# Diseño de API · Pedidos de Feria Andina (MVP)

Especificación técnica aprobada para implementar el backend en `api/`, diseñada en cadena incremental respetando las convenciones de `AGENTS.md`.

---

## 1. Modelo de datos

### Decisiones de modelado (MVP)
- **Un pedido pertenece a una sola cooperativa:** todos los productos incluidos en un mismo pedido deben pertenecer a la `cooperativaId` indicada.
- **Almacenamiento en memoria hardcodeado:** para el MVP las cooperativas, los productos iniciales y los pedidos viven en repositorios en memoria (`Map` / arreglos hardcodeados en `api/src/repositories/`), sin base de datos externa.
- **Snapshot de precios:** al crear un pedido, el servidor lee `precio` y `descuento` actuales del producto y los guarda en `ItemPedido`, evitando depender del precio enviado por el cliente o de cambios futuros en el catálogo.

### Entidades y relaciones

```text
Cooperativa (1) ────< (N) Producto
Cooperativa (1) ────< (N) Pedido
Pedido      (1) ────< (N) ItemPedido >──── (1) Producto
```

```ts
export type EstadoPedido = 'pendiente' | 'confirmado' | 'entregado' | 'cancelado';

export interface Cooperativa {
  id: string;
  nombre: string;
  localidad: string;
  activa: boolean;
}

export interface Producto {
  id: string;
  cooperativaId: string;
  nombre: string;
  precio: number;      // > 0
  descuento?: number;  // rango [0, 1], por defecto 0
  stock: number;       // >= 0
  activo: boolean;
}

export interface ItemPedido {
  productoId: string;
  nombreProducto: string;
  cantidad: number;         // entero >= 1
  precioUnitario: number;   // copiado desde Producto en el servidor
  descuento: number;        // copiado desde Producto (0..1)
  subtotal: number;         // redondeado a 2 decimales
}

export interface Pedido {
  id: string;
  cooperativaId: string;
  compradorNombre: string;
  compradorEmail: string;
  items: ItemPedido[];
  total: number;            // suma redondeada a 2 decimales
  estado: EstadoPedido;     // inicia siempre en 'pendiente'
  creadoEn: string;         // ISO 8601
  actualizadoEn: string;    // ISO 8601
}
```

### Ciclo de vida permitido de `EstadoPedido`

```text
pendiente ──▶ confirmado ──▶ entregado
    │
    └───────▶ cancelado
```

- `pendiente` puede pasar a `confirmado` o `cancelado`.
- `confirmado` solo puede pasar a `entregado`.
- `entregado` y `cancelado` son estados terminales (no admiten transiciones).

---

## 2. Contrato de endpoints

Formato uniforme para todas las respuestas de error:

```json
{
  "error": {
    "codigo": "CODIGO_DE_ERROR",
    "mensaje": "Descripción clara en español",
    "detalles": [
      { "campo": "items[0].cantidad", "mensaje": "Debe ser un entero mayor o igual a 1" }
    ]
  }
}
```

### `POST /api/pedidos` — Crear pedido
Crea un nuevo pedido en estado `pendiente`. El servidor valida los productos, verifica stock, calcula subtotales y total redondeado a 2 decimales, y descuenta stock en memoria.

**Request body (`application/json`):**
```json
{
  "cooperativaId": "coop-1",
  "compradorNombre": "Ana Quispe",
  "compradorEmail": "ana@example.com",
  "items": [
    { "productoId": "prod-1", "cantidad": 2 },
    { "productoId": "prod-2", "cantidad": 1 }
  ]
}
```

**Respuesta exitosa — `201 Created`:**
```json
{
  "id": "ped-1",
  "cooperativaId": "coop-1",
  "compradorNombre": "Ana Quispe",
  "compradorEmail": "ana@example.com",
  "items": [
    {
      "productoId": "prod-1",
      "nombreProducto": "Quinua orgánica 1kg",
      "cantidad": 2,
      "precioUnitario": 2500,
      "descuento": 0.1,
      "subtotal": 4500
    },
    {
      "productoId": "prod-2",
      "nombreProducto": "Miel de caña 500g",
      "cantidad": 1,
      "precioUnitario": 1800,
      "descuento": 0,
      "subtotal": 1800
    }
  ],
  "total": 6300,
  "estado": "pendiente",
  "creadoEn": "2026-12-01T17:15:00.000Z",
  "actualizadoEn": "2026-12-01T17:15:00.000Z"
}
```

**Errores posibles:** `400 Bad Request`, `404 Not Found`, `409 Conflict`, `422 Unprocessable Entity`.

---

### `GET /api/pedidos/:id` — Consultar pedido por ID
Obtiene el detalle completo de un pedido existente.

**Parámetros de ruta:**
- `id`: identificador del pedido (string no vacío).

**Respuesta exitosa — `200 OK`:**
Devuelve el objeto `Pedido` completo (misma estructura que en `POST /api/pedidos`).

**Errores posibles:** `400 Bad Request` (ID vacío o inválido), `404 Not Found` (`PEDIDO_NO_ENCONTRADO`).

---

### `PATCH /api/pedidos/:id/estado` — Cambiar estado del pedido
Actualiza el estado de un pedido validando la máquina de estados. Si pasa de `pendiente` a `cancelado`, repone el stock de sus productos en memoria.

**Parámetros de ruta:**
- `id`: identificador del pedido.

**Request body (`application/json`):**
```json
{
  "estado": "confirmado"
}
```

**Respuesta exitosa — `200 OK`:**
Devuelve el `Pedido` actualizado con el nuevo `estado` y `actualizadoEn`.

**Errores posibles:** `400 Bad Request`, `404 Not Found`, `409 Conflict` (`TRANSICION_ESTADO_INVALIDA`).

---

## 3. Estructura en Express (`api/src/`)

Siguiendo las convenciones de `AGENTS.md` y `api/AGENTS.md` (TypeScript estricto, ESM, arquitectura por capas y pruebas en `api/tests/`):

```text
api/
└── src/
    ├── app.ts                          # Configura express.json(), rutas y errorHandler
    ├── server.ts                       # Arranca el servidor HTTP en PORT
    ├── types/
    │   └── pedidos.types.ts            # Cooperativa, Producto, Pedido, ItemPedido, EstadoPedido
    ├── errors/
    │   └── app-error.ts                # Clase AppError(status, codigo, mensaje, detalles?)
    ├── middlewares/
    │   └── error-handler.middleware.ts # Serializa AppError y errores inesperados (500)
    ├── validators/
    │   ├── pedidos.validator.ts        # Validación manual en TS puro para body y params
    │   └── pedidos.validator.test.ts
    ├── repositories/
    │   └── memoria.repository.ts       # Datos hardcodeados de cooperativas, productos y Map de pedidos
    ├── services/
    │   ├── pedidos.service.ts          # Reglas de negocio, cálculo de total, stock y transiciones
    │   └── pedidos.service.test.ts
    ├── controllers/
    │   └── pedidos.controller.ts       # Traduce req/res HTTP y llama a validator + service
    └── routes/
        ├── pedidos.routes.ts           # POST /, GET /:id, PATCH /:id/estado
        └── pedidos.routes.test.ts
```

### Responsabilidades por capa
1. **Routes (`routes/`):** asocia método y URL con su controller; no contiene lógica ni validaciones.
2. **Controllers (`controllers/`):** extrae `params` y `body`, invoca al validator y al service, y devuelve el código HTTP y JSON correspondiente (delegando errores con `next(err)`).
3. **Validators (`validators/`):** valida tipos, presencia, formatos y rangos manualmente en TypeScript puro (sin Zod ni librerías externas), lanzando `AppError(400, ...)`.
4. **Services (`services/`):** aplica reglas de dominio (existencia de cooperativa/productos, pertenencia a la cooperativa, stock, cálculo de `total` redondeado a 2 decimales, transiciones de estado).
5. **Repositories (`repositories/`):** encapsula los datos hardcodeados en memoria para cooperativas, productos y pedidos.

---

## 4. Validaciones y errores

Validación implementada manualmente en TypeScript puro (`api/src/validators/pedidos.validator.ts`) más validaciones de negocio en `api/src/services/pedidos.service.ts`:

| Endpoint | Qué se valida | Capa | Código interno | HTTP |
|---|---|---|---|---|
| Todos | JSON malformado en el body | Express / Middleware | `JSON_INVALIDO` | `400` |
| `POST /api/pedidos` | `cooperativaId` string no vacío; `compradorNombre` >= 2 caracteres; `compradorEmail` con formato `@` válido | Validator | `DATOS_INVALIDOS` | `400` |
| `POST /api/pedidos` | `items` es un array no vacío, sin `productoId` duplicados, con `cantidad` entero `>= 1` | Validator | `ITEMS_INVALIDOS` | `400` |
| `POST /api/pedidos` | La cooperativa existe y está `activa: true` | Service | `COOPERATIVA_NO_ENCONTRADA` / `COOPERATIVA_INACTIVA` | `404` / `422` |
| `POST /api/pedidos` | Cada `productoId` existe y está `activo: true` | Service | `PRODUCTO_NO_ENCONTRADO` / `PRODUCTO_INACTIVO` | `404` / `422` |
| `POST /api/pedidos` | Todos los productos pertenecen a la `cooperativaId` del pedido | Service | `PRODUCTO_OTRA_COOPERATIVA` | `422` |
| `POST /api/pedidos` | Hay stock suficiente (`producto.stock >= item.cantidad`) | Service | `STOCK_INSUFICIENTE` | `409` |
| `GET /api/pedidos/:id` | `:id` es string no vacío ni solo espacios | Validator | `ID_INVALIDO` | `400` |
| `GET /api/pedidos/:id` | Existe el pedido con ese `id` | Service | `PEDIDO_NO_ENCONTRADO` | `404` |
| `PATCH /api/pedidos/:id/estado` | `:id` no vacío; `estado` pertenece a `'pendiente' \| 'confirmado' \| 'entregado' \| 'cancelado'` | Validator | `ESTADO_INVALIDO` | `400` |
| `PATCH /api/pedidos/:id/estado` | Existe el pedido con ese `id` | Service | `PEDIDO_NO_ENCONTRADO` | `404` |
| `PATCH /api/pedidos/:id/estado` | La transición `pedido.estado -> nuevoEstado` está permitida | Service | `TRANSICION_ESTADO_INVALIDA` | `409` |
| Todos | Error no controlado del servidor | Middleware | `ERROR_INTERNO` | `500` |

---

## 5. Diagrama Entidad-Relación (ERD) en SQLite

Esquema actual de la base de datos SQLite definida en `api/src/db/sqlite.ts` (`PRAGMA foreign_keys = ON`):

```mermaid
erDiagram
    cooperativas ||--o{ productos : "ofrece (cooperativa_id)"
    cooperativas ||--o{ pedidos : "recibe (cooperativa_id)"
    pedidos ||--|{ items_pedido : "contiene (pedido_id)"
    productos ||--o{ items_pedido : "referenciado en (producto_id)"

    cooperativas {
        TEXT id PK
        TEXT nombre "NOT NULL"
        TEXT localidad "NOT NULL"
        TEXT email "NOT NULL UNIQUE"
        INTEGER activa "NOT NULL DEFAULT 1"
    }

    productos {
        TEXT id PK
        TEXT cooperativa_id FK "NOT NULL -> cooperativas(id)"
        TEXT nombre "NOT NULL"
        REAL precio "NOT NULL"
        REAL descuento "NOT NULL DEFAULT 0"
        INTEGER stock "NOT NULL"
        INTEGER activo "NOT NULL DEFAULT 1"
    }

    pedidos {
        TEXT id PK
        TEXT cooperativa_id FK "NOT NULL -> cooperativas(id)"
        TEXT comprador_nombre "NOT NULL"
        TEXT comprador_email "NOT NULL"
        REAL total "NOT NULL"
        TEXT estado "NOT NULL"
        TEXT creado_en "NOT NULL"
        TEXT actualizado_en "NOT NULL"
    }

    items_pedido {
        INTEGER id PK "AUTOINCREMENT"
        TEXT pedido_id FK "NOT NULL -> pedidos(id)"
        TEXT producto_id FK "NOT NULL -> productos(id)"
        TEXT nombre_producto "NOT NULL"
        INTEGER cantidad "NOT NULL"
        REAL precio_unitario "NOT NULL"
        REAL descuento "NOT NULL"
        REAL subtotal "NOT NULL"
    }
```
