import { DatabaseSync } from 'node:sqlite';

/**
 * Normaliza una fila devuelta por `node:sqlite` (prototipo nulo) a un objeto estándar.
 */
export function normalizarFila<T extends object>(row: unknown): T {
  return { ...(row as T) };
}

/**
 * Inicializa la base SQLite con el esquema completo de Feria Andina y datos iniciales
 * si todavía no existen cooperativas cargadas.
 */
export function crearBaseDatos(dbPath = ':memory:', seed = true): DatabaseSync {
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

  return db;
}

function sembrarDatosIniciales(db: DatabaseSync): void {
  const insertCoop = db.prepare(
    'INSERT INTO cooperativas (id, nombre, localidad, email, activa) VALUES (?, ?, ?, ?, ?)',
  );
  insertCoop.run('coop-1', 'Manos de la Quebrada', 'Purmamarca', 'quebrada@feria.local', 1);
  insertCoop.run('coop-2', 'Puna Alta', 'Abra Pampa', 'puna@feria.local', 1);

  const insertProd = db.prepare(
    'INSERT INTO productos (id, cooperativa_id, nombre, precio, descuento, stock, activo) VALUES (?, ?, ?, ?, ?, ?, ?)',
  );
  insertProd.run('prod-1', 'coop-1', 'Quinua orgánica 1kg', 2500, 0.1, 12, 1);
  insertProd.run('prod-2', 'coop-1', 'Miel de caña 500g', 1800, 0, 0, 1);
  insertProd.run('prod-3', 'coop-1', 'Harina de algarroba 500g', 100.33, 0.15, 5, 1);
  insertProd.run('prod-4', 'coop-2', 'Papines andinos 2kg', 3200, 0, 8, 1);
}
