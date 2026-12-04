import type { DbClient, ProductoCatalogo } from '../types/productos.types.js';

export const POR_PAGINA = 20;

const SQL_LISTAR_PRODUCTOS = `
  SELECT id, nombre, precio, stock
  FROM productos
  WHERE cooperativa_id = $1 AND activo = true
  ORDER BY id ASC
  LIMIT $2 OFFSET $3
`.trim();

/**
 * Obtiene una página de productos activos de una cooperativa usando SQL parametrizado.
 * Trae únicamente las columnas requeridas por el frontend (`id`, `nombre`, `precio`, `stock`).
 */
export async function listarProductosPorCooperativa(
  db: DbClient,
  cooperativaId: string,
  pagina: number,
): Promise<ProductoCatalogo[]> {
  const offset = (pagina - 1) * POR_PAGINA;
  const result = await db.query<ProductoCatalogo>(SQL_LISTAR_PRODUCTOS, [
    cooperativaId,
    POR_PAGINA,
    offset,
  ]);
  return result.rows;
}

interface ProductoSeed extends ProductoCatalogo {
  cooperativaId: string;
  activo: boolean;
}

const SEED_PRODUCTOS: readonly ProductoSeed[] = [
  { id: 'prod-1', cooperativaId: 'coop-1', nombre: 'Quinua orgánica 1kg', precio: 2500, stock: 12, activo: true },
  { id: 'prod-2', cooperativaId: 'coop-1', nombre: 'Miel de caña 500g', precio: 1800, stock: 0, activo: true },
  { id: 'prod-3', cooperativaId: 'coop-2', nombre: 'Papines andinos 2kg', precio: 3200, stock: 8, activo: true },
];

/**
 * Implementación mock de `pg` en memoria para ejecutar el servidor sin base de datos real.
 * Simula la consulta parametrizada (`$1`, `$2`, `$3`) filtrando por cooperativa y paginando.
 */
export function crearPgMock(seed: readonly ProductoSeed[] = SEED_PRODUCTOS): DbClient {
  return {
    async query<T>(_sql: string, params: readonly unknown[]): Promise<{ rows: T[] }> {
      const [cooperativaId, limit, offset] = params as [string, number, number];
      const filtrados = seed
        .filter((p) => p.cooperativaId === cooperativaId && p.activo)
        .slice(offset, offset + limit)
        .map(({ id, nombre, precio, stock }) => ({ id, nombre, precio, stock }));

      return { rows: filtrados as T[] };
    },
  };
}
