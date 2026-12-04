import { DatabaseSync } from 'node:sqlite';

/**
 * Normaliza una fila devuelta por `node:sqlite` (prototipo nulo) a un objeto estándar.
 */
export function normalizarFila<T extends object>(row: unknown): T {
  return { ...(row as T) };
}

interface CooperativaSeed {
  id: string;
  nombre: string;
  localidad: string;
  email: string;
}

interface ProductoSeed {
  id: string;
  cooperativaId: string;
  nombre: string;
  precio: number;
  descuento: number;
  stock: number;
}

interface ItemPedidoSeed {
  productoId: string;
  cantidad: number;
}

interface PedidoSeed {
  id: string;
  cooperativaId: string;
  compradorNombre: string;
  compradorEmail: string;
  estado: 'recibido' | 'preparado' | 'entregado';
  creadoEn: string;
  items: ItemPedidoSeed[];
}

const COOPERATIVAS_INICIALES: CooperativaSeed[] = [
  { id: 'coop-1', nombre: 'Manos de la Quebrada', localidad: 'Purmamarca', email: 'quebrada@feria.local' },
  { id: 'coop-2', nombre: 'Puna Alta', localidad: 'Abra Pampa', email: 'puna@feria.local' },
  { id: 'coop-3', nombre: 'Valles Calchaquíes', localidad: 'Cafayate', email: 'valles@feria.local' },
  { id: 'coop-4', nombre: 'Tejidos del Cardón', localidad: 'Cachi', email: 'cardon@feria.local' },
  { id: 'coop-5', nombre: 'Sabores de Yavi', localidad: 'La Quiaca', email: 'yavi@feria.local' },
];

const PRODUCTOS_INICIALES: ProductoSeed[] = [
  { id: 'prod-1', cooperativaId: 'coop-1', nombre: 'Quinua orgánica 1kg', precio: 2500, descuento: 0.1, stock: 12 },
  { id: 'prod-2', cooperativaId: 'coop-1', nombre: 'Miel de caña 500g', precio: 1800, descuento: 0, stock: 0 },
  { id: 'prod-3', cooperativaId: 'coop-1', nombre: 'Harina de algarroba 500g', precio: 100.33, descuento: 0.15, stock: 5 },
  { id: 'prod-4', cooperativaId: 'coop-2', nombre: 'Papines andinos 2kg', precio: 3200, descuento: 0, stock: 8 },
  { id: 'prod-5', cooperativaId: 'coop-1', nombre: 'Dulce de cayote 450g', precio: 2150, descuento: 0, stock: 14 },
  { id: 'prod-6', cooperativaId: 'coop-1', nombre: 'Maíz morado api 1kg', precio: 1950, descuento: 0.05, stock: 18 },
  { id: 'prod-7', cooperativaId: 'coop-1', nombre: 'Sal rosada de Salinas Grandes 500g', precio: 1400, descuento: 0, stock: 25 },
  { id: 'prod-8', cooperativaId: 'coop-1', nombre: 'Ají molido de la Quebrada 200g', precio: 1650, descuento: 0.1, stock: 9 },
  { id: 'prod-9', cooperativaId: 'coop-2', nombre: 'Charqui artesanal de llama 250g', precio: 4800, descuento: 0.1, stock: 6 },
  { id: 'prod-10', cooperativaId: 'coop-2', nombre: 'Chuño blanco seleccionado 1kg', precio: 3600, descuento: 0, stock: 11 },
  { id: 'prod-11', cooperativaId: 'coop-2', nombre: 'Té de muña y rica-rica 50g', precio: 1550, descuento: 0, stock: 20 },
  { id: 'prod-12', cooperativaId: 'coop-2', nombre: 'Queso de cabra estacionado 400g', precio: 5400, descuento: 0.05, stock: 0 },
  { id: 'prod-13', cooperativaId: 'coop-3', nombre: 'Pimentón dulce calchaquí 250g', precio: 2300, descuento: 0.1, stock: 16 },
  { id: 'prod-14', cooperativaId: 'coop-3', nombre: 'Nueces criollas peladas 500g', precio: 4900, descuento: 0, stock: 10 },
  { id: 'prod-15', cooperativaId: 'coop-3', nombre: 'Arrope de chañar 350g', precio: 2850, descuento: 0.15, stock: 7 },
  { id: 'prod-16', cooperativaId: 'coop-3', nombre: 'Pasas de uva torrontés 500g', precio: 2400, descuento: 0, stock: 15 },
  { id: 'prod-17', cooperativaId: 'coop-3', nombre: 'Aceite de oliva virgen extra 500ml', precio: 7200, descuento: 0, stock: 4 },
  { id: 'prod-18', cooperativaId: 'coop-4', nombre: 'Camino de mesa en telar 1.8m', precio: 18500, descuento: 0.1, stock: 3 },
  { id: 'prod-19', cooperativaId: 'coop-4', nombre: 'Manta de lana de oveja teñida', precio: 34000, descuento: 0, stock: 2 },
  { id: 'prod-20', cooperativaId: 'coop-4', nombre: 'Bufanda artesanal fibra de llama', precio: 14200, descuento: 0.05, stock: 6 },
  { id: 'prod-21', cooperativaId: 'coop-4', nombre: 'Bolso chuspa tejido a mano', precio: 9800, descuento: 0, stock: 0 },
  { id: 'prod-22', cooperativaId: 'coop-5', nombre: 'Amaranto orgánico inflado 400g', precio: 2100, descuento: 0, stock: 19 },
  { id: 'prod-23', cooperativaId: 'coop-5', nombre: 'Miel multifloral de altura 500g', precio: 3450, descuento: 0.1, stock: 11 },
  { id: 'prod-24', cooperativaId: 'coop-5', nombre: 'Oca deshidratada (caya) 500g', precio: 2700, descuento: 0, stock: 8 },
  { id: 'prod-25', cooperativaId: 'coop-5', nombre: 'Yerba compuesta con poleo 500g', precio: 2600, descuento: 0.05, stock: 13 },
];

