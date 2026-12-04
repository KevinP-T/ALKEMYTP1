import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { normalizarFila } from '../db/sqlite.js';
import type {
  Cooperativa,
  EstadoPedido,
  ItemPedido,
  Pedido,
  PedidosRepository,
  ProductoPedido,
} from '../types/pedidos.types.js';

export interface SeedPedidos {
  cooperativas?: readonly Cooperativa[];
  productos?: readonly ProductoPedido[];
  pedidos?: readonly Pedido[];
}

const COOPERATIVAS_INICIALES: readonly Cooperativa[] = [
  { id: 'coop-1', nombre: 'Manos de la Quebrada', activa: true },
  { id: 'coop-2', nombre: 'Puna Alta', activa: true },
  { id: 'coop-inactiva', nombre: 'Cooperativa Cerrada', activa: false },
];

const PRODUCTOS_INICIALES: readonly ProductoPedido[] = [
  { id: 'prod-1', cooperativaId: 'coop-1', nombre: 'Quinua orgánica 1kg', precio: 2500, descuento: 0.1, stock: 10, activo: true },
  { id: 'prod-2', cooperativaId: 'coop-1', nombre: 'Miel de caña 500g', precio: 1800, descuento: 0, stock: 0, activo: true },
  { id: 'prod-3', cooperativaId: 'coop-1', nombre: 'Harina de algarroba 500g', precio: 100.33, descuento: 0.15, stock: 5, activo: true },
  { id: 'prod-4', cooperativaId: 'coop-2', nombre: 'Papines andinos 2kg', precio: 3200, descuento: 0, stock: 8, activo: true },
];

/**
 * Repositorio en memoria para tests unitarios y de integración aislados.
 */
export function crearPedidosMemoriaRepository(seed: SeedPedidos = {}): PedidosRepository {
  const cooperativas = new Map(
    (seed.cooperativas ?? COOPERATIVAS_INICIALES).map((c) => [c.id, { ...c }]),
  );
  const productos = new Map(
    (seed.productos ?? PRODUCTOS_INICIALES).map((p) => [p.id, { ...p }]),
  );
  const pedidos = new Map(
    (seed.pedidos ?? []).map((p) => [p.id, { ...p, items: p.items.map((i) => ({ ...i })) }]),
  );
  let secuencia = pedidos.size;

  return {
    buscarCooperativa(id: string): Cooperativa | undefined {
      return cooperativas.get(id);
    },
    buscarProducto(id: string): ProductoPedido | undefined {
      return productos.get(id);
    },
    descontarStock(productoId: string, cantidad: number): void {
      const producto = productos.get(productoId);
      if (producto) {
        producto.stock -= cantidad;
      }
    },
    guardarPedido(pedido: Pedido): Pedido {
      pedidos.set(pedido.id, pedido);
      return pedido;
    },
    buscarPedidoPorId(id: string): Pedido | undefined {
      return pedidos.get(id);
    },
    listarPorCooperativa(cooperativaId: string): Pedido[] {
      return [...pedidos.values()].filter((p) => p.cooperativaId === cooperativaId);
    },
    listarPorComprador(email: string): Pedido[] {
      return [...pedidos.values()].filter((p) => p.compradorEmail === email);
    },
    actualizarEstado(id: string, estado: EstadoPedido, actualizadoEn: string): Pedido | undefined {
      const pedido = pedidos.get(id);
      if (!pedido) return undefined;
      const actualizado: Pedido = { ...pedido, estado, actualizadoEn };
      pedidos.set(id, actualizado);
      return actualizado;
    },
    siguienteId(): string {
      secuencia += 1;
      return `ped-${secuencia}`;
    },
  };
}

interface CooperativaRow {
  id: string;
  nombre: string;
  activa: number;
}

interface ProductoRow {
  id: string;
  cooperativaId: string;
  nombre: string;
  precio: number;
  descuento: number;
  stock: number;
  activo: number;
}

interface PedidoRow {
  id: string;
  cooperativaId: string;
  compradorNombre: string;
  compradorEmail: string;
  total: number;
  estado: EstadoPedido;
  creadoEn: string;
  actualizadoEn: string;
}

/**
 * Repositorio SQLite parametrizado compartido con el catálogo y el panel de ventas.
 */
