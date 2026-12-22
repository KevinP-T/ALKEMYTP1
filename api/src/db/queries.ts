/**
 * Consultas SQL parametrizadas y DDL centralizados por dominio para `api/`.
 */

const SELECT_PRODUCTO_GESTION = `
  SELECT id, cooperativa_id AS cooperativaId, nombre, precio, descuento, stock
  FROM productos
`.trim();

const SELECT_PEDIDO_BASE = `
  SELECT id,
         cooperativa_id AS cooperativaId,
         comprador_nombre AS compradorNombre,
         comprador_email AS compradorEmail,
         total,
         estado,
         creado_en AS creadoEn,
         actualizado_en AS actualizadoEn
  FROM pedidos
`.trim();

const SELECT_COOPERATIVA_ACTIVA =
  'SELECT id, nombre, localidad, email FROM cooperativas WHERE';

export const SCHEMA_SQL = {
  inicializarTablas: `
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
  `,
} as const;

export const SEED_SQL = {
  contarCooperativas: 'SELECT COUNT(*) AS total FROM cooperativas',
  contarPedidos: 'SELECT COUNT(*) AS total FROM pedidos',
  insertarCooperativa:
    'INSERT OR IGNORE INTO cooperativas (id, nombre, localidad, email, activa) VALUES (?, ?, ?, ?, ?)',
  insertarProducto:
    'INSERT OR IGNORE INTO productos (id, cooperativa_id, nombre, precio, descuento, stock, activo) VALUES (?, ?, ?, ?, ?, ?, ?)',
} as const;

export const AUTH_SQL = {
  cooperativaActivaPorId: `${SELECT_COOPERATIVA_ACTIVA} id = ? AND activa = 1`,
  cooperativaActivaPorEmail: `${SELECT_COOPERATIVA_ACTIVA} LOWER(email) = ? AND activa = 1`,
  listarCooperativasActivas: `${SELECT_COOPERATIVA_ACTIVA} activa = 1 ORDER BY nombre ASC`,
} as const;

export const PRODUCTOS_SQL = {
  listarCatalogoPg: `
    SELECT id, nombre, precio, descuento, stock
    FROM productos
    WHERE cooperativa_id = $1 AND activo = true
    ORDER BY id ASC
    LIMIT $2 OFFSET $3
  `.trim(),
  listarCatalogoSqlite: `
    SELECT id, nombre, precio, descuento, stock
    FROM productos
    WHERE cooperativa_id = ? AND activo = 1
    ORDER BY id ASC
    LIMIT ? OFFSET ?
  `.trim(),
  buscarPorId: `${SELECT_PRODUCTO_GESTION} WHERE id = ? AND activo = 1`,
  listarPorCooperativa: `${SELECT_PRODUCTO_GESTION} WHERE cooperativa_id = ? AND activo = 1 ORDER BY nombre ASC`,
  verificarCooperativaActiva: 'SELECT id FROM cooperativas WHERE id = ? AND activa = 1',
  crear: `
    INSERT INTO productos (id, cooperativa_id, nombre, precio, descuento, stock, activo)
    VALUES (?, ?, ?, ?, ?, ?, 1)
  `.trim(),
  actualizar: `
    UPDATE productos
    SET nombre = ?, precio = ?, stock = ?, descuento = ?
    WHERE id = ? AND cooperativa_id = ?
  `.trim(),
  eliminarLogico: 'UPDATE productos SET activo = 0 WHERE id = ? AND cooperativa_id = ?',
} as const;

export const PEDIDOS_SQL = {
  cargarItems: `
    SELECT producto_id AS productoId,
           nombre_producto AS nombreProducto,
           cantidad,
           precio_unitario AS precioUnitario,
           descuento,
           subtotal
    FROM items_pedido
    WHERE pedido_id = ?
    ORDER BY id ASC
  `.trim(),
  buscarCooperativa: 'SELECT id, nombre, activa FROM cooperativas WHERE id = ?',
  buscarProducto: `
    SELECT id, cooperativa_id AS cooperativaId, nombre, precio, descuento, stock, activo
    FROM productos
    WHERE id = ?
  `.trim(),
  descontarStock: 'UPDATE productos SET stock = stock - ? WHERE id = ?',
  insertarPedido: `
    INSERT INTO pedidos
      (id, cooperativa_id, comprador_nombre, comprador_email, total, estado, creado_en, actualizado_en)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `.trim(),
  insertarItem: `
    INSERT INTO items_pedido
      (pedido_id, producto_id, nombre_producto, cantidad, precio_unitario, descuento, subtotal)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `.trim(),
  buscarPorId: `${SELECT_PEDIDO_BASE} WHERE id = ?`,
  listarPorCooperativa: `${SELECT_PEDIDO_BASE} WHERE cooperativa_id = ? ORDER BY creado_en DESC`,
  listarPorComprador: `${SELECT_PEDIDO_BASE} WHERE comprador_email = ? ORDER BY creado_en DESC`,
  actualizarEstado: 'UPDATE pedidos SET estado = ?, actualizado_en = ? WHERE id = ?',
} as const;

export const VENTAS_SQL = {
  porProducto: `
    SELECT i.producto_id AS productoId,
           i.nombre_producto AS nombreProducto,
           SUM(i.cantidad) AS unidadesVendidas,
           ROUND(SUM(i.subtotal), 2) AS totalVentas
    FROM items_pedido i
    INNER JOIN pedidos p ON p.id = i.pedido_id
    WHERE p.cooperativa_id = ?
    GROUP BY i.producto_id, i.nombre_producto
    ORDER BY totalVentas DESC, nombreProducto ASC
  `.trim(),
  porMes: `
    SELECT substr(p.creado_en, 1, 7) AS mes,
           COUNT(*) AS cantidadPedidos,
           ROUND(SUM(p.total), 2) AS totalVentas
    FROM pedidos p
    WHERE p.cooperativa_id = ?
    GROUP BY substr(p.creado_en, 1, 7)
    ORDER BY mes DESC
  `.trim(),
} as const;