const PEDIDOS_DEMO: PedidoSeed[] = [
  {
    id: 'ped-demo-1',
    cooperativaId: 'coop-1',
    compradorNombre: 'Ana Quispe',
    compradorEmail: 'ana@example.com',
    estado: 'entregado',
    creadoEn: '2026-09-14T11:20:00.000Z',
    items: [
      { productoId: 'prod-1', cantidad: 3 },
      { productoId: 'prod-5', cantidad: 2 },
    ],
  },
  {
    id: 'ped-demo-2',
    cooperativaId: 'coop-1',
    compradorNombre: 'Lucas Mamani',
    compradorEmail: 'lucas@example.com',
    estado: 'entregado',
    creadoEn: '2026-10-05T15:10:00.000Z',
    items: [
      { productoId: 'prod-6', cantidad: 4 },
      { productoId: 'prod-7', cantidad: 3 },
    ],
  },
  {
    id: 'ped-demo-3',
    cooperativaId: 'coop-1',
    compradorNombre: 'Valeria Condorí',
    compradorEmail: 'valeria@example.com',
    estado: 'entregado',
    creadoEn: '2026-10-22T09:40:00.000Z',
    items: [
      { productoId: 'prod-1', cantidad: 2 },
      { productoId: 'prod-8', cantidad: 3 },
    ],
  },
  {
    id: 'ped-demo-4',
    cooperativaId: 'coop-1',
    compradorNombre: 'Ana Quispe',
    compradorEmail: 'ana@example.com',
    estado: 'entregado',
    creadoEn: '2026-11-08T14:05:00.000Z',
    items: [
      { productoId: 'prod-5', cantidad: 3 },
      { productoId: 'prod-2', cantidad: 2 },
    ],
  },
  {
    id: 'ped-demo-5',
    cooperativaId: 'coop-1',
    compradorNombre: 'Martín Tolaba',
    compradorEmail: 'martin@example.com',
    estado: 'preparado',
    creadoEn: '2026-11-26T17:30:00.000Z',
    items: [
      { productoId: 'prod-1', cantidad: 4 },
      { productoId: 'prod-3', cantidad: 5 },
      { productoId: 'prod-7', cantidad: 2 },
    ],
  },
  {
    id: 'ped-demo-6',
    cooperativaId: 'coop-1',
    compradorNombre: 'Ana Quispe',
    compradorEmail: 'ana@example.com',
    estado: 'recibido',
    creadoEn: '2026-12-03T10:15:00.000Z',
    items: [
      { productoId: 'prod-1', cantidad: 2 },
      { productoId: 'prod-6', cantidad: 2 },
      { productoId: 'prod-8', cantidad: 1 },
    ],
  },
  {
    id: 'ped-demo-7',
    cooperativaId: 'coop-1',
    compradorNombre: 'Lucas Mamani',
    compradorEmail: 'lucas@example.com',
    estado: 'recibido',
    creadoEn: '2026-12-04T13:50:00.000Z',
    items: [
      { productoId: 'prod-5', cantidad: 2 },
      { productoId: 'prod-3', cantidad: 3 },
    ],
  },
  {
    id: 'ped-demo-8',
    cooperativaId: 'coop-2',
    compradorNombre: 'Ana Quispe',
    compradorEmail: 'ana@example.com',
    estado: 'entregado',
    creadoEn: '2026-10-12T12:00:00.000Z',
    items: [
      { productoId: 'prod-4', cantidad: 2 },
      { productoId: 'prod-11', cantidad: 4 },
    ],
  },
  {
    id: 'ped-demo-9',
    cooperativaId: 'coop-2',
    compradorNombre: 'Valeria Condorí',
    compradorEmail: 'valeria@example.com',
    estado: 'preparado',
    creadoEn: '2026-11-19T16:25:00.000Z',
    items: [
      { productoId: 'prod-9', cantidad: 2 },
      { productoId: 'prod-10', cantidad: 3 },
    ],
  },
  {
    id: 'ped-demo-10',
    cooperativaId: 'coop-2',
    compradorNombre: 'Martín Tolaba',
    compradorEmail: 'martin@example.com',
    estado: 'recibido',
    creadoEn: '2026-12-02T09:10:00.000Z',
    items: [
      { productoId: 'prod-4', cantidad: 1 },
      { productoId: 'prod-9', cantidad: 1 },
    ],
  },
  {
    id: 'ped-demo-11',
    cooperativaId: 'coop-3',
    compradorNombre: 'Ana Quispe',
    compradorEmail: 'ana@example.com',
    estado: 'entregado',
    creadoEn: '2026-11-11T18:00:00.000Z',
    items: [
      { productoId: 'prod-13', cantidad: 3 },
      { productoId: 'prod-15', cantidad: 2 },
    ],
  },
  {
    id: 'ped-demo-12',
    cooperativaId: 'coop-3',
    compradorNombre: 'Lucas Mamani',
    compradorEmail: 'lucas@example.com',
    estado: 'recibido',
    creadoEn: '2026-12-01T11:45:00.000Z',
    items: [
      { productoId: 'prod-14', cantidad: 2 },
      { productoId: 'prod-17', cantidad: 1 },
    ],
  },
  {
    id: 'ped-demo-13',
    cooperativaId: 'coop-4',
    compradorNombre: 'Valeria Condorí',
    compradorEmail: 'valeria@example.com',
    estado: 'entregado',
    creadoEn: '2026-11-15T10:30:00.000Z',
    items: [{ productoId: 'prod-18', cantidad: 1 }],
  },
  {
    id: 'ped-demo-14',
    cooperativaId: 'coop-4',
    compradorNombre: 'Ana Quispe',
    compradorEmail: 'ana@example.com',
    estado: 'preparado',
    creadoEn: '2026-12-02T15:40:00.000Z',
    items: [{ productoId: 'prod-20', cantidad: 1 }],
  },
  {
    id: 'ped-demo-15',
    cooperativaId: 'coop-5',
    compradorNombre: 'Martín Tolaba',
    compradorEmail: 'martin@example.com',
    estado: 'entregado',
    creadoEn: '2026-10-28T14:20:00.000Z',
    items: [
      { productoId: 'prod-22', cantidad: 3 },
      { productoId: 'prod-23', cantidad: 2 },
    ],
  },
  {
    id: 'ped-demo-16',
    cooperativaId: 'coop-5',
    compradorNombre: 'Ana Quispe',
    compradorEmail: 'ana@example.com',
    estado: 'recibido',
    creadoEn: '2026-12-03T16:10:00.000Z',
    items: [
      { productoId: 'prod-24', cantidad: 2 },
      { productoId: 'prod-25', cantidad: 2 },
    ],
  },
];

