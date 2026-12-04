import type { DatabaseSync } from 'node:sqlite';
import { normalizarFila } from '../db/sqlite.js';

export interface VentaPorProducto {
  productoId: string;
  nombreProducto: string;
  unidadesVendidas: number;
  totalVentas: number;
}

export interface VentaPorMes {
  mes: string;
  cantidadPedidos: number;
  totalVentas: number;
}

export interface ResumenVentasResponse {
  cooperativaId: string;
  porProducto: VentaPorProducto[];
  porMes: VentaPorMes[];
  totalGeneral: number;
}

/**
 * Calcula ventas agrupadas por producto y por mes (YYYY-MM) usando SQL parametrizado (RF5).
 */
export function obtenerResumenVentas(db: DatabaseSync, cooperativaId: string): ResumenVentasResponse {
  const porProductoRows = db
    .prepare(
      `SELECT i.producto_id AS productoId,
              i.nombre_producto AS nombreProducto,
              SUM(i.cantidad) AS unidadesVendidas,
              ROUND(SUM(i.subtotal), 2) AS totalVentas
       FROM items_pedido i
       INNER JOIN pedidos p ON p.id = i.pedido_id
       WHERE p.cooperativa_id = ?
       GROUP BY i.producto_id, i.nombre_producto
       ORDER BY totalVentas DESC, nombreProducto ASC`,
    )
    .all(cooperativaId);

  const porMesRows = db
    .prepare(
      `SELECT substr(p.creado_en, 1, 7) AS mes,
              COUNT(*) AS cantidadPedidos,
              ROUND(SUM(p.total), 2) AS totalVentas
       FROM pedidos p
       WHERE p.cooperativa_id = ?
       GROUP BY substr(p.creado_en, 1, 7)
       ORDER BY mes DESC`,
    )
    .all(cooperativaId);

  const porProducto = porProductoRows.map((r) => normalizarFila<VentaPorProducto>(r));
  const porMes = porMesRows.map((r) => normalizarFila<VentaPorMes>(r));
  const totalGeneral =
    Math.round((porMes.reduce((acc, item) => acc + item.totalVentas, 0) + Number.EPSILON) * 100) /
    100;

  return {
    cooperativaId,
    porProducto,
    porMes,
    totalGeneral,
  };
}
