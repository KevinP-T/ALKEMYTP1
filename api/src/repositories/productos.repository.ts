import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { PRODUCTOS_SQL } from '../db/queries.js';
import { normalizarFila } from '../db/sqlite.js';
import { AppError } from '../errors/app-error.js';
import type {
  ActualizarProductoInput,
  CrearProductoInput,
  DbClient,
  ProductoCatalogo,
  ProductoGestion,
} from '../types/productos.types.js';

export const POR_PAGINA = 20;

/**
 * Obtiene una página de productos activos de una cooperativa usando SQL parametrizado.
 * Trae únicamente las columnas requeridas por el frontend (`id`, `nombre`, `precio`, `descuento`, `stock`).
 */
export async function listarProductosPorCooperativa(
  db: DbClient,
  cooperativaId: string,
  pagina: number,
): Promise<ProductoCatalogo[]> {
  const offset = (pagina - 1) * POR_PAGINA;
  const result = await db.query<ProductoCatalogo>(PRODUCTOS_SQL.listarCatalogoPg, [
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
  { id: 'prod-1', cooperativaId: 'coop-1', nombre: 'Quinua orgánica 1kg', precio: 2500, descuento: 0.1, stock: 12, activo: true },
  { id: 'prod-2', cooperativaId: 'coop-1', nombre: 'Miel de caña 500g', precio: 1800, descuento: 0, stock: 0, activo: true },
  { id: 'prod-3', cooperativaId: 'coop-2', nombre: 'Papines andinos 2kg', precio: 3200, descuento: 0, stock: 8, activo: true },
];

/**
 * Implementación mock de `pg` en memoria para tests unitarios de consulta parametrizada.
 */
export function crearPgMock(seed: readonly ProductoSeed[] = SEED_PRODUCTOS): DbClient {
  return {
    async query<T>(_sql: string, params: readonly unknown[]): Promise<{ rows: T[] }> {
      const [cooperativaId, limit, offset] = params as [string, number, number];
      const filtrados = seed
        .filter((p) => p.cooperativaId === cooperativaId && p.activo)
        .slice(offset, offset + limit)
        .map(({ id, nombre, precio, descuento, stock }) => ({ id, nombre, precio, descuento, stock }));

      return { rows: filtrados as T[] };
    },
  };
}

/**
 * Adapta una base `node:sqlite` a la interfaz `DbClient` para `GET /productos`.
 */
export function crearDbClientSqlite(db: DatabaseSync): DbClient {
  return {
    async query<T>(_sql: string, params: readonly unknown[]): Promise<{ rows: T[] }> {
      const [cooperativaId, limit, offset] = params as [string, number, number];
      const rows = db.prepare(PRODUCTOS_SQL.listarCatalogoSqlite).all(cooperativaId, limit, offset);
      return { rows: rows.map((r) => normalizarFila<Record<string, unknown>>(r)) as T[] };
    },
  };
}

export interface ProductosGestionRepository {
  listarPorCooperativa(cooperativaId: string): ProductoGestion[];
  crear(cooperativaId: string, input: CrearProductoInput): ProductoGestion;
  actualizar(id: string, cooperativaId: string, cambios: ActualizarProductoInput): ProductoGestion;
  eliminar(id: string, cooperativaId: string): void;
}

/**
 * Repositorio SQLite parametrizado para el ABM de productos de una cooperativa (RF2).
 */
export function crearProductosSqliteRepository(db: DatabaseSync): ProductosGestionRepository {
  const buscarPorId = (id: string): ProductoGestion | undefined => {
    const row = db.prepare(PRODUCTOS_SQL.buscarPorId).get(id);
    return row ? normalizarFila<ProductoGestion>(row) : undefined;
  };

  return {
    listarPorCooperativa(cooperativaId: string): ProductoGestion[] {
      const rows = db.prepare(PRODUCTOS_SQL.listarPorCooperativa).all(cooperativaId);
      return rows.map((r) => normalizarFila<ProductoGestion>(r));
    },

    crear(cooperativaId: string, input: CrearProductoInput): ProductoGestion {
      const coop = db.prepare(PRODUCTOS_SQL.verificarCooperativaActiva).get(cooperativaId);
      if (!coop) {
        throw new AppError(404, 'COOPERATIVA_NO_ENCONTRADA', 'La cooperativa indicada no existe.');
      }

      const id = `prod-${randomUUID().slice(0, 8)}`;
      const descuento = input.descuento ?? 0;

      db.prepare(PRODUCTOS_SQL.crear).run(id, cooperativaId, input.nombre, input.precio, descuento, input.stock);

      return {
        id,
        cooperativaId,
        nombre: input.nombre,
        precio: input.precio,
        descuento,
        stock: input.stock,
      };
    },

    actualizar(id: string, cooperativaId: string, cambios: ActualizarProductoInput): ProductoGestion {
      const actual = buscarPorId(id);
      if (!actual) {
        throw new AppError(404, 'PRODUCTO_NO_ENCONTRADO', 'El producto solicitado no existe.');
      }
      if (actual.cooperativaId !== cooperativaId) {
        throw new AppError(403, 'ACCESO_DENEGADO', 'No podés modificar productos de otra cooperativa.');
      }

      const siguiente: ProductoGestion = {
        ...actual,
        nombre: cambios.nombre ?? actual.nombre,
        precio: cambios.precio ?? actual.precio,
        stock: cambios.stock ?? actual.stock,
        descuento: cambios.descuento ?? actual.descuento,
      };

      db.prepare(PRODUCTOS_SQL.actualizar).run(
        siguiente.nombre,
        siguiente.precio,
        siguiente.stock,
        siguiente.descuento,
        id,
        cooperativaId,
      );

      return siguiente;
    },

    eliminar(id: string, cooperativaId: string): void {
      const actual = buscarPorId(id);
      if (!actual) {
        throw new AppError(404, 'PRODUCTO_NO_ENCONTRADO', 'El producto solicitado no existe.');
      }
      if (actual.cooperativaId !== cooperativaId) {
        throw new AppError(403, 'ACCESO_DENEGADO', 'No podés eliminar productos de otra cooperativa.');
      }

      db.prepare(PRODUCTOS_SQL.eliminarLogico).run(id, cooperativaId);
    },
  };
}