function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/**
 * Inicializa la base SQLite con el esquema completo de Feria Andina y datos iniciales
 * si todavía no existen cooperativas cargadas. Cuando `seedDemo` es `true`, también
 * carga cooperativas/productos adicionales y pedidos históricos de demostración.
 */
export function crearBaseDatos(dbPath = ':memory:', seed = true, seedDemo = false): DatabaseSync {
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS cooperativas (
      id TEXT PRIMARY KEY,
      nombre TEXT NOT NULL,
      localidad TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      activa INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS productos (
      id TEXT PRIMARY KEY,
      cooperativa_id TEXT NOT NULL REFERENCES cooperativas(id),
      nombre TEXT NOT NULL,
      precio REAL NOT NULL,
      descuento REAL NOT NULL DEFAULT 0,
      stock INTEGER NOT NULL,
      activo INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS pedidos (
      id TEXT PRIMARY KEY,
      cooperativa_id TEXT NOT NULL REFERENCES cooperativas(id),
      comprador_nombre TEXT NOT NULL,
      comprador_email TEXT NOT NULL,
      total REAL NOT NULL,
      estado TEXT NOT NULL,
      creado_en TEXT NOT NULL,
      actualizado_en TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS items_pedido (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pedido_id TEXT NOT NULL REFERENCES pedidos(id),
      producto_id TEXT NOT NULL REFERENCES productos(id),
      nombre_producto TEXT NOT NULL,
      cantidad INTEGER NOT NULL,
      precio_unitario REAL NOT NULL,
      descuento REAL NOT NULL,
      subtotal REAL NOT NULL
    );
  `);

  if (seed) {
    const conteo = db.prepare('SELECT COUNT(*) AS total FROM cooperativas').get() as { total: number };
    if (conteo.total === 0) {
      sembrarDatosIniciales(db);
    }
  }

  if (seedDemo) {
    sembrarDatosDemo(db);
  }

  return db;
}

function sembrarDatosIniciales(db: DatabaseSync): void {
  const insertCoop = db.prepare(
    'INSERT OR IGNORE INTO cooperativas (id, nombre, localidad, email, activa) VALUES (?, ?, ?, ?, ?)',
  );
  for (const coop of COOPERATIVAS_INICIALES) {
    insertCoop.run(coop.id, coop.nombre, coop.localidad, coop.email, 1);
  }

  const insertProd = db.prepare(
    'INSERT OR IGNORE INTO productos (id, cooperativa_id, nombre, precio, descuento, stock, activo) VALUES (?, ?, ?, ?, ?, ?, ?)',
  );
  for (const prod of PRODUCTOS_INICIALES) {
    insertProd.run(prod.id, prod.cooperativaId, prod.nombre, prod.precio, prod.descuento, prod.stock, 1);
  }
}

function sembrarDatosDemo(db: DatabaseSync): void {
  sembrarDatosIniciales(db);

  const conteoPedidos = db.prepare('SELECT COUNT(*) AS total FROM pedidos').get() as { total: number };
  if (conteoPedidos.total > 0) {
    return;
  }

  const productosPorId = new Map(PRODUCTOS_INICIALES.map((p) => [p.id, p]));
  const insertPedido = db.prepare(
    `INSERT INTO pedidos
     (id, cooperativa_id, comprador_nombre, comprador_email, total, estado, creado_en, actualizado_en)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const insertItem = db.prepare(
    `INSERT INTO items_pedido
     (pedido_id, producto_id, nombre_producto, cantidad, precio_unitario, descuento, subtotal)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );

  for (const pedido of PEDIDOS_DEMO) {
    let total = 0;
    const itemsCalculados = pedido.items.map((item) => {
      const prod = productosPorId.get(item.productoId);
      if (!prod) {
        throw new Error(`Producto seed inexistente: ${item.productoId}`);
      }
      const subtotal = redondear2(prod.precio * item.cantidad * (1 - prod.descuento));
      total = redondear2(total + subtotal);
      return {
        productoId: prod.id,
        nombreProducto: prod.nombre,
        cantidad: item.cantidad,
        precioUnitario: prod.precio,
        descuento: prod.descuento,
        subtotal,
      };
    });

    insertPedido.run(
      pedido.id,
      pedido.cooperativaId,
      pedido.compradorNombre,
      pedido.compradorEmail,
      total,
      pedido.estado,
      pedido.creadoEn,
      pedido.creadoEn,
    );

    for (const item of itemsCalculados) {
      insertItem.run(
        pedido.id,
        item.productoId,
        item.nombreProducto,
        item.cantidad,
        item.precioUnitario,
        item.descuento,
        item.subtotal,
      );
    }
  }
}