export function crearPedidosSqliteRepository(db: DatabaseSync): PedidosRepository {
  const cargarItems = (pedidoId: string): ItemPedido[] => {
    const rows = db
      .prepare(
        `SELECT producto_id AS productoId,
                nombre_producto AS nombreProducto,
                cantidad,
                precio_unitario AS precioUnitario,
                descuento,
                subtotal
         FROM items_pedido
         WHERE pedido_id = ?
         ORDER BY id ASC`,
      )
      .all(pedidoId);
    return rows.map((r) => normalizarFila<ItemPedido>(r));
  };

  const hidratarPedido = (row: unknown): Pedido => {
    const base = normalizarFila<PedidoRow>(row);
    return {
      ...base,
      items: cargarItems(base.id),
    };
  };

  return {
    buscarCooperativa(id: string): Cooperativa | undefined {
      const row = db
        .prepare('SELECT id, nombre, activa FROM cooperativas WHERE id = ?')
        .get(id);
      if (!row) return undefined;
      const c = normalizarFila<CooperativaRow>(row);
      return { id: c.id, nombre: c.nombre, activa: c.activa === 1 };
    },

    buscarProducto(id: string): ProductoPedido | undefined {
      const row = db
        .prepare(
          `SELECT id, cooperativa_id AS cooperativaId, nombre, precio, descuento, stock, activo
           FROM productos
           WHERE id = ?`,
        )
        .get(id);
      if (!row) return undefined;
      const p = normalizarFila<ProductoRow>(row);
      return {
        id: p.id,
        cooperativaId: p.cooperativaId,
        nombre: p.nombre,
        precio: p.precio,
        descuento: p.descuento,
        stock: p.stock,
        activo: p.activo === 1,
      };
    },

    descontarStock(productoId: string, cantidad: number): void {
      db.prepare('UPDATE productos SET stock = stock - ? WHERE id = ?').run(cantidad, productoId);
    },

    guardarPedido(pedido: Pedido): Pedido {
      db.prepare(
        `INSERT INTO pedidos
           (id, cooperativa_id, comprador_nombre, comprador_email, total, estado, creado_en, actualizado_en)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        pedido.id,
        pedido.cooperativaId,
        pedido.compradorNombre,
        pedido.compradorEmail,
        pedido.total,
        pedido.estado,
        pedido.creadoEn,
        pedido.actualizadoEn,
      );

      const insertItem = db.prepare(
        `INSERT INTO items_pedido
           (pedido_id, producto_id, nombre_producto, cantidad, precio_unitario, descuento, subtotal)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      );

      for (const item of pedido.items) {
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

      return pedido;
    },

    buscarPedidoPorId(id: string): Pedido | undefined {
      const row = db
        .prepare(
          `SELECT id,
                  cooperativa_id AS cooperativaId,
                  comprador_nombre AS compradorNombre,
                  comprador_email AS compradorEmail,
                  total,
                  estado,
                  creado_en AS creadoEn,
                  actualizado_en AS actualizadoEn
           FROM pedidos
           WHERE id = ?`,
        )
        .get(id);
      return row ? hidratarPedido(row) : undefined;
    },

    listarPorCooperativa(cooperativaId: string): Pedido[] {
      const rows = db
        .prepare(
          `SELECT id,
                  cooperativa_id AS cooperativaId,
                  comprador_nombre AS compradorNombre,
                  comprador_email AS compradorEmail,
                  total,
                  estado,
                  creado_en AS creadoEn,
                  actualizado_en AS actualizadoEn
           FROM pedidos
           WHERE cooperativa_id = ?
           ORDER BY creado_en DESC`,
        )
        .all(cooperativaId);
      return rows.map(hidratarPedido);
    },

    listarPorComprador(email: string): Pedido[] {
      const rows = db
        .prepare(
          `SELECT id,
                  cooperativa_id AS cooperativaId,
                  comprador_nombre AS compradorNombre,
                  comprador_email AS compradorEmail,
                  total,
                  estado,
                  creado_en AS creadoEn,
                  actualizado_en AS actualizadoEn
           FROM pedidos
           WHERE comprador_email = ?
           ORDER BY creado_en DESC`,
        )
        .all(email);
      return rows.map(hidratarPedido);
    },

    actualizarEstado(id: string, estado: EstadoPedido, actualizadoEn: string): Pedido | undefined {
      db.prepare('UPDATE pedidos SET estado = ?, actualizado_en = ? WHERE id = ?').run(
        estado,
        actualizadoEn,
        id,
      );
      return this.buscarPedidoPorId(id);
    },

    siguienteId(): string {
      return `ped-${randomUUID().slice(0, 8)}`;
    },
  };
}
