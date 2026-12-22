import type { DatabaseSync } from 'node:sqlite';
import { VENTAS_SQL } from '../db/queries.js';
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
  const porProductoRows = db.prepare(VENTAS_SQL.porProducto).all(cooperativaId);

  const porMesRows = db.prepare(VENTAS_SQL.porMes).all(cooperativaId);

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
