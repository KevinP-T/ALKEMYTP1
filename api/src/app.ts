import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { crearBaseDatos } from './db/sqlite.js';
import { errorHandler } from './middlewares/error-handler.middleware.js';
import {
  crearPedidosMemoriaRepository,
  crearPedidosSqliteRepository,
} from './repositories/pedidos.repository.js';
import {
  crearDbClientSqlite,
  crearPgMock,
  crearProductosSqliteRepository,
} from './repositories/productos.repository.js';
import { crearAuthRouter, crearCooperativasRouter } from './routes/auth.routes.js';
import { crearPedidosRouter } from './routes/pedidos.routes.js';
import { crearProductosRouter } from './routes/productos.routes.js';
import { crearVentasRouter } from './routes/ventas.routes.js';
import type { PedidosRepository } from './types/pedidos.types.js';
import type { DbClient } from './types/productos.types.js';

function corsBasico(req: Request, res: Response, next: NextFunction): void {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, x-usuario-rol, x-usuario-email, x-cooperativa-id',
  );
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
}

/**
 * Crea la aplicación Express con inyección opcional de `DbClient` y `PedidosRepository`
 * para pruebas unitarias e integración aisladas.
 */
export function crearApp(
  db: DbClient = crearPgMock(),
  pedidosRepo: PedidosRepository = crearPedidosMemoriaRepository(),
): Express {
  const app = express();
  app.use(corsBasico);
  app.use(express.json());
  app.use('/productos', crearProductosRouter(db));
  app.use('/pedidos', crearPedidosRouter(pedidosRepo));
  app.use(errorHandler);
  return app;
}

/**
 * Crea la aplicación Express completa conectada a una base `node:sqlite` única (RF1–RF5).
 */
export function crearAppConSqlite(sqliteDb: DatabaseSync = crearBaseDatos(':memory:')): Express {
  const app = express();
  app.use(corsBasico);
  app.use(express.json());

  const dbClient = crearDbClientSqlite(sqliteDb);
  const productosGestionRepo = crearProductosSqliteRepository(sqliteDb);
  const pedidosRepo = crearPedidosSqliteRepository(sqliteDb);

  app.get('/health', (_req, res) => {
    res.status(200).json({ ok: true });
  });
  app.use('/auth', crearAuthRouter(sqliteDb));
  app.use('/cooperativas', crearCooperativasRouter(sqliteDb));
  app.use('/productos', crearProductosRouter(dbClient, productosGestionRepo));
  app.use('/pedidos', crearPedidosRouter(pedidosRepo));
  app.use('/ventas', crearVentasRouter(sqliteDb));
  app.use(errorHandler);

  return app;
}
